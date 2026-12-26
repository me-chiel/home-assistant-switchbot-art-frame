"""Prepare the Frame 2 six-colour display buffer.

The 13.3-inch layout is verified. The 7.1-inch Frame 2 has the same
1600x1200 resolution; its controller layout is selectable ("split" like
the 13.3-inch, or "linear" plain scanlines) until it is verified.
The 31.5-inch Frame 2 uses the eight controller strips of the original
31.5-inch frame, verified on hardware, but its panel is mounted upside down.
"""
import io
import numpy as np
from PIL import Image, ImageOps

PALETTE=((0,0,0),(255,255,255),(255,255,0),(159,0,0),(0,0,255),(0,143,0))
_LUT=None

def _nearest_lut():
    """Nearest-ink index for every 24-bit colour (first match wins on ties)."""
    global _LUT
    if _LUT is None:
        pal=np.array(PALETTE,dtype=np.int32)
        lut=np.empty(1<<24,dtype=np.uint8)
        v=np.arange(256,dtype=np.int32)
        g=np.repeat(v,256);b=np.tile(v,256)
        for r in range(256):
            best=np.zeros(65536,dtype=np.uint8);dist=np.full(65536,10**9,dtype=np.int64)
            for k,(pr,pg,pb) in enumerate(PALETTE):
                d=(r-pr)**2+(g-pg)**2+(b-pb)**2
                m=d<dist;best[m]=k;dist[m]=d[m]
            lut[r<<16:(r+1)<<16]=best
        _LUT=lut.tobytes()
    return _LUT

def vendor_adjust(image):
    """numpy port of colorsys rgb->hsv->rgb with the same float operations."""
    a=np.asarray(image.convert('RGB'),dtype=np.float64)/255
    r,g,b=a[...,0],a[...,1],a[...,2]
    maxc=np.maximum(np.maximum(r,g),b);minc=np.minimum(np.minimum(r,g),b)
    v=maxc;rangec=maxc-minc;grey=minc==maxc
    with np.errstate(divide='ignore',invalid='ignore'):
        s=np.where(grey,0.0,rangec/maxc)
        rc=(maxc-r)/rangec;gc=(maxc-g)/rangec;bc=(maxc-b)/rangec
    h=np.where(r==maxc,bc-gc,np.where(g==maxc,2.0+rc-bc,4.0+gc-rc))
    h=np.where(grey,0.0,np.mod(h/6.0,1.0))
    s=np.minimum(1,s*1.05)
    i=(h*6.0).astype(np.int64);f=(h*6.0)-i
    p=v*(1.0-s);q=v*(1.0-s*f);t=v*(1.0-s*(1.0-f));i=i%6
    choices=[(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)]
    out=np.empty_like(a)
    for c in range(3):
        ch=np.select([i==n for n in range(6)],[choices[n][c] for n in range(6)])
        ch=np.where(s==0,v,ch)
        out[...,c]=np.minimum(255,np.maximum(0,ch*255-20.4)*1.1025)
    return Image.fromarray(np.trunc(out).astype(np.uint8),'RGB')

