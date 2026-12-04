# 무전 녹음 목소리 조각

게임의 무전(07z-vox4)이 이어 붙여 무전기 소리로 트는 목소리 조각입니다.

- `index.json`: `keys`(조각 열쇠 = 읽을 말, 번호는 목록 순서)와 `voices`(목소리 → 말투 → 가진 조각 번호).
- 파일: `<목소리>/<말투>/<번호>.mp3`. 목소리 `h`는 본부·포대, `a`·`b`·`c`는 분대들. 말투 `c`는 침착, `x`는 급함(겁먹은 분대).
- 지금 들어 있는 목소리는 무료 AI 음성 모델 Supertonic 3(Supertone, OpenRAIL-M 허가)으로 만들었습니다.

## 다시 만들기

```
node tools/vox-lines.mjs 3 > /tmp/vox-inv.json     # 게임이 하는 말 모으기
pip install supertonic
python3 tools/vox-make.py /tmp/vox-inv.json         # 없는 조각만 새로 만든다
```

## 직접 녹음한 목소리로 바꾸기

1. `index.json`의 `keys`에서 번호와 읽을 말을 찾습니다(예: 12번 = "적 출현").
2. 그 말을 녹음해 같은 이름으로 덮어씁니다. 예: `a/x/12.mp3` (분대 목소리 a의 급한 말투).
   - 아무 형식이나 녹음해도 `ffmpeg -i 녹음.m4a -af "silenceremove=1:0:-42dB,areverse,silenceremove=1:0:-42dB,areverse,dynaudnorm" -ar 16000 -ac 1 -b:a 24k a/x/12.mp3` 로 맞춥니다.
   - 앞뒤 무음 없이, 깨끗하게(무전기 필터는 게임이 겁니다).
3. `vox-make.py`는 이미 있는 파일을 다시 만들지 않으니 녹음 파일이 지켜집니다.

## 나라 말 무전(07z-vox5)

목소리 `<언어>-h`(본부·포대), `<언어>-a`·`<언어>-b`(분대들), 말투는 침착(`c`)만. 영어 en, 러시아어 ru, 독일어 de, 프랑스어 fr, 스페인어 es, 이탈리아어 it.
중국어는 모델이 지원하지 않고 일본어는 띄어쓰기가 없어 조각으로 잇기 어려워 기기 목소리로 읽습니다.

```
node tools/vox-lines5.mjs en > /tmp/vox-en.json
python3 tools/vox-make.py /tmp/vox-en.json --lang en
```
