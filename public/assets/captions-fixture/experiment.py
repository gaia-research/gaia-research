import collections, hashlib, io, json, pathlib, platform, subprocess as sp, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, __version__ as pillow
W,H,F,N=360,640,24,240
font="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
font_sha=hashlib.sha256(pathlib.Path(font).read_bytes()).hexdigest()
font_s=ImageFont.truetype(font,15)
font_l=ImageFont.truetype(font,22)
font_caption=ImageFont.truetype(font,18)
cues=[(16,52,"CHECK RETRIES"),(78,112,"READ THE RESULT"),(145,193,"FAILURES FOUND")]
shift=12
def sha(b): return hashlib.sha256(b).hexdigest()
def run(args,data=None): return sp.run(args,input=data,stdout=sp.PIPE,stderr=sp.PIPE,check=True).stdout
def cue(f,delta): return next((t for a,b,t in cues if a+delta<=f<b+delta),"")
def source(f):
 im=Image.new("RGB",(W,H),"#13161e")
 d=ImageDraw.Draw(im)
 d.rounded_rectangle((26,176,334,438),radius=16,fill="#202938",outline="#435065",width=2)
 d.text((49,201),"WEBHOOK RETRY TEST",font=font_s,fill="#f2d390")
 for y,t,v,col in [(244,"Succeeded",12,"#dcf7e5"),(294,"Pending",0,"#e9e9f0"),(344,"Failed",3,"#ffaf95")]:
  d.rounded_rectangle((44,y,316,y+44),radius=7,fill="#283346")
  d.text((57,y+10),t,font=font_s,fill="#eeeeee")
  d.text((294,y+10),str(v),anchor="rt",font=font_s,fill=col)
 d.text((26,119),f"synthetic fixture · frame {f:03d}",font=font_s,fill="#e7e8ef")
 d.rectangle((38,528,322,534),fill="#323947")
 d.rectangle((38,528,38+int(f*284/(N-1)),534),fill="#ebad42")
 return im
def paint(im,caption,y,changed):
 if caption:
  d=ImageDraw.Draw(im)
  d.rounded_rectangle((71,y,289,y+35),radius=6,fill="#211925" if changed else "#22252c")
  d.text((180,y+17),caption,font=font_caption,anchor="mm",fill="#ffd995" if changed else "#ffffff")
 return im
def layer(f,y,changed,delta=0):
 return paint(Image.new("RGBA",(W,H),(0,0,0,0)),cue(f,delta),y,changed)
def audio(delta):
 a=np.zeros(48000*10,dtype="<i2")
 for start,_,_ in cues:
  p=(start+delta)*2000
  a[p:p+100]=9000
 b=io.BytesIO()
 with wave.open(b,"wb") as w: w.setparams((1,2,48000,len(a),"NONE","not compressed")); w.writeframes(a.tobytes())
 b.seek(0)
 with wave.open(b,"rb") as w: v=np.frombuffer(w.readframes(w.getnframes()),dtype="<i2")
 return b.getvalue(),np.flatnonzero((v!=0)&np.r_[True,v[:-1]==0]).tolist()
def media(name,frames,alpha=False):
 p="rgba" if alpha else "rgb24"
 c=["ffmpeg","-v","error","-f","rawvideo","-pix_fmt",p,"-s",f"{W}x{H}","-framerate",str(F),"-i","pipe:0","-an","-threads","2","-c:v","ffv1","-pix_fmt","bgra" if alpha else "bgr0","-f","matroska","pipe:1"]
 b=run(c,b"".join(frames))
 probe=json.loads(run(["ffprobe","-v","error","-select_streams","v:0","-count_frames","-show_streams","-of","json","pipe:0"],b))["streams"][0]
 raw=run(["ffmpeg","-v","error","-threads","2","-i","pipe:0","-threads","2","-f","rawvideo","-pix_fmt",p,"pipe:1"],b)
 assert probe["width"]==W and probe["height"]==H and probe["avg_frame_rate"]=="24/1" and int(probe["nb_read_frames"])==N
 return b,raw,{"name":name,"bytes":len(b),"sha256_container":sha(b),"sha256_decoded":sha(raw),"n_read_frames":int(probe["nb_read_frames"]),"fps":probe["avg_frame_rate"],"duration_frames_per_fps_s":N/F,"codec":probe["codec_name"],"encoder_argv":c}
def generate(kind):
 for f in range(N):
  if kind=="base": im=source(f)
  elif kind=="overlay_before": im=layer(f,350,False)
  elif kind=="overlay_style": im=layer(f,436,True)
  elif kind=="overlay_retime": im=layer(f,436,True,shift)
  else: im=paint(source(f),cue(f,0),350,False)
  yield im.tobytes()