def stucki(image, indexed=False):
    """Same vendor Stucki kernel (divisor 64). Only the two same-row taps are
    sequential; the ten taps into the next two rows are added per row in numpy."""
    w,h=image.size;lut=_nearest_lut();pal=PALETTE
    src=np.asarray(image.convert('RGB'),dtype=np.int64).reshape(h,w,3)
    out=bytearray(w*h)
    nxt1=np.zeros((w,3),dtype=np.int64);nxt2=np.zeros((w,3),dtype=np.int64)
    E=np.empty((w,3),dtype=np.int64)
    taps1=((-2,2),(-1,4),(0,8),(1,4),(2,2));taps2=((-2,1),(-1,2),(0,4),(1,2),(2,1))
    for y in range(h):
        base=src[y]+nxt1
        br=base[:,0].tolist();bg=base[:,1].tolist();bb=base[:,2].tolist()
        er_l=[0]*w;eg_l=[0]*w;eb_l=[0]*w
        p1r=p1g=p1b=p2r=p2g=p2b=0;off=y*w
        for x in range(w):
            r=br[x]+p1r;g=bg[x]+p1g;b=bb[x]+p1b
            if r<0:r=0
            elif r>255:r=255
            if g<0:g=0
            elif g>255:g=255
            if b<0:b=0
            elif b>255:b=255
            k=lut[(r<<16)|(g<<8)|b];out[off+x]=k
            pr,pg,pb=pal[k];er=r-pr;eg=g-pg;eb=b-pb
            er_l[x]=er;eg_l[x]=eg;eb_l[x]=eb
            p1r=p2r+(er>>3);p2r=er>>4
            p1g=p2g+(eg>>3);p2g=eg>>4
            p1b=p2b+(eb>>3);p2b=eb>>4
        E[:,0]=er_l;E[:,1]=eg_l;E[:,2]=eb_l
        nxt1=nxt2;nxt2=np.zeros((w,3),dtype=np.int64)
        for row,taps in ((nxt1,taps1),(nxt2,taps2)):
            for dx,wt in taps:
                c=(E*wt)>>6
                if dx>0:row[dx:]+=c[:-dx]
                elif dx<0:row[:dx]+=c[-dx:]
                else:row+=c
    result=Image.frombytes('P',image.size,bytes(out));result.putpalette([v for c in PALETTE for v in c]+[0]*750)
    return result if indexed else result.convert('RGB')

def pack(pixels):
    """Two ink codes per byte (mapping 0,1,2,3,5,6), vectorised."""
    mapping=np.array([0,1,2,3,5,6]+[0]*250,dtype=np.uint8)
    p=mapping[np.frombuffer(pixels,dtype=np.uint8)]
    return ((p[0::2]<<4)|p[1::2]).tobytes()

FRAME2_SIZES=('13.3','7.1','31.5')
PANEL_LAYOUTS=('split','linear')
# 'standard': Floyd-Steinberg against ideal ink colours (original behaviour).
# 'rich': the recovered app pipeline used for the 31.5-inch original — HSV
# saturation boost and black offset (vendor_adjust), then Stucki dithering
# against the measured ink colours. Opt-in per frame.
COLOUR_MODES=('standard','rich')

def panel_bytes(content,layout='split',colour='standard',size='13.3'):
    if colour not in COLOUR_MODES:raise ValueError('Unknown colour mode')
    with Image.open(io.BytesIO(content)) as source:
        image=ImageOps.fit(ImageOps.exif_transpose(source).convert('RGB'),(2560,1440) if size=='31.5' else (1600,1200))
        image=image.rotate(180 if size=='31.5' else 270,expand=True)
    if colour=='rich':
        pixels=stucki(vendor_adjust(image),indexed=True).tobytes()
    else:
        palette=Image.new('P',(1,1))
        colours=[(0,0,0),(255,255,255),(255,255,0),(255,0,0),(0,0,255),(0,255,0)]
        palette.putpalette([v for colour in colours for v in colour]+[0]*750)
        pixels=image.quantize(palette=palette,dither=Image.Dither.FLOYDSTEINBERG).tobytes()
    packed=pack(pixels)
    if layout=='linear':return packed
    if layout!='split':raise ValueError('Unknown panel layout')
    if size=='31.5':return original_large_scanlines(packed)
    # Each half of the panel is stored as its own sequence of scanlines.
    return b''.join(packed[row*600+offset:row*600+offset+300]
                    for offset in (0,300) for row in range(1600))

