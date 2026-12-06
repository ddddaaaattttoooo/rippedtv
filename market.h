#pragma once
// Stocks (Yahoo Finance chart API) and currency rates (open.er-api.com) for their screens, plus reminders.
// Responses are scanned with strstr instead of a JSON document: far less RAM on the C2.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <string>

namespace market {
struct Quote { char sym[12]; float price, prev; bool ok; float pts[16]; int np; };  // pts: today, every 30 min
inline Quote q[3];
inline int nq = 0;

struct Rate { char code[4]; float v; };
inline char base[4] = "USD";
inline Rate r[3];
inline int nr = 0;

// "AAPL, tsla nvda" -> up to 3 upper-case symbols
inline void set_stocks(const std::string &s) {
  nq = 0;
  const char *p = s.c_str();
  while (*p && nq < 3) {
    while (*p == ' ' || *p == ',') p++;
    int n = 0;
    Quote &o = q[nq];
    while (*p && *p != ' ' && *p != ',') {
      if (n < (int) sizeof(o.sym) - 1) o.sym[n++] = toupper((unsigned char) *p);
      p++;
    }
    if (n) { o.sym[n] = 0; o.ok = false; nq++; }
  }
}

// "USD GEL EUR" -> base USD, show GEL and EUR (up to 3)
inline void set_currency(const std::string &s) {
  char w[4][4]{};  // up to 4 words of letters, first 3 letters of each (no sscanf: it costs ~15KB of flash)
  int n = 0;
  for (const char *p = s.c_str(); *p && n < 4;) {
    while (*p && !isalpha((unsigned char) *p)) p++;
    int k = 0;
    while (isalpha((unsigned char) *p)) { if (k < 3) w[n][k++] = *p; p++; }
    if (k) n++;
  }
  nr = 0;
  if (n < 2) return;
  for (int i = 0; i < 3; i++) base[i] = toupper((unsigned char) w[0][i]);
  for (int k = 1; k < n; k++, nr++) {
    for (int i = 0; i < 3; i++) r[nr].code[i] = toupper((unsigned char) w[k][i]);
    r[nr].code[3] = 0;
    r[nr].v = NAN;
  }
}

// number after "key": in a JSON text, NAN if missing
inline float num(const std::string &body, const char *key) {
  auto at = body.find(key);
  return at == std::string::npos ? NAN : strtof(body.c_str() + at + strlen(key), nullptr);
}

inline void got_quote(int i, const std::string &body) {
  if (i >= nq) return;
  float p = num(body, "\"regularMarketPrice\":"), pc = num(body, "\"chartPreviousClose\":");
  q[i].ok = !std::isnan(p) && !std::isnan(pc) && pc > 0;
  if (!q[i].ok) return;
  q[i].price = p;
  q[i].prev = pc;
  q[i].np = 0;  // "close":[1.2,null,3.4,...] -> the sparkline
  auto at = body.find("\"close\":[");
  if (at == std::string::npos) return;
  const char *c = body.c_str() + at + 9;
  while (*c && *c != ']' && q[i].np < 16) {
    char *e;
    float v = strtof(c, &e);
    if (e != c) q[i].pts[q[i].np++] = v;
    else if (strncmp(c, "null", 4) == 0) e = (char *) c + 4;
    else break;
    c = e;
    if (*c == ',') c++;
  }
}

inline void got_rates(const std::string &body) {
  for (int i = 0; i < nr; i++) {
    char k[8];
    snprintf(k, sizeof(k), "\"%s\":", r[i].code);
    r[i].v = num(body, k);
  }
}

// world clocks: "London|51.51|-0.13;Tokyo|35.69|139.69" -> up to 3 cities; offsets come from fetch_world
struct City { char name[16]; float lat, lon; int off; bool ok; };
inline City w[3];
inline int nw = 0;
inline void set_world(const std::string &s) {
  nw = 0;
  size_t pos = 0;
  while (pos < s.size() && nw < 3) {
    size_t end = s.find(';', pos);
    if (end == std::string::npos) end = s.size();
    City c{};
    std::string it = s.substr(pos, end - pos);
    size_t a = it.find('|'), b = a == std::string::npos ? a : it.find('|', a + 1);
    if (b != std::string::npos) {
      size_t st = it.find_first_not_of(' ');
      snprintf(c.name, sizeof(c.name), "%.*s", (int) (a - std::min(st, a)), it.c_str() + std::min(st, a));
      c.lat = strtof(it.c_str() + a + 1, nullptr);
      c.lon = strtof(it.c_str() + b + 1, nullptr);
      w[nw++] = c;
    }
    pos = end + 1;
  }
}

// word wrap for the message screen: lines of at most `cols` letters (UTF-8 aware)
inline int wrap(const std::string &s, int cols, std::string *out, int max_lines) {
  int n = 0;
  std::string line, word;
  auto len = [](const std::string &x) { int k = 0; for (unsigned char c : x) k += (c & 0xC0) != 0x80; return k; };
  auto flush_word = [&]() {
    if (word.empty()) return;
    if (!line.empty() && len(line) + 1 + len(word) > cols) { if (n < max_lines) out[n++] = line; line.clear(); }
    line += (line.empty() ? "" : " ") + word;
    word.clear();
  };
  for (char c : s) {
    if (c == ' ' || c == '\n') flush_word(); else word += c;
  }
  flush_word();
  if (!line.empty() && n < max_lines) out[n++] = line;
  return n;
}

// reminders: "12-25 Christmas; 03-08 Mom's birthday" -> the next one from today (month, day)
struct Next { int days; std::string what; };
inline Next next_reminder(const std::string &s, int year, int mon, int day) {
  Next best{-1, ""};
  auto doy = [](int y, int m, int d) {  // day of year, good enough to count days ahead
    static const int start[12] = {0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334};
    return start[m - 1] + d + (m > 2 && y % 4 == 0 ? 1 : 0);
  };
  int today = doy(year, mon, day), len = year % 4 == 0 ? 366 : 365;
  size_t pos = 0;
  while (pos < s.size()) {
    size_t end = s.find(';', pos);
    if (end == std::string::npos) end = s.size();
    std::string item = s.substr(pos, end - pos);
    pos = end + 1;
    const char *p0 = item.c_str();
    char *e1, *e2;
    int m = strtol(p0, &e1, 10);
    if (e1 == p0 || *e1 != '-') continue;
    int d = strtol(e1 + 1, &e2, 10);
    if (e2 == e1 + 1 || m < 1 || m > 12 || d < 1 || d > 31) continue;
    while (*e2 == ' ') e2++;
    int used = e2 - p0;
    int left = doy(year, m, d) - today;
    if (left < 0) left += len;
    if (best.days < 0 || left < best.days) best = {left, item.substr(used)};
  }
  return best;
}
}  // namespace market
