// 数字图从 0 到 9 横向等分。蜡烛底部对齐蛋糕，火苗、点击和星光共用灯芯坐标。
function candleLayout(age) {
  const digits=String(age);
  const width=min(.17,.354/digits.length);
  const height=min(.293,width*1.93);
  const top=.431-height;
  const wicks=Array.from(digits,(digit,index)=>({
    digit: Number(digit),
    x: (index-(digits.length-1)/2)*width*.96,
    y: top+height*.056
  }));
  return {width,height,top,wicks};
}

function flameTexture() {
  return surface(120, 200, c => {
    c.beginPath();
    c.moveTo(66, 5);
    c.bezierCurveTo(33, 72, 6, 109, 22, 160);
    c.bezierCurveTo(36, 206, 89, 199, 97, 156);
    c.bezierCurveTo(108, 101, 64, 57, 66, 5);
    const halo = c.createRadialGradient(58,147,4,62,117,96);
    halo.addColorStop(0, '#fffeef');
    halo.addColorStop(.31, '#fff0a2');
    halo.addColorStop(.62, '#ffad2b');
    halo.addColorStop(1, '#ff5a13');
    c.fillStyle=halo;
    c.fill();
  });
}

function layout(w,h,ratio,{top=0,bottom=0,edge=0}={}) {
  const portrait = w/h < .9;
  const small = min(1.62, max(.67, min(w/515,h/770)));
  const compact = h<=515;
  const ideal = min(w*.132,h*.122);
  // 横屏时优先把标题放在两组控件之间，空间不足再换行。
  const available = (w-2*(edge+10))/7;
  const sameLine = available>=ideal*(compact ? .84 : .90);
  const heading = sameLine ? min(ideal,available) : ideal;
  const headY = sameLine ? h*(compact ? .024 : .042) : max(portrait ? h*.122 : 0,top+12,compact ? 58 : 76);
  const sub = min(27, max(compact ? 13 : 17, min(h*.028,w*.051)));
  const subY = headY + heading*1.19 + sub*1.19 + (portrait ? .009*h : 0);
  const below = max(bottom+max(18,h*.038),h*.17);
  const room = h-below-subY-sub*.7;
  const size = max(48,min(w*.86,h*.55,room/1.23));
  const depth = min(size*.29,room-size);
  const y = subY+sub*.7+(room-size-depth)*.5;
  return {w,h,ratio,top,bottom,edge,portrait,small,heading,headY,sub,subY,size,y,x:w*.5,depth};
}

// 将题字和装饰预先绘在透明图层，动画中只合成已经排好的字。
function titleLayer(view, heading, message, star) {
  const {w,ratio,sub,subY,x,headY} = view;
  return surface(w*ratio,(subY+sub*1.75)*ratio,c=>{
    c.scale(ratio,ratio);
    c.textAlign='center';
    c.textBaseline='alphabetic';
    const fontSize = view.heading;
    const cy=headY+.795*fontSize;
    c.font=fontSize+'px "Great Vibes", cursive';
    const span=min(c.measureText(heading).width,w*.87);
    const fill=c.createLinearGradient(0,headY,0,headY+fontSize*1.14);
    fill.addColorStop(0,'#ffe0ad');
    fill.addColorStop(.36,'#fff8e7');
    fill.addColorStop(.62,'#ffead2');
    fill.addColorStop(1,'#f98ca1');
    c.fillStyle=fill;
    c.shadowColor='#ff8e71a1';
    c.shadowBlur=fontSize*.171*ratio;
    c.fillText(heading,x,cy,span);
    c.shadowBlur=0;
    c.strokeStyle='#ffebd3';
    c.lineWidth=fontSize*.004;
    c.strokeText(heading,x,cy,span);
    const mid=headY+fontSize*.56;
    for (const side of [-1,1]) {
      const p=x+side*(span*.5+fontSize*.208);
      stamp(c,star,p,mid,fontSize*.194,fontSize*.245);
      stamp(c,star,p+side*fontSize*.114,mid-fontSize*.137,fontSize*.087,fontSize*.109);
      stamp(c,star,p+side*fontSize*.143,mid+fontSize*.082,fontSize*.053,fontSize*.065);
    }
    drawCaption(c,view,message,star,subY,sub);
  });
}

