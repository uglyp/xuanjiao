const { spawn, spawnSync } = require('node:child_process');
const { mkdirSync, writeFileSync, existsSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { once } = require('node:events');
const puppeteer = require('puppeteer-core');
const build = require('./build.cjs');

const project = resolve(__dirname, '..');
const output = join(project, 'dist');
const preview = process.argv.includes('--preview');
const rate = 30;
const seconds = 21;
const browserPath = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome','/usr/bin/chromium'
].find(path => path && existsSync(path));

function encoder() {
  return spawn('ffmpeg', [
    '-hide_banner','-loglevel','error','-y',
    '-framerate', String(rate), '-f','image2pipe','-c:v','mjpeg','-i','pipe:0',
    '-i',join(project,'assets/serenade.mp3'),'-t',String(seconds),
    '-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v','libx264','-threads','5','-preset','fast','-crf','17','-maxrate','6800k','-bufsize','10M',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-g','60',
    '-af','afade=t=in:d=0.12,afade=t=out:st=18.4:d=2.6',
    '-c:a','aac','-b:a','192k','-movflags','+faststart',
    '-metadata','title=生日快乐 · 星愿之夜',
    join(output,'星愿之夜.mp4')
  ], { stdio: ['pipe','ignore','inherit'] });
}

async function prepare(page) {
  await page.setViewport({width:432,height:768,deviceScaleFactor:1});
  const url = pathToFileURL(build(true));
  url.search = process.argv.find(arg=>arg.startsWith('?')) || '';
  await page.goto(url.href,{waitUntil:'load'});
  await page.waitForFunction('state.loaded');
  await page.evaluate(()=>{
    cancelAnimationFrame(state.frame);
    stage.resize(432,768,2.5);
    const caption = (lines, opacity)=>{
      const pen = stage.c;
      pen.save();
      pen.globalAlpha = opacity;
      pen.fillStyle = '#ffe7ca';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.shadowColor = '#ffada16a';
      pen.shadowBlur = 8;
      pen.font = '18px "WenKai",serif';
      lines.forEach((line, index)=>pen.fillText(line,216,672+index*34,387));
      stamp(pen,stage.star,216,640,9,12,opacity);
      pen.restore();
    };
    window.renderFrame = (time, format)=>{
      const clock = time+.05;
      const wishing = smooth(5.4,6.5,time)*(1-smooth(10.2,11.4,time));
      const age = time-10.75;
      const scene = time<5.9 ? intro : (time<11.1 ? wish : finale);
      stage.draw(clock,{...scene,light:wishing,age,still:false});
      if (time < 5.82) {
        caption(['生日蛋糕准备好了','许个愿吧'],1-smooth(5.05,5.82,time));
      } else if (time<10.93) {
        caption(['数到三，一起吹灭蜡烛吧',time<8.49?'三':time<9.24?'二':time<9.99?'一':'呼……'],
          smooth(5.82,6.61,time)*(1-smooth(10.4,10.93,time)));
      } else if (time<16.1) {
        caption(['愿你今天许下的愿望','都能一一实现'],smooth(11.32,12.3,time)*(1-smooth(15.39,16.1,time)));
      } else {
        caption([intro.message,'祝你新的一岁，天天开心！'],smooth(16.1,16.93,time));
      }
      return canvas.toDataURL('image/'+format,.957).split(',')[1];
    };
  });
}

async function run() {
  mkdirSync(output,{recursive:true});
  if (!preview && spawnSync('ffmpeg',['-version']).status !== 0) throw new Error('请安装 FFmpeg');
  if (!browserPath) throw new Error('请用 CHROME_PATH 指定浏览器路径');
  const browser = await puppeteer.launch({executablePath:browserPath, headless:true, args:['--disable-background-networking','--no-first-run','--disable-sync']});
  let stream;
  try {
    const page = await browser.newPage();
    await prepare(page);
    const sample = async (time, format='jpeg') => Buffer.from(await page.evaluate((moment, type)=>window.renderFrame(moment,type),time,format),'base64');
    if (preview) {
      for (const moment of [0, 5.1, 6.9, 9.4, 11.45, 12.2, 13.36, 15.18, 17.7, 20.9]) {
        writeFileSync(join(output,'预览-'+moment+'.jpg'),await sample(moment));
      }
      return;
    }
    writeFileSync(join(output,'星愿夜封面.png'),await sample(0,'png'));
    stream = encoder();
    const exit = once(stream,'close');
    for (let frame = 0; frame < rate*seconds; frame++) {
      const buffer = await sample(frame/rate);
      if (!stream.stdin.write(buffer)) await once(stream.stdin,'drain');
      if ((frame+1)%rate===0) console.log('已完成 '+((frame+1)/rate)+' 秒');
    }
    stream.stdin.end();
    const [code] = await exit;
    if (code!==0) throw new Error('视频编码未能完成');
  } finally {
    if (stream && !stream.stdin.writableEnded) stream.kill();
    await browser.close();
  }
}

run().catch(error=>{ console.error(error); process.exitCode=1; });
