const byId = id => document.getElementById(id);
const canvas = byId('scene');
const lake = byId('lake');
const cake = byId('gateau');
const digits = byId('digits');
const companions = document.querySelector('.companions');
const friendButtons = [...companions.children];
const stage = new BirthdayStage(canvas, cake, lake, digits);
const melody = byId('melody');
const sound = byId('sound');
const motion = byId('motion');
const screenButton = byId('screen');
const action = byId('action');
const read = byId('read');
const letterLabel = byId('letter-label');
const relightLabel = byId('relight-label');
const photo = byId('photo');
const note = byId('note');
const portrait = byId('portrait');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const recipient = `${dedication.age}岁的${dedication.name}`;
const portraitTitle = `${dedication.name}的${dedication.age}岁星愿夜`;
const intro = {
  heading: 'Happy Birthday',
  message: `${dedication.name}，${dedication.age}岁生日快乐！`,
  action: '许个愿吧', icon: 'wish', hint: '轻点小伙伴或夜空，放一朵烟花'
};
const wish = {
  heading: 'Make a Wish', message: '闭上眼睛，许个生日愿望吧',
  action: '吹灭蜡烛', icon: 'wind', hint: '许好愿，就轻轻点一下蜡烛吧'
};
const finale = {
  heading: 'Happy Birthday', message: dedication.wish,
  action: '打开生日信', icon: 'envelope', hint: '轻点相机，保存生日留影'
};
const state = {
  scene: intro, time: 0, start: 0, paused: reduced.matches, loaded: false, choice: null,
  frame: null, last: null, snap: false, lightAtBlow: 0, burstCount: 0
};

function control(button, label, icon) {
  button.title = label;
  button.setAttribute('aria-label', label);
  if (icon) button.querySelector('use').setAttribute('href','#'+icon);
}

function notice(text) {
  const element = document.querySelector('.notice');
  element.textContent = text;
  clearTimeout(notice.timeout);
  notice.timeout = setTimeout(() => { element.textContent = ''; }, 3500);
}

function syncMusic() {
  const on = !melody.paused;
  sound.setAttribute('aria-pressed', String(on));
  control(sound, on ? '暂停生日曲' : '播放生日曲');
}

function music(wanted) {
  state.choice = wanted;
  if (!wanted || document.hidden) {
    melody.pause();
  } else {
    melody.play().catch(error => {
      if (error.name === 'AbortError') return;
      state.choice = false;
      syncMusic();
      notice('暂时无法播放音乐，请轻点音符重试');
    });
  }
}

function firstTouch() {
  if (state.choice === null) music(true);
}

function frameState() {
  const elapsed = state.time - state.start;
  const frozen = state.snap;
  const age = state.scene === finale ? (frozen ? inscriptionEnd : elapsed) : -1;
  return {
    heading: state.scene.heading, message: state.scene.message,
    age,
    light: state.scene === wish ? (frozen ? 1 : smooth(0,1,elapsed)) : state.lightAtBlow*(1-smooth(0,.72,age)),
    still: state.paused
  };
}

function paint() {
  if (!state.loaded) return;
  stage.draw(state.time,frameState());
  for (const {index,originX,originY} of stage.friends.poses) {
    friendButtons[index].style.transform = `translate(${originX}px, ${originY}px) translate(-50%, -50%)`;
  }
}

function schedule() {
  cancelAnimationFrame(state.frame);
  state.last = null;
  if (state.loaded && !document.hidden && !state.paused && !note.open && !portrait.open) {
    state.frame = requestAnimationFrame(tick);
  }
}

function tick(now) {
  if (state.last === null) state.last = now;
  const delta = now - state.last;
  if (delta >= 1000 / 60 - .75) {
    state.time += min(.12,delta/1000);
    state.last = now;
    paint();
  }
  state.frame = requestAnimationFrame(tick);
}

function resize() {
  if (!state.loaded) return;
  const {clientWidth: width, clientHeight: height} = canvas;
  if (!width || !height) return;
  const density = min(window.devicePixelRatio || 1, 2.5, sqrt(3400000/(width*height)));
  const view = stage.view;
  if (view?.w===width && view.h===height && view.ratio===density && stage.backgroundSource===lake.currentSrc) return;
  stage.resize(width,height,density);
  stage.friends.places.forEach(({size},index)=>{
    const button = friendButtons[index];
    button.style.width = size*1.16+'px';
    button.style.height = size*1.24+'px';
  });
  companions.hidden = false;
  paint();
}

function refreshMotion() {
  control(motion,state.paused ? '播放动画' : '暂停动画',state.paused ? 'play' : 'pause');
  schedule();
}

function change(scene) {
  state.lightAtBlow = scene === finale ? frameState().light : 0;
  state.start = state.time;
  state.scene = scene;
  state.snap = state.paused;
  stage.bursts.length = 0;
  stage.friends.reset();
  stage.trail.length = 0;
  document.querySelector('h1').textContent = scene.heading;
  byId('message').textContent = scene.message;
  canvas.setAttribute('aria-label', scene===finale
    ? `烛光汇成一颗心，星光中浮现出「${dedication.name}」。`
    : `星光下的双层玫瑰生日蛋糕，点着数字为 ${dedication.age} 的金色蜡烛。轻点夜空会有烟花。`);
  byId('hint').textContent = scene.hint;
  action.querySelector('span').textContent = scene.action;
  action.querySelector('use').setAttribute('href','#'+scene.icon);
  const again = scene !== intro;
  letterLabel.hidden = again;
  relightLabel.hidden = !again;
  control(read, (again ? relightLabel : letterLabel).textContent,again ? 'again' : 'envelope');
  melody.volume = scene === wish ? .36 : .64;
  paint();
}