function drawCaption(c,{w,ratio},message,star,y,size) {
  c.save();
  c.translate(w/2,y);
  c.textAlign='center';
  c.textBaseline='middle';
  c.font=size+'px "WenKai", serif';
  if ('letterSpacing' in c) c.letterSpacing=(size*.12)+'px';
  const line=min(c.measureText(message).width,w*.78);
  c.fillStyle='#ffe6cb';
  c.shadowBlur=9*ratio;
  c.shadowColor='#2e0617';
  c.fillText(message,0,0,line);
  c.shadowBlur=0;
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    const begin=line*.5+size*.55;
    const end=min(begin+size*3.3,w*.47);
    const ink=c.createLinearGradient(begin,0,end,0);
    ink.addColorStop(0,'#ffdbabfc');
    ink.addColorStop(1,'#ffbc9500');
    c.strokeStyle=ink;
    c.lineWidth=.88;
    c.beginPath();
    c.moveTo(begin,0);
    c.lineTo(end,0);
    c.stroke();
    stamp(c,star,begin,0,size*.36,size*.36,1);
    c.restore();
  }
  c.restore();
}

const inscriptionEnd = 4;
const xuanStrokes = [
  ['M7 26Q28 25 47 21', 'M6 23Q17 25 42 18Q48 18 49 23Q46 24 16 29Q8 31 6 23Z'],
  ['M28 5Q24 23 12 51L43 47', 'M24 4Q28 2 33 7Q26 24 16 48L40 43Q45 42 46 48L14 55Q6 55 10 48Q28 9 24 4Z'],
  ['M30 35Q32 62 29 94', 'M26 34Q29 32 35 36L33 86Q33 103 25 91Q29 44 26 34Z'],
  ['M5 74Q21 71 46 59', 'M3 72Q17 71 45 58Q53 56 43 63Q26 73 10 79Q7 79 3 72Z'],
  ['M52 20Q73 19 91 15', 'M50 17Q63 19 86 12Q91 12 93 17L57 23Q52 23 50 17Z'],
  ['M48 49Q74 45 97 44', 'M46 46Q55 48 90 40Q96 40 98 46Q70 47 54 52Q49 52 46 46Z'],
  ['M71 18Q72 57 70 96', 'M67 18L74 16Q76 87 71 96Q66 90 67 79Q69 39 67 18Z']
].map(([route,outline])=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',route);
  return {path,length:path.getTotalLength(),line:new Path2D(route),ink:new Path2D(outline)};
});

// 自定义名字沿星光从左到右显现，多字姓名按实测宽度等比缩小。
function revealName(pen,age) {
  const progress=smooth(1.25,3.475,age);
  if (!progress) return;
  const family='px "WenKai", "Kaiti SC", KaiTi, serif';
  pen.font='100'+family;
  const width=pen.measureText(dedication.name).width;
  const scale=min(1,194/max(1,width));
  pen.font=(100*scale)+family;
  pen.textAlign='center';
  const metrics=pen.measureText(dedication.name);
  const baseline=50+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
  const edge=50+(progress-.5)*(metrics.width+12);
  if (progress<1) {
    pen.beginPath();
    pen.rect(-64,-7,edge+64,114);
    pen.clip();
  }
  pen.fillText(dedication.name,50,baseline);
  if (progress<1) return {x:edge,y:50-12*sin(progress*tau)};
}

function traceXuan(pen,age) {
  let tip;
  pen.lineWidth=20;
  xuanStrokes.forEach((stroke,index)=>{
    const start=1.25+index*.32;
    const progress=smooth(start,start+.305,age);
    if (!progress) return;
    if (progress===1) {
      pen.fill(stroke.ink);
      return;
    }
    const distance=progress*stroke.length;
    tip=stroke.path.getPointAtLength(distance);
    pen.save();
    pen.clip(stroke.ink);
    pen.setLineDash([distance,stroke.length+1]);
    pen.stroke(stroke.line);
    pen.restore();
  });
  return tip;
}

