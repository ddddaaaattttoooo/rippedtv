"""Build a GitHub release: firmware without anyone's WiFi or OTA password, plus the manifest the
screens' "Firmware" update entity reads. New devices get WiFi from the "SmallTV Setup" hotspot.
Usage: bump project version in smalltv.yaml, then  venv/bin/python make_release.py "what changed"
Output in release/: smalltv.ota.bin (dashboard updates), smalltv.factory.bin (first USB flash), manifest.json"""
import hashlib, json, os, re, shutil, subprocess, sys

src = open("smalltv.yaml").read()
out = re.sub(r"(?ms)^[ \t]*# personal \{.*?^[ \t]*# \} personal\n", "", src)
assert "!secret" not in out and "${wifi" not in out, "release build still references secrets"
version = re.search(r'version: "([^"]+)"', out).group(1)
open("release.yaml", "w").write(out)
subprocess.run([sys.executable, "-m", "esphome", "compile", "release.yaml"], check=True)

build = ".esphome/build/smalltv/build"
os.makedirs("release", exist_ok=True)
size, slot = os.path.getsize(f"{build}/firmware.ota.bin"), 0x150000  # app slot size in partitions.csv
assert size <= slot * 0.95, f"firmware is {size / slot:.1%} of its slot: keep it under 95% so updates keep room to grow"
shutil.copy(f"{build}/firmware.ota.bin", "release/smalltv.ota.bin")
shutil.copy(f"{build}/firmware.factory.bin", "release/smalltv.factory.bin")
md5 = hashlib.md5(open("release/smalltv.ota.bin", "rb").read()).hexdigest()
summary = sys.argv[1] if len(sys.argv) > 1 else f"rippedtv {version}"
json.dump({"name": "rippedtv", "version": version, "builds": [{
    "chipFamily": "ESP32-C2",
    "ota": {"path": "smalltv.ota.bin", "md5": md5, "summary": summary,
            "release_url": f"https://github.com/ddddaaaattttoooo/rippedtv/releases/tag/v{version}"},
    "parts": [{"path": "smalltv.factory.bin", "offset": 0}]}]},
    open("release/manifest.json", "w"), indent=2)
print(f"release/ ready for v{version}, md5 {md5}")
