# 심야 병동(NIGHT HOSPITAL) 오픈소스 효과음 라이선스 목록

상업적 이용이 허용되는 **CC0**, **Public Domain**, **CC BY 4.0**, **CC BY-SA 3.0/4.0** 라이선스의 Wikimedia Commons 음원만 선별해 사용했으며, 나머지 미세 효과음(종이 마찰, 단말 비프, 카트 바퀴, 엘리베이터 차임, 공조기 등)은 `js/ambient-sfx.js` 및 `js/audio.js`의 Web Audio API 절차적 합성음으로 처리합니다.

## 1. 방문객·공간 효과음 (`assets/audio/sfx/visitor/`)

| 파일명 | 원본 파일 | 원본 URL | 저작자 | 라이선스 | 수정 여부 |
|---|---|---|---|---|---|
| `footsteps_normal.mp3` | `Footstep on Gravel (Gravity Sound).mp3` | https://commons.wikimedia.org/wiki/File:Footstep_on_Gravel_(Gravity_Sound).mp3 | Gravity Sound | CC BY 4.0 | 0.9s 트림, 음량 정규화(-18 LUFS) |
| `footsteps_slow.mp3` | `Footstep on Gravel (Gravity Sound).mp3` | https://commons.wikimedia.org/wiki/File:Footstep_on_Gravel_(Gravity_Sound).mp3 | Gravity Sound | CC BY 4.0 | `atempo=0.75` 감속, 음량 정규화 |
| `footsteps_fast.mp3` | `Footstep on Gravel (Gravity Sound).mp3` | https://commons.wikimedia.org/wiki/File:Footstep_on_Gravel_(Gravity_Sound).mp3 | Gravity Sound | CC BY 4.0 | `atempo=1.35` 가속, 음량 정규화 |
| `knock_wood.mp3` | `Knock on door.wav` | https://commons.wikimedia.org/wiki/File:Knock_on_door.wav | Asud / Wikimedia | CC0 | 0.85s 트림, 음량 정규화 |
| `knock_glass.mp3` | `Knocking on wood or door.ogg` | https://commons.wikimedia.org/wiki/File:Knocking_on_wood_or_door.ogg | stephan | Public Domain | 하이패스 필터(450Hz), 0.8s 트림 |
| `door_handle.mp3` | `Open and close closet door (Gravity Sound).wav` | https://commons.wikimedia.org/wiki/File:Open_and_close_closet_door_(Gravity_Sound).wav | Gravity Sound | CC BY 4.0 | 0.65s 트림, 음량 정규화 |
| `door_ward.mp3` | `Squeaky door.ogg` | https://commons.wikimedia.org/wiki/File:Squeaky_door.ogg | leonmire | Public Domain | 0.75s 트림, 음량 정규화 |
| `door_auto.mp3` | `Tram doors open and close hiss and beeping.ogg` | https://commons.wikimedia.org/wiki/File:Tram_doors_open_and_close_hiss_and_beeping.ogg | stephan | Public Domain | 0.9s 트림, 음량 정규화 |

## 2. 전화 효과음 (`assets/audio/sfx/`)

| 파일명 | 원본 파일 | 원본 URL | 저작자 | 라이선스 | 수정 여부 |
|---|---|---|---|---|---|
| `phone_ring_clinic.mp3` | `Model 500 Telephone British ring.ogg` | https://commons.wikimedia.org/wiki/File:Model_500_Telephone_British_ring.ogg | Wikimedia Commons | CC BY-SA 3.0 | 2.0s 트림, 음량 정규화 |
| `phone_ring_general.mp3` | `WWS AutomatictelephoneIskraEta80ringing.ogg` | https://commons.wikimedia.org/wiki/File:WWS_AutomatictelephoneIskraEta80ringing.ogg | Wikimedia Commons | CC BY 4.0 | 2.0s 트림, 음량 정규화 |
| `phone_ring_university.mp3` | `Telephone.ogg` | https://commons.wikimedia.org/wiki/File:Telephone.ogg | Wikimedia Commons | Public Domain | 1.8s 트림, 음량 정규화 |
| `phone_pickup.mp3` | `Noise in a telephone line.ogg` | https://commons.wikimedia.org/wiki/File:Noise_in_a_telephone_line.ogg | Wikimedia Commons | CC BY-SA 3.0 | 0.25s 트림, 음량 정규화 |
| `phone_dial_key.mp3` | `DTMF dialing.ogg` | https://commons.wikimedia.org/wiki/File:DTMF_dialing.ogg | Wikimedia Commons | Public Domain | 0.45s 트림, 음량 정규화 |
| `phone_ringback.mp3` | `UK ringback tone.ogg` | https://commons.wikimedia.org/wiki/File:UK_ringback_tone.ogg | Wikimedia Commons | CC BY-SA 3.0 | 1.1s 트림, 음량 정규화 |
| `phone_busy.mp3` | `NorthAmericanBusySignal.ogg` | https://commons.wikimedia.org/wiki/File:NorthAmericanBusySignal.ogg | Wikimedia Commons | Public Domain | 1.0s 트림, 음량 정규화 |
| `phone_hangup.mp3` | `IOS phone disconnect tone.wav` | https://commons.wikimedia.org/wiki/File:IOS_phone_disconnect_tone.wav | Wikimedia Commons | Public Domain | 0.7s 트림, 음량 정규화 |