function inscription(layer,age) {
  const pen=layer.getContext('2d');
  pen.clearRect(0,0,layer.width,layer.height);
  pen.save();
  // 原笔画以 (50, 50) 为中心，左右留出多字姓名的空间。
  pen.scale(4,4);
  pen.translate(64,7);
  const gold=pen.createLinearGradient(0,0,22,100);
  gold.addColorStop(0,'#ffd186');
  gold.addColorStop(.39,'#fffde8');
  gold.addColorStop(.74,'#ffe4bd');
  gold.addColorStop(1,'#ff91ae');
  pen.fillStyle=pen.strokeStyle=gold;
  const tip=dedication.name==='轩' ? traceXuan(pen,age) : revealName(pen,age);
  pen.restore();
  return tip;
}

class BirthdayStage extends Sky {
  constructor(canvas,image,background,digits) {
    super();
    this.canvas=canvas;
    this.c=canvas.getContext('2d',{alpha:false});
    this.cake=image;
    this.digits=digits;
    this.friends=new BirthdayFriends();
    this.image=background;
    this.fire=flameTexture();
    this.inkLayer=surface(912,456);
    this.signed=false;
    this.inkShade=bloom('#3a0b37');
    this.text=new Map();
    this.trail=[];
  }

  resize(w,h,ratio,bounds) {
    if (w<=0 || h<=0) return;
    this.view=layout(w,h,ratio,bounds);
    this.canvas.width=Math.round(w*ratio);
    this.canvas.height=Math.round(h*ratio);
    this.c.setTransform(ratio,0,0,ratio,0,0);
    this.c.imageSmoothingQuality='high';
    const lake=this.image.complete && this.image.naturalWidth ? this.image : null;
    this.background(lake,this.view);
    this.backgroundSource=lake?.currentSrc || '';
    this.friends.resize(this.view);
    this.prepareCake();
    this.text.clear();
  }

  prepareCake() {
    const {width,height,top,wicks}=candleLayout(dedication.age);
    this.wicks=wicks;
    // 启用缩小后的蛋糕纹理，避免每一帧缩放原始渲染图。
    const size=this.view.size*this.view.ratio;
    this.layer=surface(size,size,c=>{
      c.imageSmoothingQuality='medium';
      if (this.cake.naturalWidth) c.drawImage(this.cake,0,0,size,size);
      const cell=this.digits.naturalWidth/10;
      for (const {digit,x} of wicks) {
        c.drawImage(this.digits,digit*cell,0,cell,this.digits.naturalHeight,
          (.5+x-width/2)*size,top*size,width*size,height*size);
      }
    });
  }

  cakeTop(time,still) {
    return this.view.y+(still ? 0 : sin(time*1.66)*this.view.size*.009);
  }

  crossesFlame(start,end,time,still) {
    const {x,size}=this.view;
    const top=this.cakeTop(time,still);
    // 用整段手势和火苗的最短距离判断，快速划过时不依赖触摸采样率。
    const dx=end.x-start.x, dy=end.y-start.y;
    return this.wicks.some(wick=>{
      const px=x+wick.x*size-start.x;
      const py=top+(wick.y-.04)*size-start.y;
      const t=clamp((px*dx+py*dy)/(dx*dx+dy*dy));
      return Math.hypot(px-t*dx,py-t*dy)<=max(24,size*.095);
    });
  }

  hitsCake(px,py,time,still) {
    const {x,size}=this.view;
    const height=(py-this.cakeTop(time,still))/size;
    if (height<.053 || height>.965) return false;
    if (height<.34) {
      return this.wicks.some(wick=>abs(px-x-wick.x*size)<=max(22,size*.084));
    }
    const halfWidth=min(.44,.29+(height-.34)*.29)*size;
    return abs(px-x)<=halfWidth;
  }

