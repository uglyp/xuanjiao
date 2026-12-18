function plushPart(width, height, paint) {
  const scale=2.5;
  return surface(width*scale,height*scale,pen=>{
    pen.scale(scale,scale);
    pen.translate(width/2,height/2);
    pen.lineJoin=pen.lineCap='round';
    const shape=(outline,fill,edge='#643345',weight=3)=>{
      const path=typeof outline==='string' ? new Path2D(outline) : outline;
      if (fill) {
        pen.fillStyle=fill;
        pen.fill(path);
      }
      if (edge) {
        pen.strokeStyle=edge;
        pen.lineWidth=weight;
        pen.stroke(path);
      }
    };
    const oval=(left,top,wide,tall,fill,edge=null,weight=3)=>{
      const path=new Path2D();
      path.ellipse(left,top,wide,tall,0,0,tau);
      shape(path,fill,edge,weight);
    };
    const shade=(left,top,radius,light,mid,dark)=>{
      const paint=pen.createRadialGradient(left,top,0,left,top,radius);
      paint.addColorStop(0,light);
      paint.addColorStop(.74,mid);
      paint.addColorStop(1,dark);
      return paint;
    };
    paint({pen,shape,oval,shade});
  });
}

function plushFur(shade,kind,radius) {
  const palette=[
    ['#ffe9a5','#ffb457','#df6938'],
    ['#fffdf3','#ffe8c8','#df9f81'],
    ['#fff4fd','#ffb4ce','#ef739c']
  ];
  return shade(-radius*.1,-radius*.29,radius,...palette[kind]);
}

function toyHead(kind) {
  return plushPart(148,144,({shape,oval,shade})=>{
    const fur=plushFur(shade,kind,66);
    if (kind===0) {
      shape('M-47-15Q-60-67-42-58Q-23-50-14-32L17-32Q32-56 45-58Q57-58 48-13Z',fur);
      shape('M-40-21Q-49-56-39-47L-20-28M21-28L40-48Q48-52 41-20','#ff9290',null);
    }
    shape('M-55-3Q-51-41-12-41Q-14-48-6-44L0-41Q3-50 10-41Q48-40 55-4C67 23 42 44 0 44S-64 23-55-3Z',fur);
    if (kind===0) {
      shape('M-17-38Q-9-5-6-39M-2-40Q4-1 9-40M13-38Q13-12 23-36','#cf5e32',null);
      shape('M-52-7L-40 0-55 2M-55 7L-43 11-54 16M52-7L40 0 55 2M55 7L43 11 54 16','#d96a31',null);
      shape('M-41 26C-26 25-22 17-16 8Q0-13 16 8Q26 25 42 26C25 46-26 46-41 26Z','#fff7e3',null);
    } else {
      oval(0,21,24,17,kind===1?'#fffaf0':'#fff2f2');
      shape('M-35-24Q-26-33-16-33',null,'#fffefaaf',5);
    }
    for (const side of [-1,1]) {
      const blush=side*36;
      oval(blush,15,16,11,shade(blush,15,15,'#ff536fc7','#ff819696','#ff96a400'));
      shape('M'+(blush-4)+' 15l2-3m4 4 2-3',null,'#fff3dcaf',2.25);
    }
    if (kind===2) {
      shape('M-57 1C-60-56 49-63 57 2',null,'#643345',11);
      shape('M-57 1C-60-56 49-63 57 2',null,'#b8a2ff',6);
      for (const side of [-1,1]) {
        const ear=side*55;
        oval(ear,5,12,21,shade(ear-3,-1,25,'#ffdef8','#b581f0','#8246b8'),'#683459');
        oval(ear,5,5,10,'#fff1aa');
      }
      shape('M25-39Q21-22 41-24C33-5 8-16 13-30Q16-38 25-39Z','#ffdb65','#894164',2.5);
      oval(36,-35,3.8,3.8,'#fff8b9');
    }
  });
}

function rabbitEar(kind) {
  return plushPart(94,124,({shape,oval,shade})=>{
    if (kind===1) {
      shape('M10-44Q-11-72-28-30C-57 31-24 72-6 40Q8 21 2-16Z',
        shade(-10,-28,83,'#fff9e5','#ffd5ac','#d99175'));
      shape('M-27-5Q-42 47-17 42Q-5 34-27-5','#ef9986',null);
      shape('M-24-24Q-19-42-11-43',null,'#fff8de',4);
    } else {
      shape('M-10 41C-46-33-9-87 13-36Q24-16 12 40Z',
        shade(-8,-33,84,'#fff8fc','#ffaaca','#dc729f'));
      oval(-2,-9,10,29,'#ec729a');
      shape('M-14-29Q-11-43-5-44',null,'#fff5f6',5);
    }
  });
}

