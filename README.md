# SmallTV custom firmware

Standalone ESPHome firmware for the **GeekMagic SmallTV (ESP32-C2 version)**, the small 240x240 desktop screen. Once it's flashed it works on its own, with no app, cloud, or Home Assistant needed.

- 13 clock faces (Stock, Analog, Flip, Matrix, Moon, Pomodoro and more)
- Weather for any city, with a 3-day forecast (Open-Meteo, no API key), in °C or °F and km/h or mph
- Gallery for your own GIFs and photos, uploaded from the browser
- Countdown page, night mode, brightness
- Settings on the device's own web page
- Updates from this repo's Releases with one click on that page

## Install (easy way)

You need a computer with Python 3 and a USB data cable for the SmallTV.

1. Download `smalltv.factory.bin` from the latest [release](https://github.com/ddddaaaattttoooo/rippedtv/releases/latest).
2. Install esptool:
   ```sh
   pip install esptool
   ```
3. Plug in the SmallTV. It shows up as a serial port, usually `/dev/ttyUSB0` on Linux or `COM3` on Windows.
4. **Back up the stock firmware first**, so you can always go back:
   ```sh
   esptool --port /dev/ttyUSB0 read-flash 0 0x400000 stock-backup.bin
   ```
5. Flash:
   ```sh
   esptool --port /dev/ttyUSB0 write-flash 0 smalltv.factory.bin
   ```
6. The screen says **WiFi setup**. On your phone, join the **SmallTV Setup** hotspot and pick your Wi-Fi. If no page pops up, open `192.168.4.1`.

After it connects, the screen shows its IP for 10 seconds. Open that IP in a browser to get the settings.

## Setup

- Enter your city to get the right weather and time. Switch to °F or mph in the same section.
- Upload GIFs and photos at `http://<SmallTV IP>/gallery`.
- If the device can't reach your Wi-Fi for 1 minute, it opens the **SmallTV Setup** hotspot again.
- If the page won't load, turn off "AP/SSID isolation" on your router.

## Updates

The screen checks this repo for a new release every 6 hours. When there is one, the screen tells you for a few seconds and the settings page shows an **Install** button. The screen shows progress while it updates. Don't unplug it then.

## Build it yourself

```sh
git clone https://github.com/ddddaaaattttoooo/rippedtv smalltv && cd smalltv
python3 -m venv venv
venv/bin/pip install esphome
cp secrets.example.yaml secrets.yaml   # your Wi-Fi and an OTA password
venv/bin/esphome run smalltv.yaml --device /dev/ttyUSB0   # first time, over USB
venv/bin/esphome run smalltv.yaml --device <SmallTV IP>   # after that, over Wi-Fi
```

Your own build remembers your Wi-Fi, so installing a release from the settings page later keeps it online.

`make_release.py` builds the release files (no Wi-Fi or passwords inside). Bump `version` in `smalltv.yaml` first.

## Going back to stock

```sh
esptool --port /dev/ttyUSB0 write-flash 0 stock-backup.bin
```

## Notes

- This firmware is for the **ESP32-C2** board only. The older ESP8266 SmallTV models won't work with it.
- Anyone on your network can open the settings and gallery pages, and release builds take Wi-Fi updates without a password. There is no login.
