import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def tiles(path, th=1800, per=3, scale=0.5):
    m=Image.open(path).convert('RGB'); W,H=m.size
    base=path.rsplit('-full',1)[0]
    n=(H+th-1)//th; out=[]
    for s in range(0,n,per):
        cnt=min(per,n-s)
        sheet=Image.new('RGB',(cnt*(W+16),th),(110,110,110))
        for i in range(cnt):
            y=(s+i)*th; t=m.crop((0,y,W,min(H,y+th))); sheet.paste(t,(i*(W+16),0))
        sheet=sheet.resize((int(sheet.size[0]*scale),int(sheet.size[1]*scale)))
        fn=f'{base}-s{s//per}.jpg'; sheet.save(fn,quality=84); out.append(fn)
    print((W,H), ' '.join(out))
args=sys.argv[1:]
path=args[0]; th=int(args[1]) if len(args)>1 else 1800; per=int(args[2]) if len(args)>2 else 3; scale=float(args[3]) if len(args)>3 else 0.5
tiles(path,th,per,scale)