function toyBody(kind) {
  return plushPart(138,106,({oval,shape,shade})=>{
    const fur=plushFur(shade,kind,52);
    oval(0,-3,41,42,fur,'#673242');
    oval(0,10,26,25,'#fff8e6');
    for (const side of [-1,1]) {
      const foot=side*33;
      oval(foot,23,17,18,fur,'#673242');
      oval(foot,26,8,6,'#f49994');
      oval(foot-4,17,3,3,'#f49994');
      oval(foot+4,17,3,3,'#f49994');
    }
    const collar=['#22babb','#fa6989','#915ddd'][kind];
    shape('M-35-25Q0-9 35-25L36-12Q0 7-36-11Z',collar);
    if (kind!==1) {
      oval(0,-5,10,10,shade(-3,-7,13,'#fff7ab','#ffcb43','#ef7427'),'#884238',2);
      oval(0,-2,2.4,3,'#824028');
    }
  });
}

function plushAccessories() {
  const star=plushPart(52,52,({shape,shade,oval})=>{
    shape('M-5-17Q0-29 5-17L10-9 21-7Q28-6 21 2L15 8 16 18Q16 26 7 21L0 17-9 22Q-18 26-16 16L-15 8-22 1Q-28-7-17-8L-9-9Z',
      shade(-5,-10,32,'#fffebc','#ffcf33','#f48117'),'#a85936',2);
    oval(-3,-9,3,5,'#fffbe0');
  });
  const heart=plushPart(52,52,({shape,shade})=>{
    shape('M0 22C-46-8-12-32 0-13C12-32 46-8 0 22Z',shade(-9,-8,34,'#ffb59f','#ff4265','#d81052'),'#a6214b',2.3);
    shape('M-15-6Q-15-13-9-13',null,'#fff6d2',4);
  });
  const note=plushPart(52,62,({shape})=>{
    const outline='M-10 7V-17L18-25V8C18 22-6 21 0 9Q4 3 11 5V-13L-4-9V13C-5 30-27 26-22 15Q-20 9-10 7Z';
    shape(outline,'#c59af9','#fff0dd',3);
  });
  const mail=plushPart(84,58,({shape,shade,pen})=>{
    shape('M-31-22H31Q37-22 37-16V16Q37 22 31 22H-31Q-37 22-37 16V-16Q-37-22-31-22Z',
      shade(-20,-13,58,'#fff6dd','#ffe0bc','#fbad99'));
    shape('M-35 18L0-6 35 18M-35-19L0 6 35-19','#fff7ec','#ce7863',2.4);
    stamp(pen,heart,0,2,28);
  });
  const hat=plushPart(68,72,({shape,oval,shade,pen})=>{
    shape('M-29 19L-2-25Q1-29 4-24L28 19Q0 32-29 19Z',shade(-10,0,36,'#ffb4b0','#ff567f','#d82460'));
    shape('M-16-1L16 8M-19 8L12 17',null,'#fff1bb',5);
    oval(0,20,28,6,'#fff7de','#874038');
    stamp(pen,star,0,-22,24);
  });
  const tail=plushPart(98,96,({shape})=>{
    const curve='M32 30C-8 49-43 4-23-19Q-16-28-6-26';
    shape(curve,null,'#743346',25);
    shape(curve,null,'#ffa545',19);
    shape('M-17 10L-32 18M-29-2L-13-6',null,'#d86932',6);
    shape('M-15-23L-6-26',null,'#fff6df',18);
  });
  const cloud=plushPart(186,64,({shape,oval,shade})=>{
    shape('M-63 6C-88 9-95-15-69-15Q-50-37-23-14Q-5-31 23-14Q45-38 66-15C95-14 87 13 64 9Q52 24 20 17Q-1 34-24 17Q-51 24-63 6Z',
      shade(-12,-42,81,'#fffdfa','#ffe1e8','#ae7dd2'),'#fff5d7',2.6);
    oval(-65,-7,10,4,'#fff7eb');
    oval(65,-8,8,4,'#fff7eb');
  });
  return {mail,hat,tail,cloud,emblems:[star,heart,note]};
}

function toyPaw(kind) {
  return plushPart(40,54,({shape,oval,shade})=>{
    shape('M-12 14C-24-37 25-37 12 14Q0 34-12 14Z',plushFur(shade,kind,32));
    oval(0,-1,7,5,'#ec8894');
    for (const side of [-1,1]) oval(5*side,-10,3,3,'#ec8894');
  });
}

