# Tạo giọng đọc tiếng Việt miễn phí bằng espeak-ng: chuẩn hóa chữ viết tắt, đọc từng câu, chèn quãng nghỉ.
# Dùng: python3 tools/tts_vi.py <tts.json> <thư-mục-ra> [giọng: vi|vi-vn-x-central|vi-vn-x-south] [tốc-độ]
import json, re, subprocess, sys, wave, os
src, outd = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'vi'
speed = sys.argv[4] if len(sys.argv) > 4 else '135'
os.makedirs(outd, exist_ok=True)
SPELL = [  # chữ viết tắt -> cách đọc từng chữ cái
 (r'\bTLUD\b','tê e lờ u đê'),(r'\bPVC\b','pê vê xê'),(r'\bPET\b','pê e tê'),(r'\bPE\b','pê e'),(r'\bPP\b','pê pê'),(r'\bPS\b','pê ét'),
 (r'\bpH\b','pê hát'),(r'\bdioxin\b','đi ô xin'),(r'\bCO₂\b','xê o hai'),
]
def speak(t):
    for a, b in SPELL: t = re.sub(a, b, t)
    return t.replace(':', ',').replace('…', '.')
def sil(w, sec, rate):
    w.writeframes(b'\x00\x00' * int(rate * sec))
for o in json.load(open(src)):
    sents = [s for s in re.split(r'(?<=[.!?])\s+', o['text']) if s]
    parts = []
    for i, s in enumerate(sents):
        f = f"{outd}/_{o['n']}_{i}.wav"
        subprocess.run(['espeak-ng', '-v', voice, '-s', speed, '-p', '45', '-g', '4', '-w', f, speak(s)], check=True)
        parts.append((f, 0.7 if s.endswith('?') else 0.5))
    out = wave.open(f"{outd}/s{o['n']}.wav", 'wb')
    for k, (f, gap) in enumerate(parts):
        r = wave.open(f)
        if k == 0: out.setparams(r.getparams())
        out.writeframes(r.readframes(r.getnframes())); rate = r.getframerate(); r.close(); os.remove(f)
        if k < len(parts) - 1: sil(out, gap, rate)
    out.close()
print('ok')
