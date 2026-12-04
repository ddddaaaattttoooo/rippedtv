// Adds a "GIFs & photos" link to the SmallTV settings page (ESPHome web_server js_include).
document.addEventListener("DOMContentLoaded", () => {
  const a = document.createElement("a");
  a.href = "/gallery";
  a.textContent = "GIFs & photos →";
  a.style.cssText = "position:fixed;top:12px;right:16px;z-index:99;padding:8px 14px;border-radius:6px;" +
    "background:#111;color:#fff;font:14px sans-serif;text-decoration:none";
  document.body.appendChild(a);
});