function toyEye() {
  return plushPart(24,28,({oval,shade})=>{
    oval(0,0,9,11,shade(0,-4,14,'#241430','#452135','#ae6043'),'#412133',1.6);
    oval(-3,-4,3.6,4,'#fffdfc');
    oval(4,4,1.8,1.8,'#ffe393');
  });
}

function toySmile(open) {
  return plushPart(36,36,({shape,oval})=>{
    if (open) {
      shape('M-9-3Q0-1 9-3Q8 11 0 11Q-7 11-9-3Z','#72213e','#412031',2);
      oval(0,6,5,3.5,'#ff8195');
    } else {
      shape('M0-7V-3Q-6 6-12-1M0-3Q6 6 12-1',null,'#552538',3);
    }
    shape('M-5-8Q-6-12 0-12Q9-12 4-7Q0-2-5-8Z','#b83e5c','#713349',1.6);
  });
}

function toyFace(pen,kit,kind,beat,prayer,cheer) {
  if (kind>0) {
    for (const side of [-1,1]) {
      pen.save();
      pen.scale(side,1);
      pen.translate(kind===1 ? -36 : -18,-26);
      const twitch=sin(beat*2.3+side*.71)*(.12+.27*cheer);
      if (kind===1) {
        pen.rotate(.1+twitch+.36*cheer);
        stamp(pen,kit.ears[kind],0,43,85,112);
      } else {
        pen.rotate(-.24+twitch+.22*prayer);
        stamp(pen,kit.ears[kind],0,-28,76,97);
      }
      pen.restore();
    }
  }
  stamp(pen,kit.heads[kind],0,0,148,144);
  if (kind===0) stamp(pen,kit.emblems[0],-35,-30,28,28,1,-.3);
  if (kind===1) stamp(pen,kit.hat,8,-56,61,65,1,.15+.05*sin(beat));
  const blink=modulo(beat*.55,3.7);
  const closed=max(1-smooth(.015,.125,abs(blink-2.36)),prayer);
  for (const side of [-1,1]) {
    const eyeX=side*23+sin(beat)*1.5;
    if (closed>.8 || (side===1 && cheer>.54)) {
      pen.strokeStyle='#522038';
      pen.lineCap='round';
      pen.lineWidth=4;
      pen.beginPath();
      pen.moveTo(eyeX-8,5);
      pen.quadraticCurveTo(eyeX,prayer>.8 ? 13 : -4,eyeX+8,5);
      pen.stroke();
    } else {
      stamp(pen,kit.eye,eyeX,3,24,28*(1-closed));
    }
  }
  const singing=kind===2 && !prayer && sin(beat*2.5)>.34;
  stamp(pen,kit.smiles[cheer>.15 || singing ? 1 : 0],0,18,35,35);
}

function poseToy(pen,kit,kind,beat,prayer,cheer) {
  const sway=sin(beat);
  const bounce=sin(beat*1.46);
  const lift=cheer*(.7+.3*sin(beat*5));
  if (kind===0) stamp(pen,kit.tail,-39,37,92,92,1,.38*sin(beat*1.74));
  stamp(pen,kit.bodies[kind],0,37,138,106);
  pen.save();
  pen.translate(3*sway,(kind===2?-7:-15)+3*bounce+6*prayer-6*lift);
  pen.rotate(.105*sway+.11*cheer*sin(beat*3));
  toyFace(pen,kit,kind,beat,prayer,cheer);
  pen.restore();
  if (kind===1) stamp(pen,kit.mail,0,47+2*bounce-8*lift,76,54,1,.095*sway);
  for (const side of [-1,1]) {
    pen.save();
    pen.scale(side,1);
    pen.translate(34,43);
    const wave=(kind===0 && side===-1) || (kind===2 && side===1);
    let tilt=kind===1 ? -1.72 : -1.25+.21*bounce;
    if (wave) tilt=1.22+.59*sin(beat*2.2);
    const greeting=.74+.6*sin(beat*5+side);
    if (kind!==1) tilt+=(greeting-tilt)*cheer;
    tilt+=(-1.24-tilt)*prayer;
    pen.rotate(tilt);
    stamp(pen,kit.paws[kind],0,kind===1?-7:-17,40,54);
    pen.restore();
  }
}

function makeToys() {
  return {
    ...plushAccessories(),
    heads:[0,1,2].map(toyHead), bodies:[0,1,2].map(toyBody),
    paws:[0,1,2].map(toyPaw), ears:[null,rabbitEar(1),rabbitEar(2)],
    eye:toyEye(), smiles:[toySmile(false),toySmile(true)]
  };
}
