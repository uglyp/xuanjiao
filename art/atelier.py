"""分别渲染生日蛋糕和数字蜡烛，供网页按年龄组合。"""
import math
import os
from pathlib import Path
import sys
from math import radians, sin, cos, pi, tau
from shapely import LineString, Polygon, Point
from shapely.affinity import rotate, scale
import bpy

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT.parent / 'tools/art'))
os.environ.setdefault('OUTPUT', str(PROJECT / 'dist/midnight'))
from studio import (area, ball, color, cord, group, heart, lamp, lathe, material,
                    render, ring, rng, scene, star, studio, surface, directory)
from cake import cookie, copy_tree, dollop

rose = material('fb5889', .39, sss=.08, bump=.06)
blush = material('ffbad4', .35, sss=.11, bump=.05)
ruby = material('be1a56', .29, sss=.09)
light = material('ffeae6', .31, gloss=.25, sss=.08)
gold = material('ffb04a', .213, .79, .34, shine=.10)
pale = material('ffd89c', .225, .72, .4, shine=.13)
sugar = material('ffe5cd', .27, .26, .5, shine=.15)
berry = material('e31359', .18, .44, .72, shine=.13)
drip = material('ffe1d7', .28, sss=.13, gloss=.4)
silk = material('ff6496', .33, .18, .4, sss=.08)
velvet = material('b32c63', .34, .16, .26, sss=.1)
wick = material('612d42', .74)
spark = material('ff9220', shine=5)
wax = material('ffbc65', .21, .48, .25, shine=.56)
warm = material('ffc25e', .23, .38, .3, shine=.43)

