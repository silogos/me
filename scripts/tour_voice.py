"""Records the guide's lines in src/tour.json with VoxCPM2, cloned from a recording of a real voice.

Writes public/tour/<lang>-<step>.mp3 and src/tour-voice.json, which holds when each word is spoken (for the mouth).
Lines are recorded sentence by sentence. Every take is listened to; one that sounds wrong is made again.
Sentences are kept in .tour-cache, so only changed ones are recorded the next time.

    <python with mlx-audio and mlx-whisper> scripts/tour_voice.py [recording [prompt "words in the prompt"]]

The prompt is a clip of a few seconds and exactly what is said in it; it keeps the speaker's accent.
Without a recording it opens a window to choose one. Any audio format works.
VOX_MODEL and WHISPER_MODEL can point to other copies of the models.
"""
import difflib, hashlib, json, os, pathlib, re, subprocess, sys, tempfile

os.environ.setdefault('HF_HUB_OFFLINE', '1')  # use the models already on this Mac, never download

import mlx.core as mx
import mlx_whisper
import numpy as np
from mlx_audio.tts import load_model
from scipy.signal import resample_poly

RATE = 48000
VOICE = os.environ.get('VOX_MODEL', 'mlx-community/VoxCPM2-8bit')
WHISPER = os.environ.get('WHISPER_MODEL', 'mlx-community/whisper-large-v3-turbo-q4')
TAKES = 4
# Names the voice reads wrong, spelled the way they sound. The text on the page stays as it is.
SAY = {
    'en': {'VLOW': 'Flow', 'Aegislabs': 'Eejis Labs', 'Next.js': 'Next JS', 'Node.js': 'Node JS', 'iClick': 'Eye Click'},
    'id': {'VLOW': 'Flow', 'nggak': 'enggak', 'Nggak': 'Enggak', 'Next.js': 'Next JS', 'Node.js': 'Node JS', 'iClick': 'ay klik'},
}
# What a right take sounds like to the recogniser, one word for each word on the page.
HEAR = {'en': {'VLOW': 'Flow'}, 'id': {'VLOW': 'Flow', 'iClick': 'ayklik'}}
PAUSE = 0.3  # seconds between sentences
root = pathlib.Path(__file__).resolve().parent.parent
manifest = root / 'src/tour-voice.json'
cache = root / '.tour-cache'
mx.set_cache_limit(0)  # hand freed memory back at once


def plain(word):
    return re.sub(r'\W', '', word.lower())


