// 所有坐标都在可视区域内计算。固定种子让离线照片、视频和第一次打开的画面一致。
const tau = Math.PI * 2;
const { cos, sin, pow, exp, abs, min, max, sqrt } = Math;
const clamp = n => min(1, max(0, n));
const smooth = (a, b, n) => {
  const u = clamp((n - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const modulo = (a, b) => ((a % b) + b) % b;

function randomSequence(seed) {
  let n = seed;
  return () => {
    n = Math.imul(n, 1664525) + 1013904223;
    return (n >>> 0) / 4294967296;
  };
}

function surface(w, h = w, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  if (draw) draw(canvas.getContext('2d'));
  return canvas;
}

function stamp(c, image, x, y, w, h = w, a = 1, r = 0) {
  if (a < .003 || w <= 0 || h <= 0) return;
  c.globalAlpha = min(1, a);
  if (r) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.drawImage(image, -w / 2, -h / 2, w, h);
    c.restore();
  } else {
    c.drawImage(image, x - w / 2, y - h / 2, w, h);
  }
  c.globalAlpha = 1;
}

function bloom(color, sharp = false) {
  return surface(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    const stops = sharp ? [[0,'ff'],[.09,'ff'],[.17,'81'],[.28,'44'],[.55,'10'],[1,'00']]
      : [[0,'ff'],[.13,'ca'],[.34,'69'],[.72,'19'],[1,'00']];
    for (const [pos, a] of stops) g.addColorStop(pos, color + a);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}

function twinkle(color) {
  return surface(96, 96, c => {
    c.translate(48, 48);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -48);
    for (let j = 0; j < 4; j++) {
      c.bezierCurveTo(3,-9,9,-3,48,0);
      c.rotate(tau / 4);
    }
    c.fill();
  });
}

function lanternTexture() {
  return surface(120, 160, c => {
    const rand = randomSequence(112);
    c.beginPath();
    c.moveTo(7, 18);
    c.bezierCurveTo(8, -1, 112, -1, 113, 19);
    c.bezierCurveTo(122, 57, 102, 124, 91, 141);
    c.quadraticCurveTo(55, 155, 28, 140);
    c.bezierCurveTo(13, 111, 0, 48, 7, 18);
    c.save();
    c.clip();
    const fire = c.createRadialGradient(60, 123, 5, 60, 112, 109);
    for (const [u, tone] of [[0,'#fffadd'],[.22,'#ffe48d'],[.52,'#ff9437'],[.83,'#ff5728'],[1,'#c8323f']]) fire.addColorStop(u, tone);
    c.fillStyle = fire;
    c.fillRect(0,0,120,160);
    for (let k = 0; k < 1700; k++) {
      c.fillStyle = k % 3 ? '#ffd48424' : '#9b151117';
      c.fillRect(rand()*120, rand()*160, rand()*11, 1);
    }
    for (const i of [-1, 1]) {
      c.strokeStyle = '#9d322965';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(60 + i*33, 15);
      c.quadraticCurveTo(60 + i*39, 75, 60 + i*19, 143);
      c.stroke();
    }
    c.restore();
    for (const [y,r,a] of [[16,51,'#ffad3d78'],[141,32,'#e56926'],[140,29,'#fff6a3']]) {
      c.fillStyle = a;
      c.beginPath();
      c.ellipse(60,y,r,8,0,0,tau);
      c.fill();
    }
  });
}

function petalTexture() {
  return surface(84, 64, c => {
    const g = c.createLinearGradient(35, 10, 48, 60);
    g.addColorStop(0, '#feacba');
    g.addColorStop(.34, '#fa7099');
    g.addColorStop(.79, '#c12056');
    g.addColorStop(1, '#692758');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(4, 11);
    c.bezierCurveTo(34,31,55,-17,81,23);
    c.bezierCurveTo(64,69,30,79,4,11);
    c.fill();
    c.beginPath();
    c.moveTo(46, 12);
    c.quadraticCurveTo(58,26,78,26);
    c.quadraticCurveTo(70,8,46,12);
    c.fillStyle = '#ffbdc6ac';
    c.fill();
  });
}

class Sky {
  constructor() {
    this.gold = bloom('#ff9340');
    this.rose = bloom('#f73a79');
    this.warm = bloom('#ffd88a',true);
    this.light = bloom('#ffe8e2',true);
    this.pink = bloom('#ff567b',true);
    this.violet = bloom('#b89bff',true);
    this.star = twinkle('#fff4d3');
    this.lantern = lanternTexture();
    this.petal = petalTexture();
    const rand = randomSequence(1813);
    this.points = Array.from({length: 1950}, () => ({
      u: rand(), v: rand(), s: rand(), r: rand(), a: rand(), p: rand() * tau
    }));
    // 让烟花在球面上均匀炸开，近处的粒子带着亮点，远处的粒子提早消散。
    this.sparks = Array.from({length: 136}, (_, j) => {
      const theta = j * 2.39996;
      const radius = sqrt(1 - pow(2 * j / 136 - 1, 2)) * (.82 + .23 * rand());
      return { x: cos(theta)*radius, y: sin(theta)*radius, tail: rand(), delay: rand(), speed: rand() };
    });
    this.bursts = [];
    this.trail = [];
  }

  background(image, view) {
    const {w,h,ratio,small} = view;
    const rand = randomSequence(154);
    this.plate = surface(w*ratio, h*ratio, c => {
      c.scale(ratio,ratio);
      if (image) {
        c.drawImage(image, 0, 0, w, h);
      } else {
        c.fillStyle = '#34173f';
        c.fillRect(0,0,w,h);
      }
      const wash = c.createLinearGradient(0,0,0,h);
      for (const [t, tone] of [[0,'#0e031237'],[.46,'#1b062e1e'],[.64,'#24052766'],[.73,'#17062852'],[.89,'#120721d5'],[1,'#0d061af3']]) wash.addColorStop(t,tone);
      c.fillStyle = wash;
      c.fillRect(0,0,w,h);
      const edge = c.createRadialGradient(w/2,h*.46,w*.28,w/2,h*.46,w*.73);
      edge.addColorStop(0,'#20092400');
      edge.addColorStop(1,'#1007218c');
      c.fillStyle = edge;
      c.fillRect(0,0,w,h);
      c.globalCompositeOperation = 'lighter';
      // 细星星烘入底图，另外的星点在前景呼吸。
      const count = Math.round(w*h/460);
      for (let j = 0; j < count; j++) {
        const x = rand()*w, y = rand()*h*.65, s = rand()**5;
        const r = (.24+s*.88)*small;
        c.fillStyle = j%3 ? '#ffdee7' : '#d7c7ff';
        c.globalAlpha = (.16+.54*rand()) * (1-smooth(.43,.67,y/h));
        c.beginPath();
        c.arc(x,y,max(.28,r),0,tau);
        c.fill();
        if (s>.73) stamp(c,this.violet,x,y,r*12,r*12,.17);
      }
    });
  }

  sky(c, view, time, wish, finale) {
    const {w,h,small,portrait} = view;
    c.drawImage(this.plate,0,0,w,h);
    if (wish || finale) {
      c.fillStyle = 'rgba(15,4,30,' + (.49*wish+.27*finale) + ')';
      c.fillRect(0,0,w,h);
    }
    c.globalCompositeOperation = 'lighter';
    for (let i=0; i<(portrait ? 90 : 222); i++) {
      const {u,v,r,s,p,a} = this.points[i+277];
      const x = u*w;
      const y = v*h*.645;
      const f = sin(time*(.98+r*2)+p);
      const k = (.52+f*.39)*(1-smooth(.48,.64,v*.645));
      const size = (4 + 11*a)*small;
      stamp(c,i%2 ? this.light : this.warm,x,y,size,size,k);
      if (s>.83) stamp(c,this.star,x,y,1+size*(.3+k),1+size*(.4+k)*1.25,k);
    }
    // 几颗流星先后划过，飞行方向由高向低。
    for (let j=0; j<3; j++) {
      const t = modulo(time*.168+j*.32+.071,1)*4.3;
      if (t>1) continue;
      const start = [.25,.98,.72][j];
      const x = w*start-h*.3*t, y = h*([.025,.158,0][j]+.159*t);
      const alpha = sin(Math.PI*t)*.84;
      const grad=c.createLinearGradient(x,y,x+h*.16,y-h*.085);
      grad.addColorStop(0,'#ffdbbd');
      grad.addColorStop(1,'#ffdbaa00');
      c.strokeStyle = grad;
      c.lineWidth = 1.3*small;
      c.globalAlpha = alpha;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+h*.16,y-h*.085);
      c.stroke();
      stamp(c,this.warm,x,y,24*small,24*small,alpha);
    }
    c.globalAlpha = 1;
    // 湖上碎光按波纹宽度明灭。
    for (let i=0; i<138; i++) {
      const {u,v,r,s,p} = this.points[i];
      const x = w*u;
      const y = h*(.706+v*.184);
      const k = pow(.5+.49*sin(p+time*(1+2*r)), 4) * (1-v);
      stamp(c, i%2 ? this.warm : this.pink, x,y,small*(4+48*s),small*(2+9*s),k);
    }
    c.globalCompositeOperation='source-over';
    this.lights(c,view,time,finale);
  }

  lights(c, view, time, finale) {
    const {w,h,small,portrait} = view;
    // 近处四盏灯刻意留在蛋糕两侧，远处的灯从湖岸成群升起。
    const beacons = [[.097,.45,29],[.244,.56,16],[.82,.433,23],[.946,.536,35]];
    for (let j=0; j<(portrait ? 35 : 73); j++) {
      const pt = this.points[822+j];
      const near = j<4;
      const a = near ? beacons[j][0] : pt.r*.51+(j%2 ? .49 : 0);
      const y0 = near ? beacons[j][1] : .675-pt.v*.32;
      const climb = time*(near ? .0034 : .0028+.003*pt.u);
      const v = modulo(y0+.099-climb-finale*(.15+pt.a*.25),.78)-.099;
      const opacity = clamp((.68-v)*16)*clamp((v+.056)*14);
      const x = w*(a+.021*sin(time*.26+pt.p));
      const y = h*v;
      const d = (near ? beacons[j][2] : 2+pt.s**3*12)*small;
      const k = opacity*(.84+.13*sin(3*time+pt.p));
      if (abs(x-w*.5)<view.heading*3.49 && y<view.subY+view.sub*1.6) continue;
      if (y<78 && (x<176 || x>w-210)) continue;
      c.globalCompositeOperation = 'lighter';
      stamp(c,this.gold,x,y,d*4.7,d*5,k*.38);
      c.globalCompositeOperation = 'source-over';
      stamp(c,this.lantern,x,y,d,d*1.32,k,-.23+.32*sin(pt.p+time*.56));
      c.globalCompositeOperation = 'lighter';
      stamp(c,this.gold,x,y+d*.41,d*1.8,d*1.85,k*.64);
    }
    c.globalCompositeOperation = 'source-over';
  }

  burst(x, y, time, size, color) {
    if (this.bursts.length>=7) this.bursts.shift();
    this.bursts.push({x,y,start:time,size,color});
  }

  fireworks(c,view,time,wish,finale,age) {
    const {w,h,small,portrait} = view;
    c.globalCompositeOperation = 'lighter';
    // 开场是一对距离较远的烟花。许愿时夜空安静下来，吹灭后才进入密集的花火段落。
    const opening = [[.18,.322,.18,.95,1],[.825,.26,.148,.68,0],[.776,.387,.101,2.2,1],
      [.112,.236,.115,3.14,0],[.863,.41,.174,4.36,1],[.223,.278,.146,5.13,0]];
    for (let i=0; i<opening.length; i++) {
      const [u,v,r,t,tint]=opening[i];
      const x=portrait ? (u<.5 ? u*.59 : 1-(1-u)*.58) : u;
      const y=max(portrait ? v*.8+.136 : v, (view.subY+view.sub*1.8)/h);
      const phase = modulo(time+t,6.7);
      this.firework(c,x*w,y*h,min(h*r,w*.242),phase,tint,(1-wish)*(.66-finale*.37),small);
    }
    if (age>=0) {
      for (let j=0; j<12; j++) {
        const point = this.points[j+390];
        const x = .05 + point.v*(portrait ? .105 : .21);
        const phase = modulo(age,8.6)-.56*j;
        this.firework(c,(j%2 ? 1-x : x)*w,(.29+point.u*.296)*h,
          min(h*.214,w*.26)*(.6+.59*point.r),phase,j%3,portrait ? .55 : .83,small);
      }
    }
    c.globalCompositeOperation='source-over';
  }

  tapFireworks(c,view,time) {
    const {w:width,h:height,small} = view;
    c.globalCompositeOperation = 'lighter';
    this.bursts = this.bursts.filter(e=>time-e.start<2.86);
    for (const e of this.bursts) {
      this.firework(c,e.x*width,e.y*height,e.size*min(width,height),time-e.start,e.color,1,small);
    }
    c.globalCompositeOperation='source-over';
  }

  firework(c,cx,cy,r,t,tint,power,unit) {
    if (t<0 || t>2.85 || power<.01) return;
    const glow = [this.gold,this.rose,this.violet][tint];
    const radiant = [this.warm,this.pink,this.violet][tint];
    const line = ['#ffc36e','#ffa0af','#c9baff'][tint];
    const strength = (1-smooth(.42,2.74,t))*power;
    stamp(c,glow,cx,cy,r*2.45,r*2.38,.31*strength);
    stamp(c,this.warm,cx,cy,r*1.65,r*1.65,exp(-6*t)*strength);
    c.strokeStyle = line;
    c.lineCap = 'round';
    // 空气阻力使火星逐渐减速，重力让每条轨迹向下弯。
    for (let j=0; j<this.sparks.length; j++) {
      const point = this.sparks[j];
      const a = t - point.delay*.093;
      const decay = 1-smooth(.41+point.speed,1.47+point.tail*1.35,a);
      if (a<=0 || decay<.014) continue;
      const x0=point.x*r, y0=point.y*r;
      const end = 1-exp(-a*2.55);
      const drop = r*(.054+.048*point.tail);
      const x=cx+x0*end, y=cy+y0*end+drop*a*a;
      const k=power*decay*(.73+.265*sin(9*a+point.delay*17));
      const len = min(a,.44+point.speed*.39)*decay;
      let px=x, py=y;
      for (let m=1;m<=4;m++) {
        const p=a-len*m*.25;
        const f=1-exp(-p*2.55);
        const tx=cx+x0*f, ty=cy+y0*f+drop*p*p;
        c.globalAlpha=(1.2-m*.26)*k*.65;
        c.lineWidth = unit*(.47+point.tail)*(.99-.096*m);
        c.beginPath();
        c.moveTo(px,py);
        c.lineTo(tx,ty);
        c.stroke();
        px=tx;
        py=ty;
      }
      c.globalAlpha=1;
      const diameter = (6+point.speed*10)*unit;
      stamp(c,radiant,x,y,diameter,diameter,k);
      stamp(c,this.light,x,y,diameter*.57,diameter*.57,k*1.23);
      if (point.speed>.72) stamp(c,this.star,x,y,diameter*.58,diameter*.65,k*decay*.91);
    }
    c.globalAlpha=1;
  }

  petals(c,view,time) {
    const {w,h,small} = view;
    for (let j=0; j<32; j++) {
      const {u,v,a,p,r,s}=this.points[j+675];
      const x=(j%2 ? u*.27 : 1-u*.285)*w + sin(time*.39+p)*w*.04;
      const y=modulo(v+time*(.028+.047*r),1.1)*h-h*.05;
      const width = small*(7+29*r*r);
      const opacity = smooth(65,97,y)*smooth(0,45,h-y);
      stamp(c,this.petal,x,y,width,width*(.17+.63*abs(sin(time*1.12+p))),opacity*(.58+.35*s),p+time*(a-.48)*1.54);
    }
    c.globalCompositeOperation='lighter';
    for (let i=0; i<43; i++) {
      const {u,v,r,s,p}=this.points[i+981];
      const diameter=(10+65*r)*small;
      const x=u*w+cos(p+time*.39)*18*small;
      const y=modulo(v-.011*time,1.14)*h-.05*h;
      const alpha=clamp(abs(x-w*.5)/w*3)*(.11+.16*s);
      stamp(c,i%4 ? this.rose : this.gold,x,y,diameter,diameter,alpha);
      if (r>.63) {
        c.fillStyle = i%2 ? '#ffcc92' : '#ff7393';
        c.globalAlpha=alpha*.22;
        c.beginPath();
        c.arc(x,y,diameter*.24,0,tau);
        c.fill();
      }
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='source-over';
  }
}
