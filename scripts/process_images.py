from PIL import Image, ImageFilter, ImageDraw
import numpy as np, os
from collections import deque

ROOT=os.path.expanduser('~/workspace/skytour-next')
ref=Image.open(f'{ROOT}/reference/design-reference.jpg').convert('RGB')

def feather_blur_zone(im, box, radius=9, feather=18):
    """Blur a rectangular zone with feathered edges (hides embedded text)."""
    x0,y0,x1,y1=box
    blurred=im.filter(ImageFilter.GaussianBlur(radius))
    mask=Image.new('L', im.size, 0)
    d=ImageDraw.Draw(mask); d.rectangle([x0,y0,x1,y1], fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(feather))
    return Image.composite(blurred, im, mask)

def bottom_gradient(im, start=0.45, max_alpha=0.62):
    w,h=im.size
    grad=np.zeros((h,w),dtype=np.float32)
    for y in range(h):
        t=max(0.0,(y/h-start)/(1-start))
        grad[y,:]=t**1.4*max_alpha
    arr=np.asarray(im).astype(np.float32)
    arr*= (1-grad[...,None])
    return Image.fromarray(arr.astype(np.uint8))

# --- Destination cards (cropped from reference; embedded name hidden by blur+gradient) ---
dest={
 'newyork':(986,448,1168,588),'dubai':(798,448,976,588),'istanbul':(610,448,788,588),
 'paris':(422,448,600,588),'london':(234,448,412,588),'santorini':(46,448,224,588)}
for name,box in dest.items():
    c=ref.crop(box); w,h=c.size
    c=feather_blur_zone(c,(int(w*0.35),int(h*0.62),w,h),radius=7,feather=14)
    c=bottom_gradient(c,0.42,0.66)
    c=c.resize((w*3,h*3),Image.LANCZOS)
    c.save(f'{ROOT}/public/images/cards/dest-{name}.jpg',quality=90)

# --- Offer cards ---
offers={'france':(806,742,1168,862),'turkey':(424,742,792,862),'maldives':(42,742,410,862)}
for name,box in offers.items():
    c=ref.crop(box); w,h=c.size
    c=feather_blur_zone(c,(int(w*0.52),0,w,int(h*0.52)),radius=10,feather=16)      # title/days top-right
    c=feather_blur_zone(c,(int(w*0.40),int(h*0.60),int(w*0.82),h),radius=9,feather=14) # price bottom
    c=feather_blur_zone(c,(0,int(h*0.66),int(w*0.42),h),radius=8,feather=12)        # button bottom-left
    c=c.resize((w*2,h*2),Image.LANCZOS)
    c.save(f'{ROOT}/public/images/cards/offer-{name}.jpg',quality=90)

# --- Avatars ---
avatars={'mohamed':(763,984),'sara':(452,984),'ahmed':(153,984)}
for name,(cx,cy) in avatars.items():
    r=39
    c=ref.crop((cx-r,cy-r,cx+r,cy+r)).resize((234,234),Image.LANCZOS)
    c.save(f'{ROOT}/public/images/cards/avatar-{name}.jpg',quality=92)

# --- Hero left crop (hides embedded Travel The World text on the right) ---
hero=Image.open(f'{ROOT}/public/images/originals/hero.jpg').convert('RGB')
w,h=hero.size
hero.crop((0,0,int(w*0.665),h)).save(f'{ROOT}/public/images/hero-left.jpg',quality=92)

# --- Logo transparency: border flood-fill with small per-step tolerance ---
logo=Image.open(f'{ROOT}/public/images/originals/logo.jpg').convert('RGB')
a=np.asarray(logo).astype(np.int16)
H,W,_=a.shape
bg=np.zeros((H,W),dtype=bool)
dq=deque()
for x in range(W):
    for y in (0,H-1):
        if not bg[y,x]: bg[y,x]=True; dq.append((y,x))
for y in range(H):
    for x in (0,W-1):
        if not bg[y,x]: bg[y,x]=True; dq.append((y,x))
TOL=16
while dq:
    y,x=dq.popleft()
    c=a[y,x]
    for ny,nx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
        if 0<=ny<H and 0<=nx<W and not bg[ny,nx]:
            if np.abs(a[ny,nx]-c).max()<=TOL:
                bg[ny,nx]=True; dq.append((ny,nx))
alpha=np.where(bg,0,255).astype(np.uint8)
alpha_img=Image.fromarray(alpha).filter(ImageFilter.MinFilter(3))  # erode 1px fringe
alpha_img=alpha_img.filter(ImageFilter.GaussianBlur(0.8))
out=logo.convert('RGBA'); out.putalpha(alpha_img)
# trim to content
bbox=alpha_img.getbbox(); out=out.crop(bbox)
out.save(f'{ROOT}/public/images/logo-transparent.png')
print('logo size',out.size,'bg frac',bg.mean().round(3))

# verification composites: navy + checkerboard
for label,base in [('navy',Image.new('RGB',out.size,(6,42,94))),
                   ('checker',None)]:
    if base is None:
        base=Image.new('RGB',out.size,(255,255,255)); d=ImageDraw.Draw(base); s=40
        for yy in range(0,out.size[1],s):
            for xx in range(0,out.size[0],s):
                if (xx//s+yy//s)%2: d.rectangle([xx,yy,xx+s,yy+s],fill=(190,190,190))
    base.paste(out,(0,0),out)
    base.thumbnail((900,900)); base.save(f'/tmp/logo-on-{label}.png')

# contact sheet of crops
names=[f'dest-{n}' for n in dest]+[f'offer-{n}' for n in offers]+[f'avatar-{n}' for n in avatars]
thumbs=[]
for n in names:
    im=Image.open(f'{ROOT}/public/images/cards/{n}.jpg'); im.thumbnail((360,360)); thumbs.append((n,im))
sheet=Image.new('RGB',(1120,((len(thumbs)+2)//3)*300),(240,240,240))
d=ImageDraw.Draw(sheet)
for i,(n,im) in enumerate(thumbs):
    x,y=(i%3)*373,(i//3)*300
    sheet.paste(im,(x+6,y+24)); d.text((x+8,y+6),n,fill=(0,0,0))
sheet.save('/tmp/contact-sheet.png')
print('done')

# --- Why-us wide crop (full hat/suitcase/globe/camera/red pin; partial plane painted to white) ---
# Hero now uses originals/hero.jpg in full via CSS mask + navy gradient (embedded text hidden).
why=Image.open(f'{ROOT}/public/images/originals/why.jpg').convert('RGB').crop((0,60,1075,830))
b=np.asarray(why).astype(np.float32); h2,w2,_=b.shape
yy2,xx2=np.mgrid[0:h2,0:w2]
dist=np.sqrt((xx2-765)**2+(yy2-365)**2)
mask2=((xx2>895)&(yy2<215)&(dist>266))|((xx2>985)&(yy2>=215)&(yy2<420)&(dist>268))
m2=Image.fromarray((mask2*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))
alpha2=(np.asarray(m2).astype(np.float32)/255.0)[...,None]
why=Image.fromarray(np.clip(b*(1-alpha2)+255.0*alpha2,0,255).astype(np.uint8))
why.save(f'{ROOT}/public/images/why-wide.jpg',quality=93)
print('why-wide',why.size)
