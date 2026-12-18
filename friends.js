function friendCharm(index) {
  const paths = [
    'M0 24C-53-9-16-36 0-16C16-36 53-9 0 24Z',
    'M-4-22Q0-31 4-22L10-10 23-8Q31-7 25-1L15 9 17 22Q18 29 11 25L0 19-11 25Q-18 29-17 22L-15 9-25-1Q-31-7-23-8L-10-10Z',
    'M0 0 C-7-6-20-22-5-26L0-21 5-26C20-22 7-6 0 0Z'
  ];
  const colors = ['#ff426f','#ffbf38','#ff92bb'];
  return surface(64,64,pen=>{
    pen.translate(32,32);
    const path=new Path2D(paths[index]);
    const shine=pen.createRadialGradient(-5,-10,0,0,0,28);
    shine.addColorStop(0,'#fff6d9');
    shine.addColorStop(.74,colors[index]);
    shine.addColorStop(1,index===1 ? '#f68d37' : '#eb3362');
    pen.fillStyle=shine;
    pen.strokeStyle='#fff5c9';
    pen.lineWidth=2.5;
    pen.lineJoin='round';
    const petals=index===2 ? 5 : 1;
    for (let petal=0;petal<petals;petal++) {
      pen.fill(path);
      pen.stroke(path);
      pen.rotate(tau/petals);
    }
    if (index===2) {
      pen.fillStyle='#ffbe38';
      pen.beginPath();
      pen.arc(0,0,6,0,tau);
      pen.fill();
    }
  });
}

function relay(time) {
  const order=[0,1,2,1];
  const turn=modulo(time/2.25,order.length);
  const pass=Math.floor(turn);
  const beat=turn-pass;
  const from=order[pass];
  const to=order[(pass+1)%order.length];
  const flight=clamp((beat-.54)/.46);
  return {from,to,flight,beat,look:from+(to-from)*flight};
}

function friendPose(place,index,time,stage,pass,sinceTap) {
  const {x:left,y:top,size}=place;
  const {age,light}=stage;
  const wish=age<0 ? light : 1-smooth(0,.42,age);
  const elapsed=age-index*.16;
  const since=min(sinceTap,elapsed>=0 ? elapsed : Infinity);
  const jumpTime=clamp(since/.84);
  const jump=4*jumpTime*(1-jumpTime);
  const cheer=smooth(0,.17,since)*(1-smooth(.59,1.16,since));
  const awake=1-wish;
  const phase=time*[2.18,2.94,1.92][index]+index*1.37;
  const look=(pass.look-index)*.5*awake;
  const sway=sin(phase)*(.18+.82*awake);
  const bob=cos(phase*1.4);
  const catching=index===pass.to ? smooth(.33,.96,pass.flight) : 0;
  const holding=index===pass.from ? 1-smooth(.04,.24,pass.beat) : 0;
  const toss=index===pass.from ? smooth(.31,.56,pass.beat)*(1-smooth(.56,.76,pass.beat)) : 0;
  const reach=(catching+holding+toss)*awake;
  const lean=.052*sway+.061*look+(1-index)*.028+.18*jump*sin(phase*2);
  const hop=jump*[.24,.32,.21][index]+awake*(.014+.017*bob+(index===2 ? .034*sin(phase) : 0));
  const unit=size/172;
  const originX=left+size*(.032*sway+.023*look);
  const originY=top-size*hop;
  const shoulder=31+3*bob-4*reach;
  const insideAngle=1.95+.15*sway-.81*reach;
  const palmX=index===1 ? 0 : (1-index)*(32+23*sin(insideAngle));
  const palmY=index===1 ? shoulder-3-10*reach : shoulder-22*cos(insideAngle)-19;
  const starX=originX+unit*(palmX*cos(lean)-palmY*sin(lean));
  const starY=originY+unit*(palmX*sin(lean)+palmY*cos(lean));
  return {index,phase,sway,bob,wish,cheer,jump,lean,look,reach,shoulder,insideAngle,
    unit,originX,originY,starX,starY,since};
}

