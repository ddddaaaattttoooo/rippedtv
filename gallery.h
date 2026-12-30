// SmallTV gallery: GIFs/photos uploaded from the SmallTV's own web page (/gallery), stored in the
// "gallery" flash partition as RGB565 frames (raw, or run-length packed when that is smaller),
// drawn straight from flash (memory-mapped).
// The browser does the decoding/resizing (gallery_page.h), so the SmallTV only stores bytes.
//
// Layout: sector 0 = index (Header), items start at 0x1000, each aligned to a 4 KB sector.
#pragma once
#include <atomic>
#include <cstring>
#include "esp_partition.h"
#include "esphome/core/log.h"
#include "esphome/components/display/display.h"
#include "esphome/components/web_server_base/web_server_base.h"
#include "esphome/components/display/display_color_utils.h"
#include "gallery_page.h"
#include "previews.h"

namespace gallery {

static const char *const TAG = "gallery";
static const uint32_t MAGIC = 0x534D5447;  // "SMTG"
static const uint32_t SECTOR = 0x1000;
static const int MAX_ITEMS = 24;

struct Entry {
  uint32_t off, size;
  uint16_t w, h, frames, delay_ms;
  char name[19];
  uint8_t rle;  // 0 = raw frames; 1 = uint32 row offsets (frames*h, from item start) then packed rows
};
struct Header {
  uint32_t magic, count;
  Entry e[MAX_ITEMS];
  int32_t clock_item;  // item shown small on the clock page, -1 = none (erased flash reads -1)
};

static const esp_partition_t *part = nullptr;
static const uint8_t *map = nullptr;
static esp_partition_mmap_handle_t map_handle;
static Header hdr;
static std::atomic<bool> busy{false};  // set while flash is being changed: display skips the gallery
// (requests run one at a time on the web server task, so busy only needs to guard the display)

static uint32_t align(uint32_t v) { return (v + SECTOR - 1) & ~(SECTOR - 1); }
static uint32_t end_of_items() { return hdr.count ? align(hdr.e[hdr.count - 1].off + hdr.e[hdr.count - 1].size) : SECTOR; }
static uint32_t free_bytes() { return part ? part->size - end_of_items() : 0; }

static void remap() {
  if (map) esp_partition_munmap(map_handle);
  map = nullptr;
  const void *p;
  if (esp_partition_mmap(part, 0, part->size, ESP_PARTITION_MMAP_DATA, &p, &map_handle) == ESP_OK)
    map = static_cast<const uint8_t *>(p);
  else
    ESP_LOGE(TAG, "mmap failed");
}

static bool save_header() {
  return esp_partition_erase_range(part, 0, SECTOR) == ESP_OK &&
         esp_partition_write(part, 0, &hdr, sizeof(hdr)) == ESP_OK;
}

static void load() {
  part = esp_partition_find_first(ESP_PARTITION_TYPE_DATA, (esp_partition_subtype_t) 0x40, "gallery");
  if (!part) {
    ESP_LOGE(TAG, "no gallery partition");
    return;
  }
  esp_partition_read(part, 0, &hdr, sizeof(hdr));
  if (hdr.magic != MAGIC || hdr.count > MAX_ITEMS) {  // first boot or corrupt: start empty
    memset(&hdr, 0, sizeof(hdr));
    hdr.magic = MAGIC;
    hdr.clock_item = -1;
    save_header();
  }
  remap();
  ESP_LOGI(TAG, "%u items, %u KB free", (unsigned) hdr.count, (unsigned) (free_bytes() / 1024));
}

static int count() { return busy || !map ? 0 : (int) hdr.count; }

// Row r of frame f as e.w big-endian RGB565 pixels. Packed rows are unpacked into row (480 bytes):
// header byte 0..127 = that+1 literal pixels follow, 128..255 = next pixel repeated (that-127) times.
// Bounds-checked against the item, so a bad upload draws garbage/black instead of crashing.
static const uint8_t *row_px(const Entry &e, int f, int r, uint8_t *row) {
  const uint8_t *base = map + e.off;
  uint32_t idx = (uint32_t) f * e.h + r;
  if (!e.rle) return base + idx * e.w * 2;
  uint32_t o;
  memcpy(&o, base + idx * 4, 4);
  uint32_t table = (uint32_t) e.frames * e.h * 4;
  if (o < table || o >= e.size) {  // offset from the upload points outside this item's packed rows
    memset(row, 0, e.w * 2);
    return row;
  }
  const uint8_t *p = base + o, *end = base + e.size;
  int x = 0;
  while (x < e.w && p < end) {
    int n = (*p & 0x7F) + 1;
    bool run = *p++ & 0x80;
    if (x + n > e.w) n = e.w - x;
    if (run) {
      if (p + 2 > end) break;
      for (int k = 0; k < n; k++) { row[(x + k) * 2] = p[0]; row[(x + k) * 2 + 1] = p[1]; }
      p += 2;
    } else {
      if (p + n * 2 > end) break;
      memcpy(row + x * 2, p, n * 2);
      p += n * 2;
    }
    x += n;
  }
  if (x < e.w) memset(row + x * 2, 0, (e.w - x) * 2);
  return row;
}

// Draw item i centred on screen; frame chosen from the clock so no per-item state is needed.
static void draw(display::Display &it, int i) {
  if (busy || !map || i < 0 || i >= (int) hdr.count) return;
  const Entry &e = hdr.e[i];
  int frame = e.frames > 1 ? (millis() / std::max<uint16_t>(e.delay_ms, 20)) % e.frames : 0;
  int x = (240 - e.w) / 2, y = (240 - e.h) / 2;
  if (!e.rle)
    return it.draw_pixels_at(x, y, e.w, e.h, row_px(e, frame, 0, nullptr), display::COLOR_BITNESS_565, true);
  uint8_t row[240 * 2];
  for (int r = 0; r < e.h; r++)
    it.draw_pixels_at(x, y + r, e.w, 1, row_px(e, frame, r, row), display::COLOR_BITNESS_565, true);
}

static int clock_item() { return busy || !map || hdr.clock_item < 0 || hdr.clock_item >= (int) hdr.count ? -1 : hdr.clock_item; }

// Changes when item i is replaced/moved, so callers know to re-sample it.
static uint32_t item_key(int i) {
  return i >= 0 && i < (int) hdr.count ? (hdr.e[i].off ^ (hdr.e[i].size << 8)) | 1 : 0;
}

// Nearest-neighbour copy of item i's first frame into out (n x n big-endian RGB565), e.g. to rotate it.
static void sample(int i, uint8_t *out, int n) {
  if (busy || !map || i < 0 || i >= (int) hdr.count) return;
  const Entry &e = hdr.e[i];
  uint8_t tmp[240 * 2];
  for (int r = 0; r < n; r++) {
    const uint8_t *src = row_px(e, 0, r * e.h / n, tmp);
    for (int c = 0; c < n; c++) {
      out[(r * n + c) * 2] = src[(c * e.w / n) * 2];
      out[(r * n + c) * 2 + 1] = src[(c * e.w / n) * 2 + 1];
    }
  }
}

// Draw item i scaled into a size x size square at (x, y): nearest-neighbour, one row at a time.
// dim > 0 darkens it (each colour channel shifted right by dim), for text drawn on top.
// on = colour behind the picture: nothing is drawn darker than it, so a black background blends in.
static void draw_scaled(display::Display &it, int i, int x, int y, int size, int dim = 0, Color on = Color::BLACK) {
  if (busy || !map || i < 0 || i >= (int) hdr.count || size > 240) return;
  const Entry &e = hdr.e[i];
  int frame = e.frames > 1 ? (millis() / std::max<uint16_t>(e.delay_ms, 20)) % e.frames : 0;
  uint8_t row[240 * 2], tmp[240 * 2];
  for (int r = 0; r < size; r++) {
    const uint8_t *src = row_px(e, frame, r * e.h / size, tmp);
    for (int c = 0; c < size; c++) {
      const uint8_t *p = src + (c * e.w / size) * 2;
      row[c * 2] = p[0];
      row[c * 2 + 1] = p[1];
      if (dim) {
        uint16_t v = p[0] << 8 | p[1];
        v = ((v >> 11) >> dim) << 11 | (((v >> 5) & 63) >> dim) << 5 | ((v & 31) >> dim);
        row[c * 2] = v >> 8;
        row[c * 2 + 1] = v & 255;
      }
      if (on.is_on()) {
        uint16_t v = p[0] << 8 | p[1];
        v = std::max(v >> 11, on.r >> 3) << 11 | std::max((v >> 5) & 63, on.g >> 2) << 5 | std::max(v & 31, on.b >> 3);
        row[c * 2] = v >> 8;
        row[c * 2 + 1] = v & 255;
      }
    }
    it.draw_pixels_at(x, y + r, size, 1, row, display::COLOR_BITNESS_565, true);
  }
}

// Move items after i down over it, sector by sector (destination is always below the source).
static bool remove(int i) {
  uint32_t dst = hdr.e[i].off, src = i + 1 < (int) hdr.count ? hdr.e[i + 1].off : end_of_items();
  uint32_t end = end_of_items(), shift = src - dst;
  auto *buf = new uint8_t[SECTOR];
  bool ok = true;
  for (uint32_t s = src; s < end && ok; s += SECTOR, dst += SECTOR) {
    ok = esp_partition_read(part, s, buf, SECTOR) == ESP_OK &&
         esp_partition_erase_range(part, dst, SECTOR) == ESP_OK &&
         esp_partition_write(part, dst, buf, SECTOR) == ESP_OK;
    vTaskDelay(1);
  }
  delete[] buf;
  if (!ok) return false;
  for (int k = i + 1; k < (int) hdr.count; k++) {
    hdr.e[k].off -= shift;
    hdr.e[k - 1] = hdr.e[k];
  }
  hdr.count--;
  if (hdr.clock_item == i) hdr.clock_item = -1;
  else if (hdr.clock_item > i) hdr.clock_item--;
  return save_header();
}

// Display lambda hooks from the removed live-preview feature (it froze the web server); nothing is a preview now.
static bool is_snap(display::Display &) { return false; }
static bool row_wanted(display::Display &, int) { return true; }
static int snap_face(display::Display &, int dflt) { return dflt; }
static display::Display *screen = nullptr;

class Handler : public AsyncWebHandler {
 public:
  bool canHandle(AsyncWebServerRequest *req) const override {
    char buf[AsyncWebServerRequest::URL_BUF_SIZE];
    auto url = req->url_to(buf);
    return url.size() >= 8 && strncmp(url.c_str(), "/gallery", 8) == 0;
  }