  // 星光在蛋糕托盘下方旋转。倒影按高度分段漂移，随着湖面波纹明灭。
  water(c,x,base,size,t,glow) {
    const h=size*.169;
    c.globalCompositeOperation='lighter';
    stamp(c,this.rose,x,base,size*1.53,size*.288,.53);
    stamp(c,this.warm,x,base+size*.009,size*1.29,size*.186,.83);
    c.globalCompositeOperation='source-over';
    if (glow>0) {
      const u=this.layer.width;
      for (let j=0;j<30;j++) {
        const a=j/30;
        const delta = (sin(t*2.1+j*73.31)+.5*sin(t*5.51+j*413))*.014*a;
        c.globalAlpha=(1-a)*.235*glow;
        c.drawImage(this.layer,0,(.963-a*.751)*u,u,.019*u,x+size*(delta-.5),base+a*h,size,h/30+.33);
      }
      c.globalAlpha=1;
    }
    c.globalCompositeOperation='lighter';
    for (let k=0;k<3;k++) {
      c.beginPath();
      c.ellipse(x,base,size*(.451+k*.094+.026*sin(t+k)),size*(.034+k*.022),0,0,tau);
      c.strokeStyle=['#ff9c7683','#ffd19673','#ffabc449'][k];
      c.lineWidth=size*.00163;
      c.stroke();
    }
    for (let i=0;i<233;i++) {
      const {p,s,r,v}=this.points[i];
      const angle=p+t*(.16+r*.41);
      const a=x+cos(angle)*size*(.375+v*.268);
      const b=base+sin(angle)*size*(.039+v*.047);
      const d=(.005+.019*s*s)*size;
      const power=.47+.45*cos(p+6*t+s*12);
      stamp(c,i%2 ? this.warm : this.light,a,b,d*1.89,d*.81,power);
      if (s>.941) stamp(c,this.star,a,b,d*1.47,d*1.62,power);
    }
    c.globalCompositeOperation='source-over';
  }

  candles(c,x,y,size,t,intensity,wind=1) {
    if (intensity<=.015) return;
    for (const [index,wick] of this.wicks.entries()) {
      const shimmer=sin(t*9.1+4*index)+.61*cos(t*15.35+index);
      const height=size*(.087+.0032*shimmer)*intensity;
      const lean=.069*sin(7.72*t+index*3)-.052+wind*1.12*(1-intensity);
      const left=x+wick.x*size+sin(lean)*height*.45;
      const top=y+wick.y*size-cos(lean)*height*.45;
      c.globalCompositeOperation='lighter';
      stamp(c,this.rose,left,top,size*.37,size*.41,.22*intensity);
      stamp(c,this.gold,left,top,size*.255,size*.29,(.55+shimmer*.044)*intensity);
      stamp(c,this.warm,left,top,height*1.19,height*1.62,.67*intensity);
      c.globalCompositeOperation='source-over';
      stamp(c,this.fire,left,top,.51*height,height,intensity,lean);
    }
  }

  // 用扁椭圆确定前后遮挡，把光丝放在蛋糕后方和正面两个绘制阶段。
  orbit(c,x,y,s,t,opacity,front) {
    if (opacity<.01) return;
    c.globalCompositeOperation='lighter';
    const spin=t*.37;
    for (let k=0;k<2;k++) {
      const radius=(k ? .629 : .529)*s;
      const base=y+s*(k ? .798 : .622);
      const tilt=k ? -.205 : .131;
      const curve=k ? .126 : .174;
      // 星轨每帧采样数千次，复用坐标，避免为每个点创建数组。
      let px,py;
      const place=(u,delta=0)=>{
        const a=cos(u);
        px=x+radius*a;
        py=base+s*(a*tilt+sin(u)*curve+delta);
      };
      if (front && k===0) continue;
      const start=front ? .009 : Math.PI;
      const len=front ? Math.PI-.018 : Math.PI;
      const strength=(k ? 1 : .69)*opacity;
      for (let j=0;j<6;j++) {
        c.beginPath();
        for (let m=0;m<=86;m++) {
          const a=start+len*m/86;
          place(a,(j-2.5)*.0061*(1+sin(a*2-t*.87)*.71));
          c.lineTo(px,py);
        }
        c.lineWidth=(j===3 ? .00267 : .00113)*s;
        c.strokeStyle=j===3?'#ffddb1':'#ffa8ba';
        c.globalAlpha=(j===3 ? .42 : .246)*strength;
        c.stroke();
      }
      c.globalAlpha=1;
      for (let j=0;j<495;j++) {
        const {p,v,r,a,u}=this.points[j+171];
        const angle=modulo(p+spin*(.58+u*.86),tau);
        if ((angle<Math.PI)!==front) continue;
        place(angle,(v-.5)*(.021+.089*r**5)*(1+.61*cos(angle*3-t)));
        const power=strength*(.25+.75*abs(sin(t*2+a*tau))**3);
        const d=(.004+.028*a**3)*s;
        stamp(c,j%3 ? this.warm : this.pink,px,py,d,d,power);
        if (a>.956) stamp(c,this.star,px,py,d*.93,d,power**2);
      }
      for (let j=0;j<3;j++) {
        const a=modulo(t*.824+j*tau/3+k,tau);
        if ((a<Math.PI)!==front) continue;
        place(a);
        stamp(c,this.rose,px,py,s*.245,s*.134,.53*strength);
        stamp(c,this.warm,px,py,s*.145,s*.072,.93*strength);
        stamp(c,this.star,px,py,s*.046,s*.069,strength);
      }
    }
    c.globalCompositeOperation='source-over';
  }

