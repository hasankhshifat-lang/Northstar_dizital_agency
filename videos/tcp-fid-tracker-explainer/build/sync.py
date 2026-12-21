import subprocess, numpy as np, json
out={}
N=len(json.load(open('film.json'))['chapters'])
for c in range(N):
    f=f'rec/ch{c:02d}.mp4'
    raw=subprocess.run(['ffmpeg','-v','error','-t','5','-i',f,'-vf','crop=8:8:2872:1612','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(raw,np.uint8).reshape(-1,8,8,3).mean(axis=(1,2))
    hit=[i for i,p in enumerate(a) if p[0]>180 and p[2]>180 and p[1]<100]
    out[c]=hit[0]/25 if hit else None
    print(c, hit[:10])
json.dump(out,open('build/sync.json','w'))
