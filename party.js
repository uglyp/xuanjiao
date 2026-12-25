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
const header = document.querySelector('header');
const mark = header.querySelector('.mark');
const nav = header.querySelector('nav');
const footer = document.querySelector('footer');
const photo = byId('photo');
const note = byId('note');
const editor = byId('editor');
const portrait = byId('portrait');
const snapshot = byId('snapshot');
const savePhoto = portrait.querySelector('a');
const sharePhoto = byId('share-photo');
const photoHint = portrait.querySelector('.hint');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const intro = {
  heading: 'Happy Birthday',
  action: '许个愿吧', icon: 'wish', hint: '轻点小伙伴或夜空，放一朵烟花',
  short: '读信', sideIcon: 'envelope'
};
const wish = {
  heading: 'Make a Wish', message: '闭上眼睛，许个生日愿望吧',
  action: '吹灭蜡烛', icon: 'wind', hint: '许好愿，轻点蜡烛或横划烛火',
  side: '返回首页', short: '返回', sideIcon: 'again'
};
const finale = {
  heading: 'Happy Birthday',
  action: '打开生日信', icon: 'envelope', hint: '轻点相机，保存生日留影',
  side: '重新点燃', short: '重来', sideIcon: 'again'
};
const state = {
  scene: intro, time: 0, start: 0, paused: reduced.matches, loaded: false, choice: null,
  frame: null, last: null, snap: false, lightAtBlow: 0, burstCount: 0, wind: 1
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
    still: state.paused, wind: state.wind
  };
}

function paint() {
  if (!stage.view) return;
  stage.draw(state.time,frameState());
  for (const {index,originX,originY} of stage.friends.poses) {
    friendButtons[index].style.transform = `translate(${originX}px, ${originY}px) translate(-50%, -50%)`;
  }
}

