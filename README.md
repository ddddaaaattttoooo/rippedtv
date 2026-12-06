<div align="center">

<img src="docs/logo.svg" width="120" alt="rippedtv logo">

# rippedtv

*Rip your SmallTV in half, now it's a rippedtv.*

**Custom firmware for the GeekMagic SmallTV (ESP32-C2).**<br>
23 clock faces, 16 screens, a pixel pet, your own GIFs. No app, no cloud, no account.

<p align="center">
  <a href="https://gitlab.com/ddddaaaattttoooo/rippedtv/-/releases/permalink/latest"><img alt="Download rippedtv on GitLab" src="https://img.shields.io/badge/Download-on%20GitLab-2f6f78?style=for-the-badge&logo=gitlab&logoColor=white" /></a>
  <a href="https://ko-fi.com/ddddaaaattttoooo"><img src="https://img.shields.io/badge/Support-on%20Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white" alt="Support rippedtv on Ko-fi"></a>
  <a href="https://discord.gg/gr4uwUyYTG"><img alt="Join the Discord" src="https://img.shields.io/badge/Join-on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" /></a>
</p>

[![Release](https://img.shields.io/github/v/release/ddddaaaattttoooo/rippedtv?style=flat-square&labelColor=17171a&color=ffc21a)](https://github.com/ddddaaaattttoooo/rippedtv/releases)
[![Downloads](https://img.shields.io/github/downloads/ddddaaaattttoooo/rippedtv/total?style=flat-square&labelColor=17171a&color=3da9ff)](https://github.com/ddddaaaattttoooo/rippedtv/releases)
[![License](https://img.shields.io/github/license/ddddaaaattttoooo/rippedtv?style=flat-square&labelColor=17171a&color=8a8a8a)](LICENSE)
[![ESPHome](https://img.shields.io/badge/built%20with-ESPHome-8a8a8a?style=flat-square&labelColor=17171a)](https://esphome.io)

</div>

## Clock faces

<p align="center"><img src="docs/faces.png" alt="All 23 clock faces" width="100%"></p>

## Screens

The screen cycles through the ones you turn on. Pick them on its settings page.

<p align="center"><img src="docs/screens.png" alt="Weather, rain, air quality, calendar, progress, weekend, fact and word of the day" width="100%"></p>
<p align="center"><img src="docs/screens2.png" alt="Stocks, currency, reminders, world clocks and a message" width="100%"></p>

Also: **GIFs & photos** from your browser (as a slideshow if you like), a **countdown** to any date, and **device info**.

## Features

|   |   |
|---|---|
| 🕰️ **23 faces** | Split-flap (or Nixie tubes), a lava lamp in 22 colours, a retro LCD watch, Tetris, radar, a tear-off calendar and more. Many have styles |
| 🐾 **Pixel pet** | An egg hatches into one of 10 pets (raccoons included). Feed it, play, cuddle, turn off the lights, all from the dashboard |
| 📈 **Your stuff** | Stocks, exchange rates, world clocks, reminders with public holidays, and a message you send to the screen |
| 🌦️ **Weather** | Any city, 3-day forecast, rain in the next 2 hours, air quality. °C or °F, km/h or mph |
| 🖼️ **Gallery** | Drop GIFs and photos on its web page. They're stored on the device |
| ⚙️ **Settings page** | Open the screen's IP in a browser. Nothing to install |
| ⬆️ **Updates** | Install with one click, or let it update itself at night. Live progress on the screen and the page |
| 🌡️ **Gentle on the screen** | Runs cool, dims itself if the chip gets hot, and refreshes the pixels every night so nothing stays stuck |
| 🔒 **Standalone** | No account, no cloud. It only talks to Open-Meteo (weather) and GitHub (updates) |

## Install

You need a computer with Python 3 and a **USB data cable** for the SmallTV.

**1. Download** `smalltv.factory.bin` from the [latest release](https://gitlab.com/ddddaaaattttoooo/rippedtv/-/releases/permalink/latest).

**2. Install esptool**
```sh
pip install esptool
```

**3. Plug in the SmallTV.** It shows up as a serial port: usually `/dev/ttyUSB0` on Linux, `COM3` on Windows.

**4. Back up the stock firmware**, so you can always go back:
```sh
esptool --port /dev/ttyUSB0 read-flash 0 0x400000 stock-backup.bin
```

**5. Flash**
```sh
esptool --port /dev/ttyUSB0 write-flash 0 smalltv.factory.bin
```

**6. Connect it to Wi-Fi.** The screen says **WiFi setup**. On your phone, join the **SmallTV Setup** hotspot and pick your network. If no page pops up, open `192.168.4.1`.

Once it's online, the screen shows its IP for 10 seconds. Open that IP in a browser for the settings.

> [!TIP]
> If the settings page won't load, turn off "AP isolation" or "SSID isolation" on your router.

## Updates

Every 6 hours the screen checks this repo for a new release. When there is one, the screen tells you and the settings page shows an **Install** button. Progress shows on the screen and the page, and the page tells you when it's done. Turn on **Auto-update** in Settings (⚙) and it installs new versions by itself at 03:30. Don't unplug it while it updates.

## Build it yourself

```sh
git clone https://github.com/ddddaaaattttoooo/rippedtv smalltv && cd smalltv
python3 -m venv venv && venv/bin/pip install esphome
cp secrets.example.yaml secrets.yaml                      # your Wi-Fi and an OTA password
venv/bin/esphome run smalltv.yaml --device /dev/ttyUSB0   # first time, over USB
venv/bin/esphome run smalltv.yaml --device <SmallTV IP>   # after that, over Wi-Fi
```

Your own build remembers your Wi-Fi, so a release installed later from the settings page stays online.<br>
`make_release.py` builds the release files, with no Wi-Fi or passwords inside. Bump `version` in `smalltv.yaml` first.

## Going back to stock

```sh
esptool --port /dev/ttyUSB0 write-flash 0 stock-backup.bin
```

## Good to know

- Only for the **ESP32-C2** SmallTV. The older ESP8266 models won't work.
- There's no login: anyone on your network can open the settings and gallery pages.
- Weather and air quality come from [Open-Meteo](https://open-meteo.com) (free, no key).