  sparkles(c,x,y,size,time,opacity) {
    c.globalCompositeOperation='lighter';
    for (let j=0; j<452; j++) {
      const {u,v,r,s,p}=this.points[j+366];
      const a=modulo(v+time*(.038+.077*r),1);
      const k=(.33+.64*pow(abs(sin(p+time*(1.8+s))),4)) * (1-a*a)*opacity;
      const d=size*(.007+r**4*.044);
      const px=x+size*((u-.5)*(1.35-.4*a)+sin(time*.79+p)*.067);
      const py=y+size*(.992-.964*a);
      const visible=abs(px-x)<size*.27 && py<y+size*.51 ? .39 : 1;
      stamp(c,j%4===0 ? this.pink : this.warm,px,py,d,d,k*visible);
      if (r>.88) stamp(c,this.star,px,py,.89*d,1.18*d,k*k*visible);
    }
    const jewels=[[-.129,.249],[.153,.313],[-.249,.404],[.025,.597],[.325,.675],[-.37,.731],[.19,.888],[-.196,.943],[.392,.924]];
    for (let i=0; i<jewels.length; i++) {
      const px=x+size*jewels[i][0], py=y+size*jewels[i][1];
      const k=pow(.5+.5*cos(time*3.7+3.72*i),6)*opacity;
      stamp(c,this.warm,px,py,size*.142,size*.142,k);
      stamp(c,this.star,px,py,size*.064,size*.083,k);
    }
    c.globalCompositeOperation='source-over';
  }

  // 火苗熄灭后，从各枚灯芯出发的光点沿不同的弧线汇入同一颗心。
  heart(c,x,y,s,t,age,still) {
    const appear=smooth(.07,2.21,age);
    if (!appear) return;
    const f=still ? 0 : modulo(t*.811,1);
    const beat=1+.041*exp(-((f-.173)**2)/.0023)+.027*exp(-((f-.407)**2)/.004);
    const width=min(s*1.018,this.view.w*.745);
    const scale=width*beat;
    const cy=y+s*.49;
    c.globalCompositeOperation='lighter';
    stamp(c,this.rose,x,cy,scale*1.422,scale*1.28,.5*appear);
    for (let i=0;i<1740;i++) {
      const {u,v,r,a,p}=this.points[i];
      const progress=smooth(.05+v*.84,1.49+v*.835,age);
      if (progress<=0) continue;
      const th=p+.071*t*(i%2 ? 1 : -1);
      const k=(.889+.076*u+.131*r**4)*(i%9===0 ? .56+a*.65 : 1);
      const endX=sin(th)**3*.465*k;
      const endY=-(13*cos(th)-5*cos(2*th)-2*cos(3*th)-cos(4*th)+1.6)*.029*k;
      const launch=sin(progress*Math.PI);
      const wick=this.wicks[i%this.wicks.length];
      const ax=x+(1-progress)*wick.x*s;
      const ay=cy+(1-progress)*(wick.y-.49)*s;
      const px=ax+scale*((endX+.016*(r-.5))*progress+launch*(a-.5)*.62);
      const py=ay+scale*((endY+.036*(a-.5))*progress+launch*(u-.53)*.55);
      const power=(.42+.58*pow(sin(p+t*2.6+16*u),2))*clamp(progress*4);
      const d=scale*(.005+.022*u*u+.024*a**9)*(1-.48*launch);
      stamp(c,i%5 ? this.pink : this.warm,px,py,d*1.46,d*1.46,power);
      if (u>.52) stamp(c,this.light,px,py,d*.58,d*.58,power);
      if (a>.917) stamp(c,this.star,px,py,d*.86,d,power**2);
    }
    c.globalCompositeOperation='source-over';
    if (age>1.2) this.writeName(c,x,cy,width,age,t);
  }