function openDialog(dialog) {
  dialog.showModal();
  dialog.querySelector('article')?.scrollTo(0,0);
  schedule();
}

function advance() {
  firstTouch();
  if (state.scene === finale) {
    openDialog(note);
  } else {
    change(state.scene === intro ? wish : finale);
  }
}

async function makePhoto() {
  if (!state.loaded || photo.disabled) return;
  photo.disabled = true;
  try {
    const frame = frameState();
    const early = frame.age>=0 && frame.age<inscriptionEnd;
    if (early) stage.draw(state.time,{...frame,age:inscriptionEnd,light:0});
    const snapshot = new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if (early) paint();
    const blob = await snapshot;
    if (!blob || note.open) return;
    const image = new Image();
    image.alt = portraitTitle + '生日留影';
    image.src = URL.createObjectURL(blob);
    portrait.querySelector('img')?.remove();
    portrait.prepend(image);
    portrait.querySelector('a').href=image.src;
    openDialog(portrait);
  } catch {
    notice('无法生成照片，可以用系统截屏留住这一刻');
  } finally {
    photo.disabled = false;
  }
}

function refreshScreen() {
  const active = document.fullscreenElement || document.webkitFullscreenElement;
  control(screenButton,active ? '退出全屏' : '进入全屏',active ? 'contract' : 'expand');
}

async function toggleScreen() {
  const root = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    }
  } catch {
    notice('当前浏览器不支持全屏，仍然可以许愿');
  }
}

function scenePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX-rect.left)*stage.view.w/rect.width,
    y: (event.clientY-rect.top)*stage.view.h/rect.height
  };
}

function handleTap(event) {
  if (!state.loaded) return;
  const {x: tapX,y: tapY} = scenePoint(event);
  if (state.scene !== finale && stage.hitsCake(tapX,tapY,state.time,state.paused)) {
    advance();
    return;
  }
  firstTouch();
  if (state.paused) stage.bursts.length = 0;
  stage.burst(tapX/stage.view.w,tapY/stage.view.h,state.time-(state.paused ? .81 : 0),.225,state.burstCount++%3);
  paint();
}

friendButtons.forEach((button,index)=>{
  button.addEventListener('click',()=>{
    firstTouch();
    stage.friends.celebrate(index,state.time,state.paused);
    paint();
  });
});
canvas.addEventListener('click', handleTap);
canvas.addEventListener('pointermove', event => {
  if (!state.loaded) return;
  const {x: pointerX,y: pointerY} = scenePoint(event);
  canvas.style.cursor = state.scene!==finale && stage.hitsCake(pointerX,pointerY,state.time,state.paused) ? 'pointer' : 'crosshair';
  if (state.paused || stage.trail.length>50) return;
  stage.trail.push({x:pointerX,y:pointerY,t:state.time,size:Math.random()*13+6});
});
action.addEventListener('click',advance);
read.addEventListener('click',()=>{
  if (state.scene === intro) {
    firstTouch();
    openDialog(note);
  } else {
    change(intro);
  }
});
sound.addEventListener('click',()=>music(!state.choice));
melody.addEventListener('play',syncMusic);
melody.addEventListener('pause',syncMusic);
motion.addEventListener('click',()=>{
  state.paused = !state.paused;
  if (!state.paused && state.snap) {
    state.start = state.time - inscriptionEnd;
    state.snap = false;
  }
  refreshMotion();
});
photo.addEventListener('click',makePhoto);
portrait.addEventListener('close',()=>{
  const link = portrait.querySelector('a');
  URL.revokeObjectURL(link.href);
  link.removeAttribute('href');
  portrait.querySelector('img')?.remove();
});
screenButton.hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
screenButton.addEventListener('click',toggleScreen);
for (const type of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(type,refreshScreen);
for (const dialog of [portrait,note]) {
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click', event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
  dialog.addEventListener('close',schedule);
}

document.title = '给' + recipient + ' · 星愿之夜';
document.querySelector('meta[name="description"]').content = intro.message + '许个愿，吹灭蜡烛，收下这份生日祝福。';
portrait.querySelector('a').download = portraitTitle + '.png';
byId('letter-heading').textContent = '写给' + recipient;
letterLabel.querySelector('bdi').textContent = dedication.name;
byId('my-wish').textContent = dedication.wish;
for (const line of dedication.letter) {
  const para = document.createElement('p');
  para.textContent = line;
  byId('prose').append(para);
}
document.addEventListener('keydown',event => {
  if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
  const key = event.key.toLowerCase();
  if (key === 'm') music(!state.choice);
  if (note.open || portrait.open) return;
  if (key === 'f' && !screenButton.hidden) toggleScreen();
  if (key === ' ' && !event.target.closest('button,a')) {
    event.preventDefault();
    advance();
  }
  if (key === 'escape' && !document.fullscreenElement && state.scene!==intro) change(intro);
});
document.addEventListener('visibilitychange',()=>{
  if (state.choice) music(true);
  schedule();
});
reduced.addEventListener?.('change',event=>{
  if (event.matches!==state.paused) motion.click();
});
window.addEventListener('resize',resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
lake.addEventListener('load',resize);
window.addEventListener('pagehide',()=>{ melody.pause(); cancelAnimationFrame(state.frame); });
window.addEventListener('pageshow',event=>{
  if (!event.persisted) return;
  if (state.choice) music(true);
  schedule();
});

change(intro);
refreshMotion();
Promise.all([
  cake.decode(),digits.decode(),lake.decode(),
  document.fonts.load('72px "Great Vibes"'),
  document.fonts.load('20px "WenKai"')
]).then(()=>{
  state.loaded=true;
  resize();
  document.body.classList.add('painted');
  schedule();
}).catch(()=>{
  notice('资源加载失败，请使用浏览器重新打开完整的生日网页');
});
