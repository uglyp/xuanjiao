const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');
const build = require('../art/build.cjs');

let browser, server, online, offline;

before(async ()=>{
  // 用同一份单文件贺卡分别测试网页链接和本地文件，两种模式都无需外网。
  const file = build(true);
  offline = pathToFileURL(file).href;
  const html = readFileSync(file);
  server = createServer((request,response)=>{
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    response.end(html);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  online = 'http://127.0.0.1:' + server.address().port + '/card/';
  const executablePath = process.env.CHROME_PATH;
  browser = await puppeteer.launch(executablePath ? {executablePath} : {channel:'chrome'});
});

after(async ()=>{
  server?.close();
  await browser?.close();
});

async function openCard(t,url) {
  const page = await browser.newPage();
  t.after(()=>page.close());
  await page.setViewport({width:375,height:812});
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.goto(url);
  await page.waitForSelector('body.painted',{timeout:5000});
  return page;
}

async function fill(page,values) {
  for (const [name,value] of Object.entries(values)) {
    await page.locator('#editor input[name="'+name+'"]').fill(value);
  }
}

test('复制草稿时保留特殊字符，取消后原贺卡不变',async t=>{
  const page = await openCard(t,online+'?age=0&name=%20&extra=1#test');
  // 禁用剪贴板，检查手动复制入口，测试时避免写入用户剪贴板。
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await page.click('#customize');
  const draft = {name:'小雨 & Mia',age:'24',wish:'愿你每天都开心🌷'};
  await fill(page,draft);
  await page.click('#copy-link');
  const link = new URL(await page.$eval('#card-url',input=>input.value));
  assert.equal(link.origin+link.pathname,online);
  assert.equal(link.hash,'');
  assert.deepEqual(Object.fromEntries(link.searchParams),draft);
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#message',e=>e.textContent),'轩，18岁生日快乐！');
  await page.goto(link.href);
  assert.equal(await page.$eval('#letter-heading',e=>e.textContent),'写给24岁的小雨 & Mia');
  assert.equal(await page.$eval('#my-wish',e=>e.textContent),draft.wish);
});

test('校验输入，应用后更新蜡烛、祝福与照片',async t=>{
  const page = await openCard(t,online);
  await page.click('#customize');
  const valid = ()=>page.$eval('#editor form',form=>form.checkValidity());
  await fill(page,{name:'小雪',age:'1000'});
  assert.equal(await valid(),false);
  await fill(page,{age:'105',wish:'星'.repeat(19)});
  assert.equal(await valid(),false);
  await fill(page,{wish:'愿你平安喜乐'});
  assert.equal(await valid(),true);
  await page.click('#editor .primary');
  assert.equal(new URL(page.url()).searchParams.get('age'),'105');
  assert.deepEqual(await page.evaluate(()=>stage.wicks.map(w=>w.digit)),[1,0,5]);
  await page.click('#action');
  await page.click('#action');
  assert.equal(await page.$eval('#message',e=>e.textContent),'愿你平安喜乐');
  await page.click('#photo');
  await page.waitForSelector('#portrait[open]',{timeout:5000});
  assert.equal(await page.$eval('#portrait a',e=>e.download),'小雪的105岁星愿夜.png');
  assert.equal(await page.$eval('#snapshot',e=>e.naturalWidth),375);
});

test('离线修改仅在本次打开时生效',async t=>{
  const page = await openCard(t,offline);
  await page.click('#customize');
  assert.equal(await page.$eval('#copy-link',e=>e.hidden),true);
  await fill(page,{name:'星星',age:'6'});
  await page.click('#editor .primary');
  assert.equal(page.url(),offline);
  assert.equal(await page.$eval('#message',e=>e.textContent),'星星，6岁生日快乐！');
  await page.reload();
  assert.equal(await page.$eval('#message',e=>e.textContent),'轩，18岁生日快乐！');
});
