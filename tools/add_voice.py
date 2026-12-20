# Ghép giọng đọc (tts/s{n}.wav) vào video theo mốc cảnh trong marks.json; xuất video có tiếng + phụ đề SRT.
# Dùng: python3 tools/add_voice.py <thư-mục-quay> <tts.json> <thư-mục-wav> <ra-mp4> <ra-srt>
import json, subprocess, re, sys, glob
rec, ttsj, wavd, out_mp4, out_srt = sys.argv[1:6]
T = json.load(open(ttsj)); M = json.load(open(f'{rec}/marks.json'))
vid = glob.glob(f'{rec}/*.mp4')[0] if glob.glob(f'{rec}/*.mp4') else f'{rec}/video-so-bo.mp4'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
def ts(x):
    ms = round(x*1000); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
inputs, flt, labels, srt, idx = [], [], [], '', 1
total = dur(vid)
for i, o in enumerate(T):
    f = f"{wavd}/s{o['n']}.wav"; d = dur(f); slot = o['d'] - 1.2
    tempo = max(1.0, d/slot); start = M['marks'][i]['start'] + 0.6; ms = int(start*1000)
    inputs += ['-i', f]
    flt.append(f'[{i}:a]aresample=44100,atempo={tempo:.3f},highpass=f=90,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=44100,adelay={ms}|{ms}[a{i}]')
    labels.append(f'[a{i}]')
    sents = [s for s in re.split(r'(?<=[.!?])\s+', o['text']) if s]; L = sum(len(s) for s in sents); t = start; ad = d/tempo
    for s in sents:
        dd = ad*len(s)/L; srt += f'{idx}\n{ts(t)} --> {ts(t+dd)}\n{s}\n\n'; idx += 1; t += dd
open(out_srt, 'w').write(srt)
fc = ';'.join(flt)+';'+''.join(labels)+f'amix=inputs={len(T)}:normalize=0:dropout_transition=0,apad=whole_dur={total:.2f},atrim=0:{total:.2f}[aout]'
subprocess.run(['ffmpeg','-loglevel','error','-y']+inputs+['-filter_complex',fc,'-map','[aout]','-ac','1','-ar','44100','/tmp/voice.wav'], check=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',vid,'-i','/tmp/voice.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','128k','-shortest',out_mp4], check=True)
print('ok', dur(out_mp4))