def trim(audio):
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    return audio[max(0, loud[0] - RATE // 20): loud[-1] + RATE // 8]


def listen(audio, text, lang):
    """How close the take is to the text (0 to 1), what was heard, and [start, end] for every word of the text."""
    heard = mlx_whisper.transcribe(
        resample_poly(audio, 1, 3).astype(np.float32), path_or_hf_repo=WHISPER, language=lang, word_timestamps=True
    )
    spoken = [w for part in heard['segments'] for w in part['words'] if plain(w['word'])]
    said, words = [plain(w['word']) for w in spoken], text.split()
    wanted = [plain(w) for w in words]
    score = difflib.SequenceMatcher(None, ''.join(wanted), ''.join(said), autojunk=False).ratio()

    # Words that were recognised keep their own time; the others share the time between them by length.
    times = [None] * len(words)
    for a, b, size in difflib.SequenceMatcher(None, wanted, said, autojunk=False).get_matching_blocks():
        for i in range(size):
            times[a + i] = [spoken[b + i]['start'], spoken[b + i]['end']]
    i = 0
    while i < len(words):
        if times[i]:
            i += 1
            continue
        j = next((k for k in range(i, len(words)) if times[k]), len(words))
        start = times[i - 1][1] if i else 0.05
        end = times[j][0] if j < len(words) else len(audio) / RATE - 0.1
        edges = start + (end - start) * np.cumsum([0] + [len(w) for w in words[i:j]]) / sum(len(w) for w in words[i:j])
        for k in range(i, j):
            times[k] = [edges[k - i], edges[k - i + 1]]
        i = j
    return score, heard['text'].strip(), [[round(float(a), 2), round(float(b), 2)] for a, b in times]


def record(model, clone, voice_id, text, lang):
    """One sentence as (audio, words), from the cache if it was recorded before."""
    spoken = text.replace('’', "'")
    for name, sound in SAY[lang].items():
        spoken = spoken.replace(name, sound)
    key = hashlib.sha1(f'{voice_id}|{lang}|{spoken}|{text}'.encode()).hexdigest()[:16]
    saved = cache / f'{key}.npz'
    if saved.exists():
        data = np.load(saved)
        return data['audio'], data['words'].tolist()
    target = text
    for name, sound in HEAR[lang].items():
        target = target.replace(name, sound)
    best = None
    for take in range(TAKES):
        mx.random.seed(40 + take)
        parts = model().generate(text=spoken, inference_timesteps=20, cfg_value=2.0, **clone)
        audio = trim(np.concatenate([np.array(part.audio, dtype=np.float32).reshape(-1) for part in parts]))
        score, heard, words = listen(audio, target, lang)
        print(f'   {score:.2f} {len(audio) / RATE:.1f}s  {heard}', flush=True)
        if not best or score > best[0]:
            best = score, audio, words
        if score >= 0.96:
            break
    audio = best[1] / np.sqrt(np.mean(best[1] ** 2)) * 0.08  # the same loudness for every sentence
    np.savez(saved, audio=audio, words=np.array(best[2]))
    return audio, best[2]


def main(clone):
    (root / 'public/tour').mkdir(parents=True, exist_ok=True)
    cache.mkdir(exist_ok=True)
    voice = json.loads(manifest.read_text())
    voice_id = hashlib.sha1(b''.join(pathlib.Path(v).read_bytes() for k, v in clone.items() if 'audio' in k)).hexdigest()
    loaded = []

    def model():
        if not loaded:
            loaded.append(load_model(VOICE))
        return loaded[0]

    for step in json.loads((root / 'src/tour.json').read_text()):
        for lang in ('en', 'id'):
            text, name = step[lang], f"{lang}-{step['at']}"
            target = root / f'public/tour/{name}.mp3'
            if target.exists() and voice.get(lang, {}).get(step['at'], {}).get('text') == text:
                continue
            print(name, flush=True)
            pieces, words, at = [], [], 0.0
            for sentence in re.split(r'(?<=[.?!])\s+', text):
                audio, times = record(model, clone, voice_id, sentence, lang)
                words += [[round(a + at, 2), round(b + at, 2)] for a, b in times]
                pieces += [audio, np.zeros(int(PAUSE * RATE), dtype=np.float32)]
                at += len(audio) / RATE + PAUSE
            assert len(words) == len(text.split())
            subprocess.run(
                ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                 '-af', 'loudnorm=I=-17:TP=-1.5', '-ar', str(RATE), '-b:a', '64k', target],
                input=np.concatenate(pieces[:-1]).astype(np.float32).tobytes(), check=True,
            )
            voice.setdefault(lang, {})[step['at']] = {'text': text, 'words': words}
            manifest.write_text(json.dumps(voice, ensure_ascii=False) + '\n')
    print('ALL LINES RECORDED')


def choose():
    script = 'POSIX path of (choose file with prompt "Pilih rekaman suara Anda" of type {"public.audio"})'
    return subprocess.run(['osascript', '-e', script], capture_output=True, text=True).stdout.strip()


def as_wav(recording, folder, name):
    if not pathlib.Path(recording).is_file():
        sys.exit(f'Rekaman tidak ditemukan: {recording or "tidak ada file yang dipilih"}')
    wav = f'{folder}/{name}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', recording, '-t', '30', '-ac', '1', '-ar', str(RATE), wav], check=True)
    return wav


if __name__ == '__main__':
    args = sys.argv[1:]
    with tempfile.TemporaryDirectory() as folder:
        clone = {'ref_audio': as_wav(args[0] if args else choose(), folder, 'voice')}
        if len(args) == 3:
            clone |= {'prompt_audio': as_wav(args[1], folder, 'prompt'), 'prompt_text': args[2].rstrip() + ' '}
        main(clone)
