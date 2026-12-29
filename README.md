<p align="center">
  <img src="docs/rippedtv.png" width="620" alt="rippedtv">
</p>

<p align="center">Rip your SmallTV in half, now it's a rippedtv.</p>

<p align="center">
  <a href="https://gitlab.com/ddddaaaattttoooo/rippedtv/-/releases/permalink/latest"><img alt="Download rippedtv on GitLab" src="https://img.shields.io/badge/Download-on%20GitLab-2f6f78?style=for-the-badge&logo=gitlab&logoColor=white" /></a>
  <a href="https://ko-fi.com/ddddaaaattttoooo"><img src="https://img.shields.io/badge/Support-on%20Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white" alt="Support rippedtv on Ko-fi"></a>
  <a href="https://discord.gg/gr4uwUyYTG"><img alt="Join the Discord" src="https://img.shields.io/badge/Join-on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" /></a>
</p>

> **New:** rippedtv is redrawn from scratch: every clock face, every screen, the startup logo and the settings page, which now fits computers and phones. It comes with the next version, so the download still has the old look for now.

You have probably seen those tiny desk screens on Temu. rippedtv is my own firmware for them. It gives the screen 22 clock faces, weather, a pixel pet, your own GIFs and more, without an app or an account.

It only works on the GeekMagic SmallTV with the **ESP32-C2** chip. The older ESP8266 version is not supported.

## Clock faces

<p align="center"><img src="docs/faces.png" alt="All 22 clock faces" width="100%"></p>

## Screens

The screen cycles through the ones you turn on. Pick them on its settings page.

<p align="center"><img src="docs/screens.png" alt="Weather, rain, air quality, calendar, progress, weekend, fact and word of the day" width="100%"></p>
<p align="center"><img src="docs/screens2.png" alt="Stocks, currency, reminders, world clocks and a message" width="100%"></p>

There's also a countdown to any date.

## What it does

- Your own GIFs and photos on the screen, as a slideshow if you like.
- A pixel pet. An egg hatches into one of 10 animals, and you feed it, play with it and turn its lights off at night.
- Weather for any city: 3-day forecast, rain in the next 2 hours, air quality.
- Stocks, exchange rates, world clocks, reminders, and messages you send to the screen.
- You set it all up in your browser. It only talks to Open-Meteo for weather and GitHub for updates.
- Dims itself if the chip gets hot, and refreshes the pixels at night so nothing burns in.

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

It checks for a new release every 6 hours and tells you when there is one. Press **Install** on the settings page, or turn on **Auto-update** and it does it by itself at 03:30. Don't unplug it while it updates.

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

- There's no login: anyone on your network can open the settings and gallery pages.
- Weather and air quality come from [Open-Meteo](https://open-meteo.com) (free, no key).