function schedule() {
  cancelAnimationFrame(state.frame);
  state.last = null;
  if (stage.view && !document.hidden && !state.paused && !document.querySelector('dialog[open]')) {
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
  // 按实际控件边界为刘海、底部手势区和文字缩放留出空间。
  const top = header.offsetTop + header.offsetHeight;
  const bottom = height - footer.offsetTop;
  const edge = max(mark.getBoundingClientRect().right,width-nav.getBoundingClientRect().left);
  if (view?.w===width && view.h===height && view.ratio===density &&
      view.top===top && view.bottom===bottom && view.edge===edge && stage.backgroundSource===lake.currentSrc) return;
  stage.resize(width,height,density,{top,bottom,edge});
  if (!view) {
    photo.disabled = false;
    document.body.classList.add('painted');
    schedule();
  }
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

function change(scene,wind=1) {
  state.wind = wind;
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
  canvas.classList.toggle('wishing',scene === wish);
  read.querySelector('.wide').textContent = scene.side;
  read.querySelector('.short').textContent = scene.short;
  control(read,scene.side,scene.sideIcon);
  read.setAttribute('aria-haspopup',scene===intro ? 'dialog' : 'false');
  action.setAttribute('aria-haspopup',scene===finale ? 'dialog' : 'false');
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

let photoFile;

function clearPhoto() {
  if (savePhoto.hasAttribute('href')) URL.revokeObjectURL(savePhoto.href);
  savePhoto.removeAttribute('href');
  snapshot.removeAttribute('src');
  photoFile = null;
}

function prepareShare(blob) {
  sharePhoto.hidden = true;
  if (!navigator.share || !navigator.canShare || !window.File) return;
  try {
    const file = new File([blob],savePhoto.download,{type:blob.type});
    if (navigator.canShare({files:[file]})) {
      photoFile = file;
      sharePhoto.hidden = false;
    }
  } catch {
    // 部分内置浏览器不支持文件分享，保留保存和长按入口。
  }
}

async function makePhoto() {
  if (!stage.view || photo.hasAttribute('aria-busy')) return;
  photo.setAttribute('aria-busy','true');
  const scene = state.scene;
  const card = dedication;
  const current = () => !note.open && !editor.open && state.scene===scene && card===dedication;
  try {
    const capture = stage.photo(state.time,frameState(),scene===intro ? dedication.wish : intro.message);
    paint();
    const blob = await capture;
    if (!blob) throw new Error('照片生成失败');
    if (!current()) return;
    snapshot.src = savePhoto.href = URL.createObjectURL(blob);
    await snapshot.decode();
    if (!current()) return clearPhoto();
    prepareShare(blob);
    photoHint.textContent = '也可以长按图片保存';
    photoHint.classList.remove('error');
    openDialog(portrait);
  } catch {
    paint();
    clearPhoto();
    notice('无法生成照片，可以用系统截屏留住这一刻');
  } finally {
    photo.removeAttribute('aria-busy');
  }
}

sharePhoto.addEventListener('click',async ()=>{
  if (!photoFile) return;
  try {
    await navigator.share({files:[photoFile]});
  } catch (error) {
    if (error.name==='AbortError') return;
    photoHint.classList.add('error');
    photoHint.textContent = '分享失败，请先保存照片';
  }
});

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
  if (!stage.view) return;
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
// 横划和轻点共用画布。拖动结束后忽略浏览器补发的点击，避免再放一次烟花。
let swipe = null;
let dragged = false;
canvas.addEventListener('pointerdown',event=>{
  if (!event.isPrimary || event.button!==0) return;
  dragged = false;
  if (!stage.view || state.scene!==wish) return;
  swipe = {id:event.pointerId, start:scenePoint(event)};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('lostpointercapture',event=>{
  if (swipe?.id===event.pointerId) swipe = null;
});
canvas.addEventListener('pointerup',event=>{
  if (swipe?.id!==event.pointerId) return;
  const {start} = swipe;
  swipe = null;
  const end = scenePoint(event);
  const dx = end.x-start.x, dy = end.y-start.y;
  dragged = Math.hypot(dx,dy)>12;
  if (state.scene!==wish || abs(dx)<32 || abs(dx)<abs(dy)) return;
  if (stage.crossesFlame(start,end,state.time,state.paused)) {
    firstTouch();
    change(finale,Math.sign(dx));
  }
});
canvas.addEventListener('click',event=>{
  if (!dragged) handleTap(event);
});
canvas.addEventListener('pointermove', event => {
  if (!stage.view) return;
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
portrait.addEventListener('close',clearPhoto);
screenButton.hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
screenButton.addEventListener('click',toggleScreen);
for (const type of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(type,refreshScreen);
for (const dialog of [portrait,note,editor]) {
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click', event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
  dialog.addEventListener('close',schedule);
}

function applyCard(card) {
  const ageChanged = card.age!==dedication.age;
  dedication = card;
  intro.message = birthdayGreeting(card);
  intro.side = '给' + card.name + '的信';
  finale.message = card.wish;
  const recipient = `${card.age}岁的${card.name}`;
  const portraitTitle = `${card.name}的${card.age}岁星愿夜`;
  document.title = '给' + recipient + ' · 星愿之夜';
  document.querySelector('meta[name="description"]').content = intro.message + '许个愿，吹灭蜡烛，收下这份生日祝福。';
  savePhoto.download = portraitTitle + '.png';
  snapshot.alt = portraitTitle + '生日留影';
  byId('letter-heading').textContent = '写给' + recipient;
  byId('my-wish').textContent = card.wish;
  stage.signed = false;
  stage.text.clear();
  if (ageChanged && stage.view) stage.prepareCake();
  change(intro);
}

setupEditor(editor,applyCard);
for (const line of defaults.letter) {
  const para = document.createElement('p');
  para.textContent = line;
  byId('prose').append(para);
}
document.addEventListener('keydown',event => {
  if (editor.open || event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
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
if (window.ResizeObserver) {
  const observer = new ResizeObserver(resize);
  for (const element of [canvas,header,mark,nav,footer]) observer.observe(element);
}
lake.addEventListener('load',resize);
window.addEventListener('pagehide',()=>{ melody.pause(); cancelAnimationFrame(state.frame); });
window.addEventListener('pageshow',event=>{
  if (!event.persisted) return;
  if (state.choice) music(true);
  schedule();
});

applyCard(dedication);
refreshMotion();
// 字体和湖景可以晚于首帧就绪，弱网时先用系统字体和星空底色。
Promise.allSettled([
  document.fonts.load('72px "Great Vibes"'),
  document.fonts.load('20px "WenKai"')
]).then(()=>{
  if (!stage.view) return;
  stage.text.clear();
  stage.signed = false;
  paint();
});

Promise.all([cake.decode(),digits.decode()]).then(()=>{
  state.loaded = true;
  resize();
}).catch(()=>{
  notice('蛋糕图片加载失败，请刷新页面重试');
});
