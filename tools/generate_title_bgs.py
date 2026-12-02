#!/usr/bin/env python3
"""
메인 화면 전용 16:9 고품질 배경 3종 생성 및 WebP 최적화 스크립트
"""
import base64
import json
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API_URL = "http://127.0.0.1:7860/sdapi/v1/txt2img"

BACKGROUNDS = [
    {
        "id": "bg_title_clinic",
        "out": "assets/img/backgrounds/bg_title_clinic.jpg",
        "seed": 7001,
        "prompt": (
            "Wide 16:9 cinematic shot of a dark 2004 South Korean neighborhood medical clinic corridor at midnight, "
            "left side in deep shadow for menu composition, right side showing dim flickering fluorescent light, "
            "wooden reception counter, old glass door, cold teal and dark green atmosphere, "
            "photorealistic Korean indie horror film still, no text, no letters, no watermark."
        ),
    },
    {
        "id": "bg_title_general",
        "out": "assets/img/backgrounds/bg_title_general.jpg",
        "seed": 7002,
        "prompt": (
            "Wide 16:9 cinematic shot of a deserted 2004 South Korean general hospital ward corridor at midnight, "
            "left side in deep shadow, right side showing long perspective hallway, empty wheelchair, "
            "dim emergency exit glow, cold cyan and dark green fluorescent lighting, "
            "photorealistic psychological horror film still, no text, no letters, no watermark."
        ),
    },
    {
        "id": "bg_title_university",
        "out": "assets/img/backgrounds/bg_title_university.jpg",
        "seed": 7003,
        "prompt": (
            "Wide 16:9 cinematic shot of a vast empty 2004 South Korean university hospital main lobby at midnight, "
            "left side in deep shadow, right side showing towering cold glass windows with rain outside, "
            "distant reception desk and dark escalators, eerie cyan fluorescent reflections on tiled floor, "
            "photorealistic horror movie poster aesthetic, no text, no letters, no watermark."
        ),
    },
]


def main():
    for bg in BACKGROUNDS:
        out_jpg = ROOT / bg["out"]
        out_jpg.parent.mkdir(parents=True, exist_ok=True)
        if out_jpg.exists() and out_jpg.stat().st_size > 1024:
            print(f"[SKIP] {bg['id']}", flush=True)
            continue
        tmp_png = out_jpg.with_suffix(".png")
        if not (tmp_png.exists() and tmp_png.stat().st_size > 1024):
            payload = {
                "prompt": bg["prompt"],
                "width": 1024,
                "height": 576,
                "steps": 6,
                "cfg_scale": 1.0,
                "sampler_name": "UniPC Trailing",
                "seed": bg["seed"],
            }
            req = urllib.request.Request(
                API_URL,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=180) as resp:
                res = json.loads(resp.read().decode("utf-8"))
            raw = base64.b64decode(res["images"][0].split(",")[-1])
            tmp_png.write_bytes(raw)
        subprocess.run(
            ["sips", "-s", "format", "jpeg", "-s", "formatOptions", "86", str(tmp_png), "--out", str(out_jpg)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        tmp_png.unlink(missing_ok=True)
        print(f"[OK] {bg['id']} -> {bg['out']} ({out_jpg.stat().st_size} bytes)", flush=True)


if __name__ == "__main__":
    main()
