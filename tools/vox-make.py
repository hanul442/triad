#!/usr/bin/env python3
"""녹음 목소리 무전: 조각 목록(tools/vox-lines.mjs 출력)으로 목소리 조각 파일을 만든다.

사용:
  node tools/vox-lines.mjs 3 > /tmp/vox-inv.json
  pip install supertonic   (무료 한국어 음성 모델 Supertonic 3, 처음 한 번 Hugging Face에서 받는다)
  python3 tools/vox-make.py /tmp/vox-inv.json [--only h:c] [--jobs 4]

결과: vox/<목소리>/<말투>/<번호>.mp3 와 vox/index.json
  - 목소리: h = 본부·포대(침착 c만), a·b·c = 분대들(침착 c, 급함 x)
  - 번호는 index.json의 keys 목록 순서. 같은 열쇠는 늘 같은 번호(이미 있는 번호는 유지하고 새 열쇠는 뒤에 붙인다).
  - 이미 있는 파일은 다시 만들지 않는다(직접 녹음해서 덮어쓴 파일을 지키려고). 다시 만들려면 그 파일을 지우고 돌린다.
  - 소리: 앞뒤 무음 자르기, 크기 맞추기, 16kHz 모노 MP3 24kbps. 무전기 필터는 게임이 틀 때 건다(파일은 깨끗하게).
"""
import json, os, sys, subprocess, tempfile, argparse
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'vox')
# 목소리: 모델 목소리 이름, 말투별 (빠르기)
VOICES = {
    'h': {'style': 'M5', 'sets': {'c': ('hc', 4, 1.12)}},
    'a': {'style': 'M1', 'sets': {'c': ('uc', 8, 1.15), 'x': ('ux', 15, 1.38)}},
    'b': {'style': 'M4', 'sets': {'c': ('uc', 8, 1.15), 'x': ('ux', 15, 1.38)}},
    'c': {'style': 'M3', 'sets': {'c': ('uc', 8, 1.15), 'x': ('ux', 15, 1.38)}},
}

def pick(inv, sp, th):
    """이 말투로 쓸 열쇠: 자주 나온 문구 + 모든 낱말(문구가 없을 때 낱말로 이어 붙인다)."""
    P, W = inv['phr'], inv['word']
    ks = [k for k, v in P.items() if v.get(sp, 0) >= th]
    ks += [w for w in W]
    return sorted(set(ks)), {k: P.get(k, {}).get('p', '') for k in ks}

# 나라 말 무전(07z-vox5): --lang en 이면 목소리 en-h(본부·포대), en-a·en-b(분대들), 침착한 말투만(급함은 게임이 빠르기·찌그러짐으로)
def lang_voices(L):
    return {
        f'{L}-h': {'style': 'M5', 'sets': {'c': ('hc', 5, 1.08)}},
        f'{L}-a': {'style': 'M1', 'sets': {'c': ('uc', 8, 1.12)}},
        f'{L}-b': {'style': 'M4', 'sets': {'c': ('uc', 8, 1.12)}},
    }

def text_for(k, p, style):
    if p == '?':
        return k + '?'
    if style == 'x':
        return k + '!'
    return k + ('!' if p == '!' else '.')

_tts = None
def _job(args):
    global _tts
    voice_style, style, speed, items, lang = args
    from supertonic import TTS
    import numpy as np, soundfile as sf
    if _tts is None:
        _tts = TTS(model='supertonic-3', intra_op_num_threads=1, inter_op_num_threads=1)
    st = _tts.get_voice_style(voice_style)
    done = 0
    with tempfile.TemporaryDirectory() as td:
        for i, txt, out in items:
            # 아주 짧은 말은 가끔 무음이 나온다: 소리가 날 때까지 몇 번 다시(조금씩 다르게)
            w = None
            for tr in range(6):
                x, _ = _tts.synthesize(txt, st, lang=lang, total_steps=6 + tr % 3 * 2, speed=speed * (1 - .05 * tr), silence_duration=0.05)
                x = np.asarray(x).reshape(-1)
                if float(np.abs(x).max()) > 0.08:
                    w = x; break
            if w is None:
                continue
            tmp = os.path.join(td, f'{i}.wav')
            sf.write(tmp, w, _tts.sample_rate if hasattr(_tts, 'sample_rate') else 44100)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af',
                            'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,'
                            'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse,'
                            'highpass=f=90,dynaudnorm=f=150:g=7,volume=0.9',
                            '-ar', '16000', '-ac', '1', '-b:a', '24k', out], check=True)
            if os.path.getsize(out) < 700:  # 무음만 남았다
                os.remove(out); continue
            done += 1
    return done

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inv')
    ap.add_argument('--only', default='')
    ap.add_argument('--lang', default='ko')
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 2)))
    a = ap.parse_args()
    inv = json.load(open(a.inv, encoding='utf-8'))
    ip = os.path.join(OUT, 'index.json')
    old = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {'keys': []}
    keys = list(old.get('keys', []))
    kid = {k: i for i, k in enumerate(keys)}
    idx = {'v': 1, 'rate': 16000, 'keys': keys, 'voices': dict(old.get('voices', {}))}
    jobs = []
    VS = VOICES if a.lang == 'ko' else lang_voices(a.lang)
    for v, V in VS.items():
        idx['voices'][v] = {}
        for style, (sp, th, speed) in V['sets'].items():
            ks, ps = pick(inv, sp, th)
            ids = []
            todo = []
            for k in ks:
                if k not in kid:
                    kid[k] = len(keys); keys.append(k)
                i = kid[k]; ids.append(i)
                out = os.path.join(OUT, v, style, f'{i}.mp3')
                if not os.path.exists(out):
                    todo.append((i, text_for(k, ps.get(k, ''), style), out))
            idx['voices'][v][style] = sorted(ids)
            if a.only and f'{v}:{style}' not in a.only.split(','):
                continue
            n = max(1, a.jobs)
            for j in range(n):
                part = todo[j::n]
                if part:
                    jobs.append((V['style'], style, speed, part, a.lang))
            print(f'{v}:{style} 조각 {len(ids)}개, 새로 만들 것 {len(todo)}개', file=sys.stderr)
    with ProcessPoolExecutor(max_workers=a.jobs) as ex:
        for n in ex.map(_job, jobs):
            print(f'  +{n}', file=sys.stderr)
    # 실제로 파일이 있는 조각만 목록에 남긴다
    for v, S in idx['voices'].items():
        if v not in VS:
            continue
        for style in S:
            S[style] = [i for i in S[style] if os.path.exists(os.path.join(OUT, v, style, f'{i}.mp3'))]
    os.makedirs(OUT, exist_ok=True)
    with open(ip, 'w', encoding='utf-8') as f:
        json.dump(idx, f, ensure_ascii=False, separators=(',', ':'))
    print('vox/index.json 저장', file=sys.stderr)

if __name__ == '__main__':
    main()
