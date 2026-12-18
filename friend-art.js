function friendPart(width,height,draw) {
  const ink='#753747';
  const scale=3;
  return surface(width*scale,height*scale,pen=>{
    pen.scale(scale,scale);
    pen.translate(width/2,height/2);
    pen.lineCap=pen.lineJoin='round';
    function path(outline,fill,edge=ink,weight=2.6) {
      const curve=typeof outline==='string' ? new Path2D(outline) : outline;
      if (fill) {
        pen.fillStyle=fill;
        pen.fill(curve);
      }
      if (edge) {
        pen.strokeStyle=edge;
        pen.lineWidth=weight;
        pen.stroke(curve);
      }
    }
    function oval(left,top,wide,tall,fill,edge=null,weight) {
      const curve=new Path2D();
      curve.ellipse(left,top,wide,tall,0,0,tau);
      path(curve,fill,edge,weight);
    }
    function wash(left,top,radius,light,mid,dark) {
      const color=pen.createRadialGradient(left,top,0,left,top,radius);
      color.addColorStop(0,light);
      color.addColorStop(.72,mid);
      color.addColorStop(1,dark);
      return color;
    }
    draw({pen,path,oval,wash,ink});
  });
}

function drawRibbon(white) {
  return friendPart(100,62,({pen,path,oval,wash})=>{
    const tones=white ? ['#fffef1','#ffebef','#dfa2c4'] : ['#ff988b','#f83f66','#c8164d'];
    const edge=white ? '#ae5473' : '#95193e';
    for (const side of [-1,1]) {
      pen.save();
      pen.scale(side,1);
      path('M5-7C35-33 44-28 43-2C42 25 36 27 5 8Z',wash(31,-15,38,...tones),edge);
      path('M8-4Q28-12 26-1Q25 7 8 4',white?'#efb8ca':'#ca174d',edge,1.8);
      path('M21-14Q36-24 37-12',null,white?'#fffef6':'#ffc4bb',3.5);
      pen.restore();
    }
    oval(0,0,12,12,wash(-4,-5,18,...tones),edge,2.4);
    if (white) oval(0,0,7,7,wash(-2,-3,10,'#fff5ba','#ffbe5d','#e37060'),edge,1.5);
    oval(-3,-4,3,2.5,'#fffbd9');
  });
}

function friendHead(kind) {
  return friendPart(156,122,({path,oval,wash,pen,ink})=>{
    const cream=wash(-12,-25,74,'#fffef3','#fff8eb','#f4bac2');
    if (kind===0) {
      path('M-53-16Q-60-58-48-53Q-40-53-22-43Q-2-47 20-43Q49-60 52-50Q56-44 52-16C69 24 49 43 0 43S-69 24-53-16Z',cream);
      path('M-50-31Q-51-50-45-48L-30-42M-50-11Q-54-4-53 4',null,'#fff',4);
      for (const side of [-1,1]) {
        pen.save();
        pen.scale(side,1);
        path('M47 4Q58-2 70 0M48 13Q57 11 67 14M45 21Q57 23 64 29',null,'#552638',3.5);
        pen.restore();
      }
    } else if (kind===1) {
      path('M-50 0Q-49-37-11-41Q-19-52-6-46Q-8-57 6-46Q17-50 13-41Q49-36 50 0C55 27 31 42 0 41C-31 42-55 27-50 0Z',
        wash(-14,-24,68,'#fff7df','#ffdfb7','#df986e'),'#81423d');
      path('M-39-16Q-34-27-21-32M-16-34L-14-35',null,'#fff8e2',4);
      path('M-43-4l4-4m2 4 2-2M38-12l3 4m-7-3 1 2M-33 27l4 2m0-4 3 2M24 30l4-2',null,'#d38a64',2.2);
      oval(0,17,20,15,'#fff2d9');
    } else {
      path('M-56-1Q-52-48 0-47Q52-49 56-2C62 31 40 43 0 43C-43 43-62 29-56-1Z',
        wash(-16,-29,81,'#ffd8d6','#ff8eae','#de437a'));
      path('M-49-10Q-46-20-39-25M-51-3V0',null,'#ffdfd9',4);
      path('M-44 11C-44-6-25-10 0-10C25-10 44-6 44 11C44 30 27 38 0 38S-44 30-44 11Z',cream,'#b43c6d',2.2);
    }
    for (const side of [-1,1]) {
      const cheek=side*[36,32,31][kind];
      oval(cheek,17,14,10,wash(cheek,17,13,'#ff657faf','#ff879a77','#ff9eac00'));
      path('M'+(cheek-5)+' 18l2-3m4 4 2-3',null,'#ef7783',1.6);
      oval(cheek-4,14,2,1.4,'#fff3e3');
    }
    if (kind===1) {
      path('M0 14V19Q-5 26-10 20M0 19Q5 26 10 20',null,ink,2.5);
      path('M0 16C-20 5 20 5 0 16Z','#ee8985',ink,2);
    } else {
      oval(0,kind===0?17:13,kind===0?7:5.5,4.6,wash(-2,11,11,'#fff39b','#ffbf37','#eb7c2f'),'#974629',1.9);
      if (kind===2) path('M-6 21Q0 28 6 21',null,ink,2.3);
    }
  });
}