sizes={"base":3,"baked_baseline":3,"overlay_before":4,"overlay_style":4,"overlay_retime":4}
output=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else None
if output: output.mkdir(parents=True,exist_ok=True)
data={}
for k,ch in sizes.items():
 b,raw,m=media(k,generate(k),ch==4)
 if output: (output/(k+".mkv")).write_bytes(b)
 data[k]=(np.frombuffer(raw,dtype="u1").reshape(N,H,W,ch),m)
before,old=data["overlay_before"][0],data["baked_baseline"][0]
base=data["base"][0]
new,retime=data["overlay_style"][0],data["overlay_retime"][0]
def cmp(overlay,underlay):
 mask=overlay[:,:,:,3]>0
 assert np.all((overlay[:,:,:,3]==0)|(overlay[:,:,:,3]==255))
 return np.where(mask[:,:,:,None],overlay[:,:,:,:3],underlay)
def frame_activity(x): return np.any(x[:,:,:,3],axis=(1,2))
def edges(x):
 a=frame_activity(x)
 return np.flatnonzero(a & ~np.r_[False,a[:-1]]).tolist(),np.flatnonzero(~a & np.r_[False,a[:-1]]).tolist()
start0,end0=edges(before); start1,end1=edges(new); start2,end2=edges(retime)
old_overlap=float(np.max(before[:,:,:,3]))
a0,ap0=audio(0); a1,ap1=audio(shift)
affected=0; outside=0; ghost_frames=0; covered_roi=0; uncovered_roi=0; baseline_match=0
for f in range(N):
 a,b,n,r,bg=before[f:f+1],old[f:f+1],new[f:f+1],retime[f:f+1],base[f:f+1]
 original=cmp(a,bg)
 sty=cmp(n,bg)
 moved_on_baked=cmp(n,b)
 union=(a[:,:,:,3]>0)|(n[:,:,:,3]>0)
 outside+=int(np.count_nonzero(np.any(original!=sty,axis=3)&~union))
 affected+=int(np.any(original!=sty))
 ghost_frames+=int(np.any(moved_on_baked!=sty))
 baseline_match+=int(np.array_equal(original,b))
 covered_roi+=int(np.any(a[:,344:388,277:310,3]))
 uncovered_roi+=int(not np.any(n[:,344:388,277:310,3]) and np.any(n[:,:,:,3]))
 if output and f==20:
  im=Image.new("RGB",(W*3,H))
  for i,x in enumerate([bg[0],original[0],sty[0]]): im.paste(Image.fromarray(x),(i*W,0))
  im.save(output/"comparison_frame_020.png")
mis=np.count_nonzero(frame_activity(new)!=frame_activity(retime))
receipt={"platform":platform.platform(),"python":platform.python_version(),"pillow":pillow,"numpy":np.__version__,"ffmpeg":run(["ffmpeg","-version"]).decode().splitlines()[0],"ffprobe":run(["ffprobe","-version"]).decode().splitlines()[0],"font_sha256":font_sha,"resolution":[W,H],"fps":F,"frame_count":N,"duration_s":N/F,"input_cues":[{"start_frame":a,"end_exclusive_frame":b,"text":t} for a,b,t in cues],"video":[x[1] for x in data.values()],"decoded_cue_activity":{"before":[start0,end0],"style":[start1,end1],"retime":[start2,end2]},"audio_event_onset_samples":{"original":ap0,"shifted":ap1},"audio_sample_rate_hz":48000,"audio_sha256":[sha(a0),sha(a1)],"metrics":{"composite_before_matches_baked_frames":baseline_match,"style_changed_frames":affected,"changed_pixels_outside_union_alpha_footprints":outside,"naive_overlay_on_baked_ghost_frames":ghost_frames,"value_roi_overlapped_before_on_caption_active_frames":covered_roi,"value_roi_free_after_on_caption_active_frames":uncovered_roi,"style_vs_retimed_presence_disagreement_frames":int(mis),"old_caption_early_vs_retimed_audio_ms":[(p-f*2000)/48 for p,f in zip(ap1,start1)],"retimed_caption_error_ms":[(p-f*2000)/48 for p,f in zip(ap1,start2)]}}
assert baseline_match==240 and outside==0 and ghost_frames==affected==118 and (start0,end0)==(start1,end1) and mis==72
assert covered_roi==uncovered_roi==118 and receipt["metrics"]["retimed_caption_error_ms"]==[0,0,0]
if output:
 (output/"events-original.wav").write_bytes(a0)
 (output/"events-shifted.wav").write_bytes(a1)
 (output/"receipt.json").write_text(json.dumps(receipt,indent=2)+"\n")
 (output/"cues.json").write_text(json.dumps(receipt["input_cues"],indent=2)+"\n")
print(json.dumps(receipt,indent=2))
