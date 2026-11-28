import subprocess
import os
import time

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE_URL = "http://localhost:5173"
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

targets = [
    {
        "name": "desktop_login.png",
        "url": f"{BASE_URL}/login",
        "width": 1280,
        "height": 800
    },
    {
        "name": "desktop_register.png",
        "url": f"{BASE_URL}/register",
        "width": 1280,
        "height": 800
    },
    {
        "name": "mobile_login.png",
        "url": f"{BASE_URL}/login",
        "width": 390,
        "height": 844
    },
    {
        "name": "mobile_register.png",
        "url": f"{BASE_URL}/register",
        "width": 390,
        "height": 844
    }
]

for t in targets:
    out_path = os.path.join(OUT_DIR, t["name"])
    cmd = [
        CHROME_PATH,
        "--headless",
        "--disable-gpu",
        "--virtual-time-budget=1500",
        f"--window-size={t['width']},{t['height']}",
        f"--screenshot={out_path}",
        t["url"]
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if os.path.exists(out_path):
        size = os.path.getsize(out_path)
        print(f"Captured {t['name']} ({t['width']}x{t['height']}) -> {size} bytes")
    else:
        print(f"Failed to capture {t['name']}: {res.stderr}")

print("All auth UI screenshots captured successfully.")