  // upload body: raw big-endian RGB565 frames, written as it arrives
  void handleBody(AsyncWebServerRequest *req, uint8_t *data, size_t len, size_t index, size_t total) override {
    if (index == 0) {
      up_ok_ = false;
      if (!part || hdr.count >= MAX_ITEMS) return;
      up_.w = atoi(req->arg("w").c_str());
      up_.h = atoi(req->arg("h").c_str());
      up_.frames = atoi(req->arg("frames").c_str());
      up_.rle = req->arg("rle") == "1";
      up_.delay_ms = atoi(req->arg("delay").c_str());
      strncpy(up_.name, req->arg("name").c_str(), sizeof(up_.name) - 1);
      up_.name[sizeof(up_.name) - 1] = 0;
      for (char *c = up_.name; *c; c++)  // the name goes into JSON unescaped: keep it plain
        if (!isalnum((unsigned char) *c) && !strchr(" _.-", *c)) *c = '_';
      up_.size = total;
      up_.off = end_of_items();
      // 64-bit: w*h*2*frames can pass 4 GB with a huge frame count and wrap a 32-bit size_t
      uint64_t raw = (uint64_t) up_.w * up_.h * 2 * up_.frames, table = (uint64_t) up_.h * up_.frames * 4;
      if (up_.w < 1 || up_.w > 240 || up_.h < 1 || up_.h > 240 || up_.frames < 1 ||
          (up_.rle ? total < table || total > raw + table : total != raw) ||
          (uint64_t) up_.off + total > part->size)
        return;
      busy = true;
      erased_ = up_.off;
      up_ok_ = true;
    }
    if (!up_ok_) return;
    uint32_t at = up_.off + index;
    while (erased_ < at + len && up_ok_) {  // erase one sector ahead of the data
      up_ok_ = esp_partition_erase_range(part, erased_, SECTOR) == ESP_OK;
      erased_ += SECTOR;
    }
    up_ok_ = up_ok_ && esp_partition_write(part, at, data, len) == ESP_OK;
    if (up_ok_ && index + len == total) {
      hdr.e[hdr.count++] = up_;
      up_ok_ = save_header();
      done_ = true;
    }
  }