function friendExpression(pen,art,pose,time) {
  const {index,phase,wish,sway,look,bob,cheer,reach,jump}=pose;
  pen.save();
  pen.translate(3*sway+4*look,-22+3*bob+8*wish-5*reach);
  pen.rotate(.117*sway+.115*look-.065*(1-index)*wish);
  if (index>0) {
    const pink=index===2;
    for (const side of [-1,1]) {
      pen.save();
      pen.translate(side*36,-25);
      pen.scale(side,1);
      const flap=sin(phase*1.6+side*.64)*(.105+.13*cheer)+.46*jump+.16*reach;
      pen.rotate((pink ? -.97 : -.31)-flap+.23*wish);
      stamp(pen,art.ears[index],0,pink?24:36,pink?61:68,pink?81:115);
      pen.restore();
    }
  }
  stamp(pen,art.heads[index],0,0,156,122);
  if (index!==1) {
    const tilt=.065*sin(phase*1.5)+.14*cheer*cos(phase*3);
    if (index===0) stamp(pen,art.ribbons[index],31,-33,76,47,1,.31+tilt);
    else stamp(pen,art.ribbons[index],-4,-40,98,62,1,-.08+tilt);
  }
  const blink=1-smooth(.015,.115,abs(modulo(time+index*1.19,3.89+.46*index)-2.14));
  for (const side of [-1,1]) {
    const close=max(blink,wish,cheer*(index===1 || side===index-1 ? 1 : 0));
    const eyeX=side*[26,21,22][index]+look*2.6;
    const eyeY=[6,2,8][index]-reach*2.5;
    if (close>.78) {
      pen.beginPath();
      pen.moveTo(eyeX-6,eyeY);
      pen.quadraticCurveTo(eyeX,eyeY+(cheer>.6?-7:6),eyeX+6,eyeY);
      pen.strokeStyle='#532335';
      pen.lineWidth=3.5;
      pen.lineCap='round';
      pen.stroke();
    } else {
      stamp(pen,art.eye,eyeX,eyeY,19,22*(1-close));
    }
  }
  pen.restore();
}

function paintFriend(pen,art,pose,time) {
  const {index,unit,originX,originY,lean,phase,sway,bob,wish,reach,jump,cheer,shoulder,insideAngle}=pose;
  pen.save();
  pen.translate(originX,originY);
  pen.scale(unit,unit);
  pen.rotate(lean);
  for (const side of [-1,1]) {
    pen.save();
    pen.scale(side,1);
    const kick=(index===2 ? .77 : .29)*max(0,side*sway)+.53*jump;
    const seated=index===1;
    pen.translate(seated ? 29 : 17,seated ? 61 : 67);
    pen.rotate(seated ? .42+.16*bob+.5*jump : -kick);
    stamp(pen,art.feet[index],seated ? 0 : 14*kick,seated ? 0 : -4*kick,52,66);
    pen.restore();
  }
  if (index===2) stamp(pen,art.dresses[index],0,31-5*jump,111,67,1,-.19*sway+.2*jump);
  else stamp(pen,art.dresses[index],0,38,106,84,1,-.05*sway);
  friendExpression(pen,art,pose,time);
  for (const side of [-1,1]) {
    const wave=.97+.65*sin(phase*2.63+side)+.31*sway;
    let angle=insideAngle;
    if (index===1) angle=-1.18+.37*sin(phase*1.8)+.73*reach;
    else if (side===index-1) angle=index===0 ? wave : 1.83+.75*sway;
    angle+=(wave-angle)*cheer;
    angle+=(-1.32-angle)*wish;
    pen.save();
    pen.scale(side,1);
    pen.translate((index===1?28:32)-5*wish,shoulder+7*wish);
    pen.rotate(angle);
    stamp(pen,art.paws[index],0,-17,47,60);
    pen.restore();
  }
  pen.restore();
}

class BirthdayFriends {
  constructor() {
    this.art=friendIllustrations();
    this.charms=[0,1,2].map(friendCharm);
    this.reset();
  }

  reset() {
    this.taps=[-Infinity,-Infinity,-Infinity];
  }

  celebrate(index,time,paused) {
    if (paused) this.reset();
    this.taps[index]=time-(paused ? .39 : 0);
  }

