# SmallTV custom firmware

Standalone ESPHome firmware for the **GeekMagic SmallTV (ESP32-C2 version)**, the small 240x240 desktop screen. Once it's flashed it works on its own, with no app, cloud, or Home Assistant needed.

- 13 clock faces (Stock, Analog, Flip, Matrix, Moon, Pomodoro and more)
- Weather for any city, with a 3-day forecast (Open-Meteo, no API key)
- Gallery for your own GIFs and photos, uploaded from the browser
- Countdown page, night mode, brightness
- Settings on the device's own web page, updates over Wi-Fi

## What you need

- A Linux, macOS or Windows computer with Python 3
- A USB data cable for the SmallTV (only needed for the first flash)

## Install

```sh
git clone <this repo> smalltv && cd smalltv
python3 -m venv venv
venv/bin/pip install esphome
cp secrets.example.yaml secrets.yaml
```

Edit `secrets.yaml` and put in your Wi-Fi name, Wi-Fi password, and a password of your choice for updates.

## First flash (USB)

1. Plug the SmallTV into your computer. It shows up as a serial port, usually `/dev/ttyUSB0` on Linux or `COM3` on Windows.
2. **Back up the stock firmware first**, so you can always go back:
   ```sh
   venv/bin/esptool --port /dev/ttyUSB0 read-flash 0 0x400000 stock-backup.bin
   ```
3. Flash:
   ```sh
   venv/bin/esphome run smalltv.yaml --device /dev/ttyUSB0
   ```

The first build takes a few minutes. When it finishes, the screen shows the clock.

## Setup

- Open `http://<SmallTV IP>/` in a browser. The IP is shown on your router, or in the flash log.
- Enter your city to get the right weather and time.
- Upload GIFs and photos at `http://<SmallTV IP>/gallery`.
- If the device can't reach your Wi-Fi for 1 minute, it opens a hotspot called **SmallTV Setup**. Join it from your phone and pick a network.
- If the page won't load, turn off "AP/SSID isolation" on your router.

## Updating (over Wi-Fi)

```sh
venv/bin/esphome run smalltv.yaml --device <SmallTV IP>
```

## Going back to stock

```sh
venv/bin/esptool --port /dev/ttyUSB0 write-flash 0 stock-backup.bin
```

## Notes

- This firmware is for the **ESP32-C2** board only. The older ESP8266 SmallTV models won't work with it.
- Anyone on your network can open the settings and gallery pages. There is no login.
