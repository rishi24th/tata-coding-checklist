import subprocess, os
SRC=os.path.expanduser("~/Documents/Vibe code/skool-genie-stickman/_renders/long/07-monk-mode-for-boards-1440p.mp4")
SEGS=[(118.05,132.35),(132.60,136.65),(552.05,559.00),(559.40,567.95),(569.95,578.95),(600.70,604.40)]
END=3.2
fc=[];cat=""
for i,(a,b) in enumerate(SEGS):
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}]")
    fc.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st={b-a-0.08:.3f}:d=0.08[a{i}]")
    cat+=f"[v{i}][a{i}]"
n=len(SEGS)
fc.append(f"[1:v]format=yuv420p,setsar=1,fps=30,fade=t=in:d=0.3,trim=0:{END},setpts=PTS-STARTPTS[v{n}]")
fc.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{END}[a{n}]")
cat+=f"[v{n}][a{n}]"
fc.append(f"{cat}concat=n={n+1}:v=1:a=1[v][a]")
subprocess.run(["ffmpeg","-v","error","-i",SRC,"-loop","1","-framerate","30","-t",str(END),"-i","endcard.png",
 "-filter_complex",";".join(fc),"-map","[v]","-map","[a]","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p",
 "-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart","-y","skoolgenie-ad-monkmode-1440p.mp4"],check=True)
