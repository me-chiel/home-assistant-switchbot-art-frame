"""The fast rich-colour pipeline must stay bit-identical to the original
pure-Python vendor_adjust and Stucki code it replaced."""
import colorsys,unittest
import numpy as np
from PIL import Image
from test_controller import native

PALETTE=native['PALETTE']

def reference_vendor_adjust(image):
    data=bytearray()
    raw=image.tobytes()
    for r,g,b in zip(raw[0::3],raw[1::3],raw[2::3]):
        h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
        rgb=colorsys.hsv_to_rgb(h,min(1,s*1.05),v)
        data.extend(int(min(255,max(0,c*255-20.4)*1.1025)) for c in rgb)
    return Image.frombytes('RGB',image.size,bytes(data))

def reference_stucki(image):
    w,h=image.size;src=image.tobytes();out=bytearray(w*h)
    rows=[[0]*(3*w) for _ in range(3)]
    offsets=((1,0,8),(2,0,4),(-2,1,2),(-1,1,4),(0,1,8),(1,1,4),(2,1,2),(-2,2,1),(-1,2,2),(0,2,4),(1,2,2),(2,2,1))
    for y in range(h):
        for x in range(w):
            i=x*3;p=(y*w+x)*3
            r=max(0,min(255,src[p]+rows[0][i]));g=max(0,min(255,src[p+1]+rows[0][i+1]));b=max(0,min(255,src[p+2]+rows[0][i+2]))
            best=0;distance=10**9
            for k,(pr,pg,pb) in enumerate(PALETTE):
                d=(r-pr)**2+(g-pg)**2+(b-pb)**2
                if d<distance:best=k;distance=d
            out[y*w+x]=best;pr,pg,pb=PALETTE[best];er=r-pr;eg=g-pg;eb=b-pb
            for dx,dy,weight in offsets:
                xx=x+dx
                if 0<=xx<w and y+dy<h:
                    j=xx*3;row=rows[dy];row[j]+=(er*weight)>>6;row[j+1]+=(eg*weight)>>6;row[j+2]+=(eb*weight)>>6
        rows=rows[1:]+[[0]*(3*w)]
    return bytes(out)

class RichColourTests(unittest.TestCase):
    def test_fast_pipeline_matches_original(self):
        rng=np.random.default_rng(3);H,W=48,36
        cases={'noise':rng.integers(0,256,(H,W,3)),
               'grey':np.repeat(np.linspace(0,255,W)[None,:,None],H,0).repeat(3,2),
               'inks':np.array(PALETTE)[rng.integers(0,6,(H,W))],
               'extremes':rng.choice([0,1,254,255],(H,W,3))}
        for name,array in cases.items():
            with self.subTest(name):
                image=Image.fromarray(array.astype('uint8'),'RGB')
                adjusted=reference_vendor_adjust(image)
                self.assertEqual(native['vendor_adjust'](image).tobytes(),adjusted.tobytes())
                self.assertEqual(native['stucki'](adjusted,indexed=True).tobytes(),reference_stucki(adjusted))

    def test_pack_matches_original(self):
        pixels=bytes(np.random.default_rng(4).integers(0,6,2000,dtype=np.uint8))
        mapping=[0,1,2,3,5,6]+[0]*250
        expected=bytes((mapping[pixels[i]]<<4)|mapping[pixels[i+1]] for i in range(0,len(pixels),2))
        self.assertEqual(native['pack'](pixels),expected)
