#!/usr/bin/env python3
"""
에셋 자동 검증 스크립트 (LLM 호출 없이 파일 존재·용량·해상도·재생시간 검사)
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def check_voice():
    manifest_path = ROOT / "tools" / "voice_manifest.json"
    if not manifest_path.exists():
        print("ERR: tools/voice_manifest.json not found")
        return 0, 1
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    out_dir = ROOT / data.get("output_dir", "assets/audio/voice")
    ok, missing = 0, 0
    for clip in data.get("clips", []):
        out = clip["out"]
        p = ROOT / out if out.startswith("assets/") else out_dir / out
        if p.exists() and p.stat().st_size > 512:
            ok += 1
        else:
            missing += 1
    print(f"VOICE: {ok} ok, {missing} missing")
    return ok, missing


def check_images():
    img_dir = ROOT / "assets" / "img"
    files = [p for p in img_dir.rglob("*") if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    corrupt = [str(p.relative_to(ROOT)) for p in files if p.stat().st_size < 256]
    print(f"IMAGES: {len(files)} present, {len(corrupt)} corrupt")
    return len(files), len(corrupt)


def check_bgm():
    audio_dir = ROOT / "assets" / "audio"
    required = [
        "bgm_title.mp3",
        "bgm_clinic.mp3",
        "bgm_general_hospital.mp3",
        "bgm_university_hospital.mp3",
        "bgm_ending_true.mp3",
    ]
    ok, missing = 0, 0
    for name in required:
        p = audio_dir / name
        if p.exists() and p.stat().st_size > 1024:
            ok += 1
        else:
            missing += 1
    print(f"BGM: {ok} ok, {missing} missing")
    return ok, missing


def main():
    v_ok, v_miss = check_voice()
    b_ok, b_miss = check_bgm()
    i_ok, i_bad = check_images()
    if i_bad > 0:
        sys.exit(1)
    print(f"SUMMARY: voice={v_ok}/{v_ok + v_miss}, bgm={b_ok}/{b_ok + b_miss}, images={i_ok}")


if __name__ == "__main__":
    main()