function floppyEar(pink) {
  return friendPart(68,116,({path,wash})=>{
    if (pink) {
      path('M-14-44C14-47 31-10 20 36C16 56-12 58-17 38Q-27 8-14-44Z',
        wash(11,-18,70,'#ffcdc8','#ff8cae','#db4276'));
      path('M13-16Q21-3 18 16',null,'#ffd9d6',4);
      path('M-14-10Q-1 1-4 33',null,'#ed638b',4);
    } else {
      path('M-13-46C24-58 26-7 20 20C8 78-23 55-20 28Q-20-14-13-46Z',
        wash(7,-13,64,'#fff5d8','#ffdbac','#da9069'),'#85473f');
      path('M-9-11C6-12 4 37-10 38Q-22 36-9-11Z','#f1a18b',null);
      path('M17-11Q19 0 15 15M13 20L12 23',null,'#fff2cc',3.5);
    }
  });
}

function friendDress(kind) {
  return friendPart(106,84,({pen,path,oval,wash,ink})=>{
    if (kind===1) {
      oval(0,0,37,37,wash(-4,-13,51,'#fff6d8','#ffdbb2','#d88b69'),'#83433b',2.6);
      oval(0,8,23,24,'#fff2dc');
      path('M-13 14l4 2m7 4 5-1M9 15l3-2',null,'#eaba8e',2);
    } else if (kind===0) {
      path('M-24-30Q-38-16-39 22Q-2 36 39 22Q38-17 23-30Z',
        wash(-12,-22,60,'#ff8d89','#f73461','#b11947'));
      path('M-34 17Q0 27 34 17',null,'#ffaca0',3);
      path('M-17-24Q0 11 17-24','#fff7dc',ink,2.2);
      oval(0,-4,4,4,'#ffcd68',ink,1.6);
      path('M-25-6Q-28 1-28 8',null,'#ff9d88',3);
    } else {
      path('M-26-26Q-24-4-43 20Q-40 37-28 30Q-16 42-8 33Q0 43 9 33Q20 42 28 30Q42 37 44 19L25-26Z','#fff1e5');
      path('M-25-28Q-20-2-45 18Q-9 34 45 18Q20-3 25-28Z',
        wash(-13,-17,55,'#ffe2dc','#ff95af','#de4879'));
      path('M-18 5L-27 19M-6 8L-8 23M6 8L8 23M18 5L27 19',null,'#ce4676',2);
      path('M-28-29H28L35 1Q25 11 17 4Q10 14 0 7Q-10 14-17 4Q-25 11-35 1Z','#fff6e5','#aa4d6b',2);
      for (const side of [-1,1]) {
        pen.save();
        pen.scale(side,1);
        path('M0-7C22-26 22 8 0-1Z','#f86a93','#ac3a61',2);
        pen.restore();
      }
      oval(0,-4,6,6,'#ffd866',ink,1.8);
      oval(-1,-6,2,2,'#fff8bf');
    }
  });
}

function friendLimb(kind,foot) {
  return friendPart(52,66,({path,oval,wash,ink})=>{
    const fur=kind===1 ? wash(-3,-6,34,'#fff5d7','#ffdcaf','#d88966')
      : wash(-5,-5,34,'#fffef1','#fff6ec','#efb3b6');
    if (foot) {
      if (kind===1) {
        oval(0,0,18,21,fur,'#82403a',2.6);
        oval(0,5,9,7,'#ee9c85');
        oval(-5,-7,3.6,4,'#ee9c85');
        oval(5,-7,3.6,4,'#ee9c85');
      } else {
        path('M-14-23H13Q14-12 18 0C22 21-17 21-16 5Z',fur);
        if (kind===2) {
          path('M-15 0Q2 4 18-4C30 12-8 24-16 9Z','#ff86a3',ink,2.4);
          path('M7 4L13 2',null,'#fff8e4',3);
        }
      }
    } else {
      path('M-11 18Q-12 6-15 2C-26-29 15-34 14-6Q15 9 10 19Q0 27-11 18Z',fur);
      if (kind!==1) path('M-14 7Q0 12 14 7Q17 29 0 27Q-16 27-14 7Z',kind===0?'#f64763':'#ffafc3',ink,2);
      path('M-10-10L-8-13',null,'#fff',3);
    }
  });
}

function friendIllustrations() {
  const kinds=[0,1,2];
  return {
    heads:kinds.map(friendHead), ears:[null,floppyEar(false),floppyEar(true)],
    dresses:kinds.map(friendDress), ribbons:[drawRibbon(false),null,drawRibbon(true)],
    paws:kinds.map(kind=>friendLimb(kind,false)), feet:kinds.map(kind=>friendLimb(kind,true)),
    eye:friendPart(20,24,({oval,wash})=>{
      oval(0,0,6.3,8.4,wash(-1,-4,12,'#271424','#482131','#aa4f38'),'#421c2d',1.6);
      oval(-2,-3.5,2.4,2.6,'#fffbee');
      oval(2,3,1.3,1.3,'#ffca97');
    })
  };
}
