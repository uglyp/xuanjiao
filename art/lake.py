"""生成湖心生日舞台。雾中的远山、两岸小镇和水中的灯火用同一幅夜景计算。"""
import random
from pathlib import Path
from math import sin, pi, cos
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

ASSETS=Path(__file__).resolve().parent.parent / 'assets'

def view(w,h,seed,name):
    rng = np.random.default_rng(seed)
    rand = random.Random(seed+18)
    u = rand.uniform
    y=np.linspace(0,1,h,dtype='f')[:,None]
    x=np.linspace(-1,1,w,dtype='f')[None,:]
    horizon=.706
    dx = abs(x)
    def field(sx,sy):
        samples = rng.standard_normal((max(2,round(h/sy)),max(2,round(w/sx)))).astype('f')
        return np.asarray(Image.fromarray(samples).resize((w,h),Image.Resampling.BICUBIC))
    def rgb(*nums):
        return np.array(nums,dtype='f')
    def apply(a, tone, layer=False):
        nonlocal img
        if layer:
            img=img*(1-a[...,None])+a[...,None]*tone
        else:
            img+=a[...,None]*tone
    def fog(rx,ry,center=0,line=.51):
        return np.exp(-((x-center)/rx)**2-((y-line)/ry)**2)
    def channel(center,band):
        return np.exp(-((y-center)/band)**2)
    noise=sum(.57**i*field(h*.29*.51**i,h*.13*.51**i) for i in range(8))
    clouds=sum(.62**i*field(h*.26*.473**i,h*.067*.461**i) for i in range(7))
    # 银河斜穿天幕，两侧天光从云间透出。
    img=np.zeros((h,w,3),dtype='f')+rgb(12,8,36)
    apply(channel(.502,.36),rgb(24,18,58))
    apply(channel(.584,.228),rgb(56,27,50))
    apply(channel(.636,.142),rgb(65,31,19))
    apply(channel(.666,.082),rgb(77,64,21))
    band=channel(.39+.19*x+.058*noise,.148)
    apply((noise*.38+.8)*band,rgb(20,9,22))
    apply(fog(.412,.29,.67,.436),rgb(21,3,5))
    apply(fog(.44,.22,-.71,.424),rgb(10,6,20))
    apply((.4*clouds+.42*noise)*channel(.48,.216),rgb(18,11,17))
    dust = field(1,1)
    apply(band*np.maximum(0,dust-1.66)**3,rgb(18,15,23))
    apply((np.maximum(0,.18*noise+.49*clouds+.25)**1.6)*channel(.596,.11),rgb(37,21,13))
    # 山脊折线与山腰雾层。
    def ridge(scale):
        return sum(np.asarray(Image.fromarray(rng.normal(size=(1,max(2,round(w/(h*scale*.52**i))))).astype('f')).resize((w,1),Image.Resampling.BICUBIC))[0]*.543**i for i in range(9))
    base=ridge(.24)*.015
    for i in range(5):
        p = .62+.019*i-dx**1.58*(.141-.014*i)+ridge(.19)*(.023-i*.0012)+base
        p = np.minimum(p,.692)
        a = .69 if i==0 else .86
        ink = [rgb(104,57,117),rgb(86,50,107),rgb(53,37,86),rgb(32,22,62),rgb(19,12,40)][i]
        lit = np.clip(.73-.21*np.gradient(p[0])*h,0,1)
        slope = np.exp(-np.maximum(0,y-p)*27)
        body = ink+(slope*lit*(.27+.22*noise))[...,None]*rgb(48,27,31)
        apply(np.clip((y-p)*h*.7,0,1)*a,body,True)
        apply(channel(.589+.026*i-dx**1.46*.058,.04+.01*i)*(1-.13*i+noise*.081),rgb(74,32,27))
    # 远岸房顶与山间树木采用不规则轮廓，避免出现重复的机械线条。
    shore=horizon-.024*dx**3+.0031*ridge(.31)
    p=shore-.098*dx**3.1 + .009*ridge(.064) - .016
    p=np.minimum(p,shore-.003)
    p-=np.maximum(0,ridge(.005))*(.001+.007*dx**5)
    apply(np.clip((y-p)*h*1.5,0,1),rgb(24,14,48),True)
    apply(channel(.695,.041)*(.58+.09*noise),rgb(51,27,28))
    city=Image.fromarray(np.clip(img,0,255).astype('uint8'))
    graph=ImageDraw.Draw(city)
    emission=Image.new('RGB',(w,h))
    lights=ImageDraw.Draw(emission)
    colors=[(255,145,54),(255,196,111),(255,121,74),(255,229,153),(255,186,76),(243,121,125)]
    # 灯光一层层向岸上散开，越远的灯越小。
    def lit_dot(x0,y0,radius,tone):
        if radius<.81:
            lights.point((x0,y0),tone)
        else:
            lights.ellipse((x0-radius,y0-radius,x0+radius,y0+radius),tone)
    for i in range(round(w*.16)):
        mx = u(0,w)
        edge = dx[0,int(mx)]
        if rand.random() > .12+edge*.94:
            continue
        my = u(max(p[0,int(mx)]-.012,.591),shore[0,int(mx)])
        if my > shore[0,int(mx)]-.002:
            continue
        count = rand.randrange(3,18)
        step = h*u(.0008,.0027)
        for j in range(count):
            xx = int(mx+u(-1,1)*step*8)
            yy = (my+u(-.0055,.0045))*h
            if 0<=xx<w and yy<h*shore[0,xx]:
                lit_dot(xx,yy,step*u(.097,.56),rand.choice(colors))
    for j in range(round(w*.086)):
        xx = rand.randrange(w)
        extent = .004+dx[0,xx]**2*.011
        hh = extent*h*u(.58,1.54)
        ww = hh*u(.33,.79)
        yy = h*shore[0,xx]
        graph.rectangle((xx-ww,yy-hh*.66,xx+ww,yy),(28,15,47))
        graph.polygon(((xx-ww*1.34,yy-hh*.59),(xx,yy-hh),(xx+ww*1.34,yy-hh*.59)),(26,13,40))
        if rand.random()>.38:
            for k in (-1,1):
                lit_dot(xx+ww*k*.53,yy-hh*u(.19,.46),hh*.096,rand.choice(colors))
    img=np.array(city,dtype='f')
    lamps=np.array(emission,dtype='f')
    for radius,luminance in ((.00043,1.65),(.00133,1.8),(.0039,2.8),(.013,3.4),(.032,4.6)):
        glow=gaussian_filter(lamps,sigma=(h*radius,h*radius,0))
        img+=glow*rgb(1,.83,.7)*luminance
    # 倒影按深度采样岸上像素，叠多种尺度的切向波纹。
    dy=y-shore
    current=np.maximum(0,dy)
    ripples=field(h*.036,1.8)*.51+field(h*.009,1.1)*.29+field(h*.131,4)*.18
    delta=(ripples*(.003+current*.225))
    ind=np.clip(((shore-dy+delta)*h).astype('i'),0,h-1)
    col=np.clip(np.round((x+1)*.5*w+field(h*.04,1.68)*h*(.003+current*.049)).astype('i'),0,w-1)
    reflection=img[ind,col]
    water=reflection*(np.exp(-current*6.4)*.72)[...,None]
    water+=rgb(12,9,35)+(np.exp(-current*8)*(1+ripples*.27))[...,None]*rgb(18,10,22)
    water+=(np.exp(-(x/.47)**2-current*11)*np.maximum(.0,1+ripples*.74))[...,None]*rgb(80,34,32)
    water+=(np.exp(-(x/.215)**2-current*13)*np.maximum(.0,1+1.33*ripples))[...,None]*rgb(72,28,20)
    refl=lamps[(h*(shore-.024*abs(field(18,2)))).astype('i'),col]
    water+=gaussian_filter(refl,(.35,2,0))*np.exp(-current*12)[...,None]*rgb(3.1,2.8,2.3)
    apply(np.clip(dy*h,0,1),water,True)
    # 让远处的湖心透亮，画框边缘保留星空深色。
    img*= (1-.27*dx**3-.23*(2*y-1)**4)[...,None]
    img+=rgb(3,1.5,6)
    img+=rng.normal(0,1.23,(h,w,1)).astype('f')
    Image.fromarray(np.clip(img,0,255).astype('uint8')).save(ASSETS/name,quality=93,method=5)

if __name__ == '__main__':
    view(2520,1440,8717,'lake.webp')
    view(1250,2200,1807,'lake-tall.webp')