  writeName(pen,center,mid,width,age,time) {
    const complete=age>=3.5;
    const tip=complete && this.signed ? null : inscription(this.inkLayer,age);
    this.signed=complete;
    const unit=width*.00284;
    stamp(pen,this.inkShade,center,mid+width*.04,width*.74,width*.75,.78*smooth(1.2,2,age));
    pen.save();
    pen.translate(center,mid);
    pen.shadowColor='#ff708f';
    pen.shadowBlur=13*this.view.ratio;
    stamp(pen,this.inkLayer,0,0,228*unit,114*unit);
    const blessing=smooth(3.35,inscriptionEnd,age);
    if (blessing) {
      pen.textAlign='center';
      pen.fillStyle='#fff0cd';
      pen.globalAlpha=blessing;
      pen.font=width*.09+'px "Great Vibes", cursive';
      pen.fillText('Best Wishes',0,width*.218,width*.36);
    }
    pen.shadowBlur=0;
    pen.globalCompositeOperation='lighter';
    if (tip) {
      const left=(tip.x-50)*unit, top=(tip.y-50)*unit;
      stamp(pen,this.gold,left,top,unit*50);
      stamp(pen,this.star,left,top,unit*21,unit*27,1,time*2);
    } else if (blessing) {
      for (const [left,top,phase] of [[-37,2,2],[41,-35,0],[21,40,4]]) {
        const glow=blessing*(.58+.42*sin(phase+time*2.8));
        stamp(pen,this.warm,left*unit,top*unit,unit*31,unit*31,glow);
        stamp(pen,this.star,left*unit,top*unit,unit*14,unit*19,glow);
      }
    }
    pen.restore();
  }

  photo(time,frame,caption) {
    const {h,y,size,depth,sub}=this.view;
    const base=y+size+depth;
    // 利用操作栏留出的湖面写下祝福，导出时始终显示完整的星光题字。
    if (frame.age>=0 && frame.age<inscriptionEnd) {
      this.draw(time,{...frame,age:inscriptionEnd,light:0});
    }
    drawCaption(this.c,this.view,caption,this.star,(base+h)/2,sub);
    return new Promise(resolve=>this.canvas.toBlob(resolve,'image/png'));
  }

  draw(time, stage) {
    const view=this.view;
    const {c}=this;
    const {w,h,size,x,y,ratio}=view;
    const {light,age,heading,message,still}=stage;
    const finale=smooth(.07,1.72,age);
    const intensity=1-smooth(.0,.48,age);
    const cake=1-smooth(.285,1.396,age);
    const up=this.cakeTop(time,still);
    this.sky(c,view,time,light,finale);
    this.fireworks(c,view,time,light,finale,age);
    this.water(c,x,y+.956*size,size,time,cake);
    if (cake>0) {
      c.globalCompositeOperation='lighter';
      stamp(c,this.rose,x,up+size*.55,size*1.537,size*1.263,.345*cake);
      this.orbit(c,x,up,size,time,cake,false);
      c.globalCompositeOperation='source-over';
      stamp(c,this.layer,x,up+size*.5,size,size,cake);
      this.candles(c,x,up,size,time,intensity,stage.wind);
      this.orbit(c,x,up,size,time,cake,true);
    }
    this.sparkles(c,x,up,size,time,.63+.37*cake);
    if (age>=0) this.heart(c,x,up,size,time,age,still);
    this.petals(c,view,time);
    this.friends.draw(c,time,stage,this);
    this.tapFireworks(c,view,time);
    const key=heading+' '+message;
    if (!this.text.has(key)) this.text.set(key,titleLayer(view,heading,message,this.star));
    const title=this.text.get(key);
    c.drawImage(title,0,0,w,title.height/ratio);
    this.trail=this.trail.filter(p=>time-p.t<.73);
    c.globalCompositeOperation='lighter';
    for (const p of this.trail) {
      const k=(time-p.t)/.73;
      const d=(1-k)*p.size;
      stamp(c,this.warm,p.x,p.y-k*21,d*2.1,d*2.1,1-k);
      stamp(c,this.star,p.x,p.y-k*21,d,d*1.21,1-k);
    }
    c.globalCompositeOperation='source-over';
  }
}
