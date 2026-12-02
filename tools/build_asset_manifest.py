#!/usr/bin/env python3
"""
data/*.js에서 tools/asset_manifest.json을 자동 생성하는 스크립트
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE_STYLE = (
    "Photorealistic South Korean hospital in 2004, analog photography, "
    "old fluorescent lighting, subtle green and cyan color cast, "
    "restrained psychological horror, cinematic composition, original fictional."
)

images = [
    {"id": "bg_title", "out": "assets/img/backgrounds/title.jpg", "width": 1024, "height": 576, "seed": 11,
     "prompt": f"Empty 2004 Korean hospital nursing station at midnight, CRT monitor, paper charts, rain outside window, {BASE_STYLE}"},
    {"id": "hosp_clinic", "out": "assets/img/hospitals/clinic.jpg", "width": 768, "height": 432, "seed": 12,
     "prompt": f"Small 2004 Korean neighborhood medical clinic reception desk at night, paper charts, {BASE_STYLE}"},
    {"id": "hosp_general", "out": "assets/img/hospitals/general.jpg", "width": 768, "height": 432, "seed": 13,
     "prompt": f"2004 Korean general hospital ward corridor and nursing station at midnight, {BASE_STYLE}"},
    {"id": "hosp_university", "out": "assets/img/hospitals/university.jpg", "width": 768, "height": 432, "seed": 14,
     "prompt": f"Large 2004 Korean university hospital central control room with CRT monitors at midnight, {BASE_STYLE}"},
]

# 27 CCTV channels
hosp_text = (ROOT / "data" / "hospitals.js").read_text(encoding="utf-8")
for idx, m in enumerate(re.finditer(r"id:\s*'([^']+)',\s*hospital:\s*'([^']+)',\s*code:\s*'([^']+)',\s*name:\s*'([^']+)',\s*img:\s*'([^']+)'", hosp_text)):
    cid, hosp, code, name, img = m.groups()
    images.append({
        "id": f"cctv_{cid}",
        "out": img,
        "width": 512,
        "height": 384,
        "seed": 1100 + idx,
        "prompt": f"Fixed high-angle analog CRT surveillance footage inside {name} of a 2004 Korean hospital at midnight, plain blank walls, empty hallway, greenish tint, low contrast, film grain, absolutely no signs, no boards, no text, no letters, no numbers."
    })

# 80 characters
char_text = (ROOT / "data" / "characters.js").read_text(encoding="utf-8")
char_blocks = re.findall(
    r"\{\s*id:\s*'([^']+)',\s*hospital:\s*'([^']+)',\s*name:\s*'([^']+)',\s*age:\s*'([^']+)',\s*role:\s*'([^']+)'[^}]*?gender:\s*'([mf])'[^}]*?age:\s*'([^']+)'",
    char_text,
    re.DOTALL,
)
for idx, (cid, hosp, name, age_kor, role, gender, age_grp) in enumerate(char_blocks):
    if gender == "f":
        if age_grp in ("young", "adult"):
            beauty = "gorgeous, elegant, attractive young adult Korean woman, Korean drama actress visual, delicate refined features, clear glowing skin, soft flattering 85mm cinematic portrait lighting, gentle composed expression"
        else:
            beauty = "graceful, dignified adult Korean woman, Korean drama actress visual, natural clear skin, warm flattering cinematic portrait lighting"
    else:
        if age_grp in ("young", "adult"):
            beauty = "handsome, stylish, attractive young adult Korean man, Korean drama actor visual, sharp refined jawline, clear skin, soft flattering 85mm cinematic portrait lighting, calm intelligent expression"
        else:
            beauty = "charismatic, distinguished adult Korean man, Korean drama actor visual, natural skin, flattering cinematic portrait lighting"

    images.append({
        "id": f"char_{cid}",
        "out": f"assets/img/portraits/{cid}.jpg",
        "width": 448,
        "height": 600,
        "seed": 5000 + idx,
        "prompt": f"Close-up upper body portrait of a {beauty}, wearing authentic early 2000s Korean hospital {role} attire, clean soft-lit hospital corridor background, high aesthetic photorealistic film still."
    })

# 10 endings
end_text = (ROOT / "data" / "endings.js").read_text(encoding="utf-8")
ENDING_SCENES = {
    "end_safe_leave": "Empty Korean hospital lobby at dawn with warm morning sunlight streaming through glass doors",
    "end_clinic_last": "Dark empty neighborhood clinic waiting room with a single chair under a flickering light",
    "end_endless_shift": "Lonely 2004 hospital nursing desk at 3:59 AM under cold green fluorescent light",
    "end_empty_ward": "Empty dark hospital ward room with an unmade bed and moonlight through blinds",
    "end_new_inpatient": "Quiet hospital room bed looking toward a dimly lit hallway doorway",
    "end_deleted_record": "Empty medical records archive room with open steel filing cabinets",
    "end_missing_guard": "Empty security control room chair facing glowing green CRT monitors",
    "end_three_secrets": "Dawn light over a quiet Korean hospital exterior gate with a folder of papers",
    "end_all_home": "Peaceful empty hospital corridor at sunrise with open exit doors",
    "end_true_discharge": "Bright early morning sunlight outside a Korean university hospital main entrance",
}
for idx, m in enumerate(re.finditer(r"id:\s*'([^']+)'", end_text)):
    eid = m.group(1)
    scene = ENDING_SCENES.get(eid, "Atmospheric 2004 Korean hospital corridor at dawn")
    images.append({
        "id": eid,
        "out": f"assets/img/endings/{eid}.jpg",
        "width": 768,
        "height": 432,
        "seed": 8000 + idx,
        "prompt": f"{scene}, no text, no signage, no letters, blank walls, {BASE_STYLE}"
    })

manifest = {
    "project": "nighthospital",
    "model": "z_image_turbo_1.0_q8p.ckpt",
    "sampler": "UniPC Trailing",
    "steps": 6,
    "cfg": 1.0,
    "images": images
}
(ROOT / "tools" / "asset_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Generated tools/asset_manifest.json with {len(images)} image entries.")
