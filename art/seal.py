"""制作有不规则蜡边的心形火漆印。"""
from atelier import ROOT
from studio import (material, studio, render, surface, group, angles, cos, sin, heart, ring,
                    ball, directory, area)
from PIL import Image

if __name__ == '__main__':
    studio(3.0,3.0,1.5,3,light=None)
    area('主光',(-3,-4,4),(0,0,0),'ffe2d1',590,3)
    area('侧光',(4,-1,2),(0,0,0),'ffbb9a',250,3)
    wax=material('b51335',.316,.232,.29,bump=.154)
    ink=material('f8c27e',.249,.78,shine=.142)
    seal=group('印面',rot=(90,0,10))
    path=[(.01,0),(.97,0),(1.23,.012),(1.252,.035),(1.261,.067),(1.242,.14),
          (1.184,.215),(1.11,.228),(1.07,.201),(1.05,.185),(.979,.101),(.965,.08),(.008,.084)]
    rings=[]
    for radius,z in path:
        rows=[]
        for a in angles(240):
            n=max(0,radius-.98)
            r=radius+n*(.25*sin(3*a)+.074*cos(9*a)+.126*sin(6*a)+.029*cos(18*a))
            rows.append((r*cos(a),r*sin(a),z+n*(.156*sin(4*a)+.05*cos(7*a))))
        rings.append(rows)
    surface('垂落的火漆',rings,wax,seal)
    ring(seal,(0,0,.097),.858,.027,ink)
    ring(seal,(0,0,.11),.91,.033,wax)
    heart(seal,(0,0,.079),1.27,ink,(-90,0,0),.174)
    heart(seal,(0,0,.139),1.127,wax,(-90,0,0),.22)
    for a in angles(34):
        ball(seal,(.769*cos(a),.769*sin(a),.084),.03,wax,n=14)
    render('seal')
    Image.open(directory/'seal.png').save(ROOT/'starry-18/assets/seal.webp',quality=95,method=6)