def panel_preview(data,layout='split',orientation=None):
    """Render a Frame 2 display buffer exactly as the panel shows it.

    Exact inverse of panel_bytes: undo the half-panel split, unpack the two
    ink codes per byte, map them to the measured ink colours and undo the
    panel rotation. With orientation ({'orientation','flipped'}) the result
    is also turned upright as composed for the wall. Returns a 6-colour
    palette image (1600x1200 landscape, 1200x1600 portrait; 2560x1440 for the
    31.5-inch, recognised by its buffer length).
    """
    large=len(data)==1843200
    if not large and len(data)!=960000:raise ValueError('Invalid Frame 2 display buffer')
    if layout=='split' and large:packed=large_packed_rows(data)
    elif layout=='split':
        packed=b''.join(data[half*480000+row*300:half*480000+row*300+300]
                        for row in range(1600) for half in (0,1))
    elif layout=='linear':packed=bytes(data)
    else:raise ValueError('Unknown panel layout')
    codes={0:0,1:1,2:2,3:3,5:4,6:5}
    high=bytes(codes.get(b>>4,1) for b in range(256));low=bytes(codes.get(b&15,1) for b in range(256))
    pixels=bytearray(len(data)*2)
    pixels[0::2]=packed.translate(high);pixels[1::2]=packed.translate(low)
    image=Image.frombytes('P',(2560,1440) if large else (1200,1600),bytes(pixels))
    image.putpalette([v for colour in PALETTE for v in colour])
    image=image.transpose(Image.Transpose.ROTATE_180 if large else Image.Transpose.ROTATE_90)
    if orientation:
        if orientation.get('orientation')=='portrait':image=image.transpose(Image.Transpose.ROTATE_270)
        if orientation.get('flipped'):image=image.transpose(Image.Transpose.ROTATE_180)
    return image

LARGE_STRIPS=((0,200),(200,400),(400,600),(600,640),(640,840),(840,1040),(1040,1240),(1240,1280))

def original_large_scanlines(packed):
    """31.5-inch app changeBinData31: pair rows, then eight controller strips."""
    if len(packed)!=1843200:raise ValueError('Invalid 31.5-inch display buffer')
    result=bytearray()
    for start,end in LARGE_STRIPS:
        for row in range(0,1440,2):
            for column in range(start,end):
                a=packed[column+1280*row];b=packed[column+1280*(row+1)]
                result.extend(((a&240)|((b&240)>>4),((a&15)<<4)|(b&15)))
    return bytes(result)

def large_packed_rows(data):
    """Exact inverse of original_large_scanlines."""
    data=np.frombuffer(data,dtype=np.uint8);rows=np.empty((1440,1280),dtype=np.uint8);offset=0
    for start,end in LARGE_STRIPS:
        size=720*(end-start)*2
        strip=data[offset:offset+size].reshape(720,end-start,2);offset+=size
        first,second=strip[...,0],strip[...,1]
        rows[0::2,start:end]=(first&240)|(second>>4);rows[1::2,start:end]=((first&15)<<4)|(second&15)
    return rows.tobytes()

def cloud_assets(content,model,size=None,layout='split',colour='standard'):
    """App-compatible cloud assets using an explicit panel profile.

    Original 13.3 and 31.5 scanline layouts come from the app's
    changeBinData13 and changeBinData31 routines respectively.
    """
    size=size or ('7.3' if model=='frame1' else '13.3')
    dimensions={'7.1':(1600,1200),'7.3':(800,480),'13.3':(1600,1200),'31.5':(2560,1440)}
    if size not in dimensions or (model=='frame2' and size not in FRAME2_SIZES) or (model=='frame1' and size=='7.1'):raise ValueError('Unsupported frame panel profile')
    with Image.open(io.BytesIO(content)) as source:
        image=ImageOps.fit(ImageOps.exif_transpose(source).convert('RGB'),dimensions[size])
        out=io.BytesIO();image.save(out,'JPEG',quality=92);main=out.getvalue()
        thumb=image.copy();thumb.thumbnail((240,240));out=io.BytesIO();thumb.save(out,'JPEG',quality=80)
        thumbnail=out.getvalue()
    if model=='frame2':native=panel_bytes(main,layout if size!='13.3' else 'split',colour,size)
    elif size=='13.3':native=panel_bytes(main)
    else:
        if size=='7.3':image=image.rotate(270,expand=True)
        palette=Image.new('P',(1,1));colours=[(0,0,0),(255,255,255),(255,255,0),(255,0,0),(0,0,255),(0,255,0)]
        palette.putpalette([v for colour in colours for v in colour]+[0]*750)
        pixels=(stucki(vendor_adjust(image), indexed=True).tobytes() if size=='31.5' else image.quantize(palette=palette,dither=Image.Dither.FLOYDSTEINBERG).tobytes())
        native=pack(pixels)
        if size=='31.5':native=original_large_scanlines(native)
    return (main,thumbnail,native)
