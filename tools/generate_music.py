#!/usr/bin/env python3
"""
YuE Studio (yue2_worker.py) 기반 병원 호러 BGM 일괄 생성 스크립트
- Draw Things와 메모리 충돌을 피하기 위해 이미지 생성 완료 후 단독 실행
- 이미 존재하는 MP3는 건너뜀
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YUE_PYTHON = "/Users/mywellplus_release/Library/Application Support/YuE Studio/env/bin/python"
YUE_WORKER = "/Users/mywellplus_release/Library/Application Support/YuE Studio/src/tools/yue2_worker.py"

TRACKS = [
    {
        "id": "bgm_title",
        "out": "assets/audio/bgm_title.mp3",
        "seed": 4201,
        "style": "pure instrumental, no vocals, no singing, no speech, dark ambient minimal solo piano, cold hospital midnight drone"
    },
    {
        "id": "bgm_clinic",
        "out": "assets/audio/bgm_clinic.mp3",
        "seed": 4202,
        "style": "pure instrumental, no vocals, no singing, no speech, minimalist quiet solo piano, ticking clock ambient"
    },
    {
        "id": "bgm_general_hospital",
        "out": "assets/audio/bgm_general_hospital.mp3",
        "seed": 4203,
        "style": "pure instrumental, no vocals, no singing, no speech, cold dark ambient metallic resonance, low bass drone"
    },
    {
        "id": "bgm_university_hospital",
        "out": "assets/audio/bgm_university_hospital.mp3",
        "seed": 4204,
        "style": "pure instrumental, no vocals, no singing, no speech, deep ominous drone, dissonant strings, industrial hum"
    },
    {
        "id": "bgm_ending_true",
        "out": "assets/audio/bgm_ending_true.mp3",
        "seed": 4205,
        "style": "pure instrumental, no vocals, no singing, no speech, melancholic solo piano, soft ambient pads, emotional ending"
    }
]


def convert_to_mp3(src_audio: Path, dst_mp3: Path):
    dst_mp3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(src_audio),
            "-t", "36",
            "-af", "afade=t=in:st=0:d=1.2,afade=t=out:st=34:d=2,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "44100", "-ac", "2", "-b:a", "128k",
            str(dst_mp3)
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    todo = [t for t in TRACKS if args.force or not (ROOT / t["out"]).exists()]
    if args.limit:
        todo = todo[:args.limit]
    if not todo:
        print("SUMMARY: all BGM tracks already exist.", flush=True)
        return

    import os
    env = os.environ.copy()
    env.setdefault("YUE2_OUTPUT_DIR", str(ROOT / "tools" / "yue_out"))
    env.setdefault("HF_HUB_OFFLINE", "1")

    proc = subprocess.Popen(
        [YUE_PYTHON, "-u", YUE_WORKER],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        env=env,
    )

    try:
        for line in proc.stdout:
            s = line.strip()
            if not s:
                continue
            print(f"[YUE] {s}", flush=True)
            try:
                ev = json.loads(s)
            except json.JSONDecodeError:
                continue
            if ev.get("event") == "ready":
                break

        for t in todo:
            req = {
                "cmd": "generate",
                "style": t["style"],
                "lyrics": "[instrumental]\n[outro]\n",
                "instrumental": True,
                "cot": "off",
                "quality": "draft",
                "engines": "gpu",
                "max_tokens": 900,
                "seed": t["seed"],
                "title": f"nh_{t['id']}",
            }
            print(f"[REQ] {t['id']}", flush=True)
            proc.stdin.write(json.dumps(req) + "\n")
            proc.stdin.flush()

            song_path = None
            for line in proc.stdout:
                s = line.strip()
                if not s:
                    continue
                if not s.startswith('{"event": "progress"'):
                    print(f"[YUE] {s}", flush=True)
                try:
                    ev = json.loads(s)
                except json.JSONDecodeError:
                    continue
                if ev.get("event") == "song":
                    p = Path(ev["path"])
                    cand = p / "audio.flac" if p.is_dir() else p
                    if not cand.exists() and p.is_dir():
                        flacs = list(p.glob("*.flac")) + list(p.glob("*.wav"))
                        if flacs:
                            cand = flacs[0]
                    song_path = cand
                elif ev.get("event") in ("failed", "error"):
                    print(f"[ERR] {t['id']}: {ev.get('message')}", file=sys.stderr, flush=True)
                    break
                elif ev.get("event") == "idle":
                    break

            if song_path and song_path.exists():
                convert_to_mp3(song_path, ROOT / t["out"])
                print(f"[OK] {t['id']} -> {t['out']} ({(ROOT / t['out']).stat().st_size} bytes)")
            else:
                print(f"[ERR] {t['id']}: audio output missing", file=sys.stderr)

        proc.stdin.write(json.dumps({"cmd": "quit"}) + "\n")
        proc.stdin.flush()
    finally:
        proc.wait(timeout=30)


if __name__ == "__main__":
    main()