  resize({w:width,x:center,y:top,size,depth}) {
    const narrow=1-smooth(1.18,1.88,width/size);
    const sides=min(size*.42,width*.26);
    const front=min(size*.348,width*.273);
    const distance=min(size*.605,width*.5-sides*.625);
    const base=top+size;
    this.places=[
      {x:center-distance,y:base+size*(.048+.066*narrow)-sides*.5,size:sides},
      {x:center-size*.023,y:base+depth-front*.5,size:front},
      {x:center+distance,y:base-size*(.074-.055*narrow)-sides*.5,size:sides}
    ];
  }
  shower(pen,sky,{index,originX,originY,since},size) {
    if (since<0 || since>=1.8) return;
    const progress=since/1.8;
    const opacity=1-smooth(.39,1,progress);
    const radius=size*(1-(1-progress)**4);
    const margin=radius*1.1+size*.19+4;
    const centerX=max(margin,min(originX,sky.view.w-margin));
    for (let ray=0;ray<13;ray++) {
      const angle=(ray/12-.5)*3.46;
      const range=radius*(.87+.23*cos(ray*3));
      const sparkX=centerX+sin(angle)*range;
      const sparkY=originY-size*.19-cos(angle)*range+size*progress**2*.77;
      const diameter=size*(.09+.095*sin(ray*7)**2)*opacity;
      stamp(pen,sky.gold,sparkX,sparkY,diameter*2,diameter*2,.7*opacity);
      stamp(pen,ray%2 ? sky.star : this.charms[index],sparkX,sparkY,diameter,diameter,opacity,angle*.4);
    }
  }

  starlight(pen,sky,time) {
    pen.save();
    pen.globalCompositeOperation='lighter';
    const [left,front,right]=this.places;
    const base=front.y+front.size*.45;
    for (const side of [left,right]) {
      const rise=base-side.y-side.size*.45;
      const span=side.x-front.x;
      for (let point=0;point<82;point++) {
        const progress=modulo(point*.618+time*.15,1);
        const angle=progress*Math.PI*.5;
        const drift=cos(point*45+time*1.7);
        const horizontal=front.x+span*sin(angle);
        const vertical=base-rise*(1-cos(angle))+front.size*drift*(.018+.047*sin(point*3)**6);
        const glow=.45+.35*sin(time*2.34+point);
        const diameter=front.size*(.03+.046*glow);
        stamp(pen,sky.warm,horizontal,vertical,diameter,diameter*.8,glow*.64);
        if (point%11===0) stamp(pen,sky.star,horizontal,vertical,diameter,diameter*1.3,glow);
      }
    }
    for (const {x,y,size} of this.places) {
      const foot=y+size*.45;
      stamp(pen,sky.rose,x,foot,size*1.57,size*.49,.75);
      stamp(pen,sky.warm,x,foot,size*1.24,size*.18,.88);
      for (let point=0;point<16;point++) {
        const angle=time*.59+point*2.4;
        const glow=.53+.47*cos(point*31+time*2.8);
        const diameter=size*(.023+glow*.038);
        stamp(pen,sky.star,x+.46*size*sin(angle),foot+size*.067*cos(angle*3),diameter,diameter,glow);
      }
    }
    pen.restore();
  }

  passStar(pen,sky,poses,pass,time) {
    const {from,to,flight}=pass;
    const opacity=1-poses[0].wish;
    if (opacity<=0) return;
    const begin=poses[from], end=poses[to];
    const size=this.places[1].size;
    const diameter=size*(.232+.03*sin(time*4));
    for (let point=11;point>=0;point--) {
      const progress=flight-.023*point;
      if (progress<0) continue;
      const left=begin.starX+(end.starX-begin.starX)*progress;
      const top=begin.starY+(end.starY-begin.starY)*progress-size*.54*4*progress*(1-progress);
      if (point) {
        const glow=opacity*sin(Math.PI*flight)*(1-point/12);
        stamp(pen,sky.warm,left,top,diameter*.84,diameter*.7,glow);
        stamp(pen,sky.star,left,top,diameter*.27,diameter*.35,glow);
      } else {
        pen.globalCompositeOperation='lighter';
        stamp(pen,sky.gold,left,top,diameter*2.4,diameter*2.4,opacity*.75);
        pen.globalCompositeOperation='source-over';
        stamp(pen,this.charms[1],left,top,diameter,diameter,opacity,.24*sin(time*4)+tau*flight);
      }
    }
  }

  draw(pen,time,stage,sky) {
    const pass=relay(time);
    this.poses=this.places.map((place,index)=>friendPose(place,index,time,stage,pass,time-this.taps[index]));
    this.starlight(pen,sky,time);
    for (const pose of this.poses) {
      const {index,originX,originY}=pose;
      const {size}=this.places[index];
      stamp(pen,sky.inkShade,originX,originY,size*1.38,size*1.43,.59);
      paintFriend(pen,this.art,pose,time);
    }
    this.passStar(pen,sky,this.poses,pass,time);
    for (const pose of this.poses) {
      this.shower(pen,sky,pose,this.places[pose.index].size);
    }
  }
}