  void handleRequest(AsyncWebServerRequest *req) override {
    char buf[AsyncWebServerRequest::URL_BUF_SIZE];
    std::string url = req->url_to(buf).c_str();
    if (url == "/gallery" || url == "/gallery/") {
      req->send(req->beginResponse(200, "text/html; charset=utf-8", (const uint8_t *) PAGE, strlen(PAGE)));
    } else if (url == "/gallery/list") {
      std::string j = "{\"free\":" + std::to_string(free_bytes()) + ",\"clock\":" +
                      std::to_string(clock_item()) + ",\"items\":[";
      for (uint32_t i = 0; i < hdr.count; i++) {
        const Entry &e = hdr.e[i];
        char item[120];
        snprintf(item, sizeof(item), "%s{\"name\":\"%s\",\"w\":%u,\"h\":%u,\"frames\":%u,\"size\":%u,\"rle\":%u}",
                 i ? "," : "", e.name, e.w, e.h, e.frames, (unsigned) e.size, e.rle);
        j += item;
      }
      req->send(200, "application/json", (j + "]}").c_str());
    } else if (url == "/gallery/pv") {  // ?i=N: picture of clock face N for the settings page (previews.h); browsers keep it a day, so raise v= in ui.js when the pictures change
      int i = atoi(req->arg("i").c_str());
      if (i < 0 || i >= previews::COUNT) return req->send(404);
      auto *res = req->beginResponse(200, "image/png", previews::ALL[i].data, previews::ALL[i].size);
      res->addHeader("Cache-Control", "max-age=86400");
      req->send(res);
    } else if (url == "/gallery/frame") {  // first frame for thumbnails (packed items: whole item)
      int i = atoi(req->arg("i").c_str());
      if (!map || i < 0 || i >= (int) hdr.count) return req->send(404);
      req->send(req->beginResponse(200, "application/octet-stream", map + hdr.e[i].off,
                                   hdr.e[i].rle ? hdr.e[i].size : (size_t) hdr.e[i].w * hdr.e[i].h * 2));
    } else if (url == "/gallery/upload" && req->method() == HTTP_POST) {
      bool ok = up_ok_ && done_;
      up_ok_ = done_ = false;
      remap();
      busy = false;
      req->send(ok ? 200 : 400, "text/plain", ok ? "ok" : "upload failed (too big or bad file)");
    } else if (url == "/gallery/clock" && req->method() == HTTP_POST) {  // i=-1: none
      int i = atoi(req->arg("i").c_str());
      hdr.clock_item = i >= 0 && i < (int) hdr.count ? i : -1;
      req->send(save_header() ? 200 : 500, "text/plain", "ok");
    } else if (url == "/gallery/delete" && req->method() == HTTP_POST) {
      int i = atoi(req->arg("i").c_str());
      if (i < 0 || i >= (int) hdr.count) return req->send(400, "text/plain", "bad item");
      busy = true;
      bool ok = remove(i);
      remap();
      busy = false;
      req->send(ok ? 200 : 500, "text/plain", ok ? "ok" : "delete failed");
    } else {
      req->send(404);
    }
  }

  bool isRequestHandlerTrivial() const override { return false; }

 protected:
  Entry up_{};
  uint32_t erased_ = 0;
  bool up_ok_ = false, done_ = false;
};

static void setup(display::Display *scr) {
  screen = scr;
  static bool done = false;
  if (done) return;
  done = true;
  ESP_LOGI(TAG, "starting");
  load();
  web_server_base::global_web_server_base->add_handler(new Handler());
}

}  // namespace gallery