def dust(mat, size, stops, strength):
    """让糖霜和蜡烛的金粉在不同角度下反光。"""
    tree = mat.node_tree
    shader = tree.nodes.get('Principled BSDF')
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = size
    noise.inputs['Detail'].default_value = 2.5
    ramp = tree.nodes.new('ShaderNodeValToRGB')
    colors = ramp.color_ramp.elements
    colors.remove(colors[-1])
    for k, (pos, shade) in enumerate(stops):
        node = colors.new(pos) if k else colors[0]
        node.position, node.color = pos, color(shade)
    tex = tree.nodes.new('ShaderNodeTexCoord')
    tree.links.new(tex.outputs['Object'], noise.inputs['Vector'])
    tree.links.new(noise.outputs['Fac'], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], shader.inputs['Base Color'])
    if strength:
        tree.links.new(ramp.outputs[0], shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = strength

dust(warm, 54, [(.29,'ff7e13'),(.45,'ef8225'),(.57,'ffc34f'),(.67,'fff8b9')], .8)
dust(silk, 34, [(.24,'fe79a4'),(.59,'ee437f'),(.71,'ffbbab'),(.74,'fff9b6')], .035)
dust(velvet, 43, [(.32,'d73061'),(.56,'bd1d59'),(.64,'e04c70'),(.714,'ffda86')], .045)

def pos(t, r, z):
    return (r*sin(t), -r*cos(t), z)

def flower(petal, edge):
    """从花心向外逐片卷出玫瑰。用分层曲面控制每圈花瓣的卷边和开合度。"""
    bud = group('玫瑰')
    ball(bud,(0,0,.16),(.19,.19,.23),petal)
    for i in range(22):
        t = i*2.401
        u = i/21
        arc = 2.07 - u**.61*1.34
        radius = .095 + .48*u**1.36
        h = .605 - .205*u**2
        rows = []
        for k in range(13):
            v = k/12
            row = []
            for j in range(29):
                a = j/14-1
                th = t + a*arc + .34*(1-v)
                lip = v**4*(1-a*a)
                r = radius*(.38+.54*v**.6) + .076*a + .094*lip - .09*a*a*u
                z = h*(v**.72 - .19*v*a*a) - .07*lip*u + .012*sin(4*th)*v*v
                row.append((r*cos(th),r*sin(th),z))
            rows.append(row)
        obj = surface('花瓣', rows, petal if i<14 else edge, bud, closed=False, caps=False)
        obj.modifiers.new('花瓣边缘','SOLIDIFY').thickness=.007
    return bud

def garland(tier, r, h, count, count2):
    # 在每个弧段上垂下金链和珍珠，再给交点嵌上红宝石。
    for k in range(count):
        a = (k-.5)*tau/count
        def chain(s, d, drop):
            return pos(a+s*tau/count, r+d, h-.318-drop*4*s*(1-s))
        for drop in (.27,.375):
            cord(tier,[chain(i/22,.025,drop) for i in range(23)], .015, gold, False)
        for j in range(1,count2):
            ball(tier, chain(j/count2,.041,.34), .032+.014*sin(j*pi/count2),sugar,n=12)
        ball(tier,pos(a,r+.036,h-.32),.091,pale,n=18)
        ball(tier,pos(a,r+.083,h-.32),.063,berry,n=18)
        for j in range(3):
            ball(tier,pos(a,r+.022,h-.455-.072*j),.029,sugar,n=12)
        star(tier,pos(a,r+.046,h-.736),.257,pale,(0,0,math.degrees(a)),.49)
        b = a+pi/count
        ball(tier,pos(b,r+.028,h-.781),.044,pale,n=16)

def icing(tier, r, h, count):
    drips = []
    for j in range(count):
        drips.append(rng.uniform(.045,.273) if j%2 else rng.uniform(.015,.087))
    def level(t):
        u = t*count/tau
        return h-.125-drips[round(u)%count]*(.5+.5*cos(u*tau))**1.9
    rings=[]
    for radius,progress,offset in [(-.02,0,.02),(.013,0,0),(.041,0,.006),(.058,0,.035),
                                   (.06,.56,0),(.054,1,-.047),(.04,1,-.008),(.007,1,.022),
                                   (-.035,1,.036),(-.152,1,.039),(-r+.01,1,.04)]:
        rings.append([pos(t,r+radius,level(t)*(1-progress)+h*progress+offset)
                      for t in (i*tau/768 for i in range(768))])
    surface('白巧克力淋面', rings, drip, tier)

def tier(z, r, h, count, mat):
    cake = group('星光慕斯',(0,0,z))
    lathe('覆盆子慕斯',[(.01,0),(r-.06,0),(r,.051),(r,h-.06),(r-.05,h),(.01,h)],mat,cake,n=192)
    icing(cake,r,h,count*4)
    garland(cake,r,h,count,12 if count==9 else 11)
    for j in range(2):
        ring(cake,(0,0,.146+.055*j),r,.018,pale)
    # 底部裱花带之间嵌珍珠。
    n = round(25*r)
    for j in range(n):
        t = j*tau/n
        ball(cake,pos(t,r+.024,.093),(.132,.123,.111),light,rot=(0,-24,math.degrees(t)),n=22)
        ball(cake,pos(t+pi/n,r+.11,.072),.048,gold,n=14)
    for j in range(230):
        t = rng.random()*tau
        ball(cake,pos(t,r+.004,rng.uniform(.23,h-.21)),rng.uniform(.008,.026),rng.choice([gold,light,pale]),n=8)
    for j in range(int(r*16)):
        t=j*tau/int(r*16)
        dollop(cake,pos(t,r-.115,h+.021),rng.uniform(.56,.76),blush if j%2 else light,rng.uniform(-142,142))
        ball(cake,pos(t+.096,r+.017,h+.093),.066,pale,n=18)
    return cake

def ornament(tier,r,h):
    # 红宝石心形吊坠
    for d, size, mat in [(.047,.585,gold),(.095,.505,light),(.119,.45,berry)]:
        heart(tier,(0,-r-d,h-.657),size,mat,depth=.47)
    ball(tier,(0,-r-.103,h-.999),(.034,.035,.062),sugar,n=18)

def roses(x,y,z,size,spin):
    for j, (m, delta, h, ratio, pitch, yaw) in enumerate([
        (0,0,.05,.96,52,0),(1,.366,-.075,.66,61,39),
        (2,-.379,-.076,.722,31,-42),(1,-.153,.267,.646,35,-51)]):
        obj = copy_tree(types[m],None)
        obj.location = (x+delta*size*spin,y+(.14 if j else 0),z+h*size)
        obj.scale = (ratio*size,)*3
        obj.rotation_euler=(radians(pitch+9),radians(spin*yaw*.75),radians(spin*rng.uniform(-21,8)))
    for j in range(9):
        t = rng.uniform(-1.9,2.17)
        b = group('花束',(x+.493*size*sin(t),y+.184,z+.415*size*cos(t)))
        ball(b,(0,0,0),(.091,.062,.27*size),pale if j%2 else gold,(0,math.degrees(t),0),n=18)
        ball(b,(-.083,-.133,0),.065*size,sugar,n=16)

def candles():
    """将 0 到 9 排成一行，每格的灯芯和插签高度相同。"""
    studio(11,1.76,1.58,10,light=None)
    area('主光',(-2,-5,4),(0,0,.7),'ffeacb',640,12,4)
    area('轮廓光',(0,2,4),(0,0,.7),'ffb063',940,13,3)
    area('反光',(1,-3,-1),(0,0,.7),'ff96ba',355,12,3)
    def arc(x,z,w,h,start,end):
        angles = (radians(start+(end-start)*i/72) for i in range(73))
        return [(x+w*cos(a),z+h*sin(a)) for a in angles]
    def stroke(points,radius=.144):
        return LineString(points).buffer(radius,quad_segs=24).buffer(.03).buffer(-.03)
    def oval(z,w,h):
        return scale(Point(0,z).buffer(1,quad_segs=36),w,h)
    zero = oval(.67,.47,.72) - oval(.67,.175,.44)
    one = Polygon([(-.39,1.032),(-.016,1.346),(.161,1.346),(.161,.18),(.388,.17),(.388,0),
                   (-.334,0),(-.334,.17),(-.087,.18),(-.087,1.005),(-.293,.867)]).buffer(.045)
    two = stroke(arc(0,.966,.31,.28,161,-44)+[(-.31,.094),(.31,.094)])
    three = stroke(arc(-.04,.98,.308,.266,144,-90)+arc(-.04,.404,.345,.31,90,-145))
    four = stroke([(.15,.071),(.15,1.269),(-.368,.395),(.358,.395)],.121)
    five = stroke([(.26,1.246),(-.255,1.246),(-.298,.649)]+arc(-.014,.418,.327,.324,139,-145))
    six = stroke(arc(.055,.56,.372,.686,61,181)+arc(0,.426,.319,.332,180,540))
    seven = stroke([(-.318,1.246),(.318,1.246),(-.13,.094)])
    eight = oval(.372,.49,.426).union(oval(.983,.438,.409)).buffer(.061).buffer(-.061)
    eight = eight - oval(.956,.159,.178) - oval(.372,.184,.191)
    nine = rotate(six,180,origin=(0,.67))
    for i,shape in enumerate((zero,one,two,three,four,five,six,seven,eight,nine)):
        obj = group('数字蜡烛'+str(i),((i-4.5)*1.1,0,0))
        dx = {4:.15,7:-.13}.get(i,0)
        lathe('插签',[(.036,-.135),(.033,.04)],gold,obj,loc=(dx,0,0))
        cookie(obj,(0,0,0),shape,.233,gold,.013)
        cookie(obj,(0,-.078,0),shape.buffer(-.023),.111,wax,.01)
        front = shape.buffer(-.055).buffer(.022).buffer(-.022)
        cookie(obj,(0,-.122,0),front,.052,warm,.005)
        for j in range(156):
            sx,sz = rng.uniform(-.47,.47),rng.uniform(.01,1.36)
            if front.contains(Point(sx,sz)):
                ball(obj,(sx,-.151,sz),rng.uniform(.004,.018),rng.choice([pale,sugar,spark]),n=10)
        cord(obj,[(.08 if i==4 else 0,0,1.24),(0,0,1.445),(.013,0,1.508)],.019,wick)
        ball(obj,(.013,0,1.504),.018,spark,n=14)
        lamp((0,-.075,1.566),23,'ff9f28',.27,obj)

def cake():
    studio(6,6,5.38,10,light=None)
    sky = scene.world.node_tree.nodes.get('Background').inputs
    sky['Color'].default_value=color('e2beff')
    sky['Strength'].default_value=.199
    area('发丝光',(-4,2,5),(0,0,1.65),'ffbbcf',570,3,2)
    area('霞光',(3,2,4.5),(0,0,1.8),'ffb063',700,4,2)
    area('主光',(-3.6,-4.8,6.4),(0,0,1.3),'ffeacb',350,4)
    area('反光',(4,-4,3),(0,0,1.9),'ff96ba',218,4)
    area('月色',(0,3,7),(0,0,.1),'eedbff',290,4)
    area('水面',(0,-2,-2),(0,0,.5),'ff748b',135,3)
    lamp((0,-3.1,.86),10,'ffc572',.16)
    lathe('金托',[(.01,-.014),(2.25,-.014),(2.498,.036),(2.655,.092),(2.685,.158),(2.642,.202),(2.255,.18),(.01,.162)],gold,n=216)
    ring(None,(0,0,.17),2.668,.021,pale)
    ring(None,(0,0,.069),2.562,.018,pale)
    for j in range(132):
        ball(None,pos(j*tau/132,2.619,.118),.05,sugar,n=12)
    tier(.176,2.255,1.298,9,velvet)
    upper = tier(1.49,1.505,1.217,7,silk)
    ornament(upper,1.505,1.217)
    types=[flower(rose,blush), flower(blush,light), flower(ruby,rose)]
    for original in types:
        original.location=(0,0,-20)
    for side in (-1,1):
        roses(side*1.28,-.408,2.86,.788 if side<0 else .672,side)
        roses(side*1.678,-1.124,1.532,.921 if side>0 else .84,side)
        roses(side*2.195,-.966,.444,.618,side)
        for dx,z,s,angle in [(1.192,3.61,.405,28),(1.632,3.366,.322,-17),(1.868,2.178,.342,14)]:
            cord(None,[(side*(dx-.14),.106,z-.625),(side*dx,.08,z)],.011,gold)
            star(None,(side*dx,.062,z),s,pale,(6,side*angle,0),.27)
    lamp((0,-.04,4.55),46,'ff9f28',.56)

if __name__ == '__main__':
    from PIL import Image
    if '--digits' in sys.argv:
        candles()
        name = 'digits'
    else:
        cake()
        name = 'gateau'
    render(name)
    final = Image.open(directory/(name+'.png'))
    final.save(PROJECT/'assets'/(name+'.webp'),quality=96,method=6)
