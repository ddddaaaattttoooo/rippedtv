// Laptop stand-in for gallery.h, used only by preview.yaml (the face previews for the settings page).
// The display lambda is the real one from smalltv.yaml; this renders it into a 240x240 buffer.
#pragma once
#define PREVIEW_EPOCH 1796364522
#include <cstdio>
#include <cstring>
#include "esphome/components/display/display.h"
#include "esphome/components/display/display_color_utils.h"

namespace gallery {
using namespace esphome;
class Snap : public display::Display {
 public:
  int face = 0;
  int page = 0;  // which screen to draw (the face previews use 0)
  uint8_t buf[240 * 240 * 2];
  void update() override {}
  void draw_pixel_at(int x, int y, Color c) override {
    if (x < 0 || x >= 240 || y < 0 || y >= 240 || this->is_point_clipped(x, y)) return;
    uint16_t v = display::ColorUtil::color_to_565(c);
    buf[(y * 240 + x) * 2] = v >> 8;
    buf[(y * 240 + x) * 2 + 1] = v & 255;
  }
  display::DisplayType get_display_type() override { return display::DISPLAY_TYPE_COLOR; }

 protected:
  int get_width_internal() override { return 240; }
  int get_height_internal() override { return 240; }
};
static Snap snap;
static bool is_snap(display::Display &it) { return &it == &snap; }
static bool row_wanted(display::Display &, int) { return true; }
static int snap_face(display::Display &it, int dflt) { return &it == &snap ? snap.face : dflt; }

// the heartagram, as on the TV (240x240 big-endian RGB565)
static uint8_t pic[240 * 240 * 2];
static bool pic_ok = [] {
  FILE *f = fopen("picture.raw", "rb");
  if (!f) return false;
  bool ok = fread(pic, 1, sizeof(pic), f) == sizeof(pic);
  fclose(f);
  return ok;
}();
static int count() { return pic_ok ? 1 : 0; }
static int clock_item() { return pic_ok ? 0 : -1; }
static uint32_t item_key(int i) { return i == 0 ? 1 : 0; }
static void sample(int, uint8_t *out, int n) {
  for (int r = 0; r < n; r++)
    for (int c = 0; c < n; c++) memcpy(out + (r * n + c) * 2, pic + ((r * 240 / n) * 240 + c * 240 / n) * 2, 2);
}
static void draw_scaled(display::Display &it, int, int x, int y, int size, int dim = 0, Color on = Color::BLACK) {
  uint8_t row[240 * 2];
  for (int r = 0; r < size; r++) {
    for (int c = 0; c < size; c++) {
      const uint8_t *p = pic + ((r * 240 / size) * 240 + c * 240 / size) * 2;
      uint16_t v = p[0] << 8 | p[1];
      if (dim) v = ((v >> 11) >> dim) << 11 | (((v >> 5) & 63) >> dim) << 5 | ((v & 31) >> dim);
      if (on.is_on()) v = std::max(v >> 11, on.r >> 3) << 11 | std::max((v >> 5) & 63, on.g >> 2) << 5 | std::max(v & 31, on.b >> 3);
      row[c * 2] = v >> 8;
      row[c * 2 + 1] = v & 255;
    }
    it.draw_pixels_at(x, y + r, size, 1, row, display::COLOR_BITNESS_565, true);
  }
}
static void draw(display::Display &it, int) { draw_scaled(it, 0, 0, 0, 240); }
static display::Display *screen = nullptr;
struct WriterOf : display::Display {
  static const display::display_writer_t &get(display::Display *d) { return static_cast<WriterOf *>(d)->writer_; }
};
}  // namespace gallery
