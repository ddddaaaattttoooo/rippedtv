#pragma once
// What the last update attempt got to, kept in NVS so it survives the reboot that ends update mode.
// Shown as "Last update" on the settings page.
#include "esphome/core/preferences.h"
#include <cstdarg>
#include <cstdio>
#include <esp_heap_caps.h>
#include "esphome/components/web_server_base/web_server_base.h"

namespace updlog {
struct Msg { char s[64]; };

inline esphome::ESPPreferenceObject pref() {
  return esphome::global_preferences->make_preference<Msg>(0x5550444CUL, true);  // 'UPDL'
}

inline void set(const char *fmt, ...) {
  Msg m{};
  va_list a;
  va_start(a, fmt);
  vsnprintf(m.s, sizeof(m.s), fmt, a);
  va_end(a);
  ESP_LOGW("update", "%s", m.s);
  pref().save(&m);
  esphome::global_preferences->sync();
}

inline std::string get() {
  Msg m{};
  return pref().load(&m) ? std::string(m.s, strnlen(m.s, sizeof(m.s))) : std::string();
}

// a newer than b? "1.2.0" > "1.1.10"; "1.1.3-dev" counts as older than "1.1.3" (same rule as ui.js)
inline bool newer(const std::string &a, const std::string &b) {
  unsigned x[3]{}, y[3]{};
  auto parse = [](const char *p, unsigned *v) {  // "1.2.3" (no sscanf: saves flash)
    for (int i = 0; i < 3 && *p; i++) { char *e; v[i] = strtoul(p, &e, 10); p = *e == '.' ? e + 1 : e; if (*e != '.') break; }
  };
  parse(a.c_str(), x);
  parse(b.c_str(), y);
  for (int i = 0; i < 3; i++) if (x[i] != y[i]) return x[i] > y[i];
  return a.find('-') == std::string::npos && b.find('-') != std::string::npos;
}

// live progress for the settings page while update mode downloads: GET /upd -> "<percent> <stage>"
// (served by the web server's own task, so it answers while the download blocks the main loop)
inline volatile int pct = -1;
inline const char *volatile stage = "starting";
class Handler : public AsyncWebHandler {
 public:
  bool canHandle(AsyncWebServerRequest *req) const override {
    char buf[AsyncWebServerRequest::URL_BUF_SIZE];
    auto url = req->url_to(buf);
    return url.size() == 4 && strncmp(url.c_str(), "/upd", 4) == 0;
  }
  void handleRequest(AsyncWebServerRequest *req) override {
    char b[48];
    snprintf(b, sizeof(b), "%d %s", pct, stage);
    req->send(200, "text/plain", b);
  }
};
inline void serve() { esphome::web_server_base::global_web_server_base->add_handler(new Handler()); }

inline unsigned largest() { return heap_caps_get_largest_free_block(MALLOC_CAP_8BIT); }
}  // namespace updlog
