const { copyFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join, resolve, extname } = require('node:path');

const project = resolve(__dirname, '..');
const output = join(project, 'dist');
const site = join(output, 'site');
const read = file => readFileSync(join(project, file), 'utf8');
const licenses = ['assets/OFL-GreatVibes.txt', 'assets/OFL-WenKai.txt'];
const formats = {
  '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
};

function build(offline = false) {
  const files = new Set(['index.html', ...licenses]);
  const scripts = [];
  let html = read('index.html').replace(/<script defer src="([^"]+)"><\/script>/g, (_, file) => {
    files.add(file);
    scripts.push(read(file));
    return '';
  });
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/, (_, sheet) => {
    files.add(sheet);
    const css = read(sheet).replace(/@import url\("\.\/([^"]+)"\);/g, (_, file) => {
      files.add(file);
      return read(file);
    });
    return '<style>' + css + '</style>';
  });
  html = html.replace(/assets\/[\w.-]+/g, file => {
    files.add(file);
    if (!offline) return file;
    const type = formats[extname(file)];
    if (!type) throw new Error('未知文件格式 ' + file);
    return 'data:' + type + ';base64,' + readFileSync(join(project, file)).toString('base64');
  });
  if (offline) {
    const file = join(output, '给十八岁的轩.html');
    mkdirSync(output, { recursive: true });
    const credits = licenses.map(read).join('\n');
    html = html.replace('</body>', () => '<script>' + scripts.join('\n') + '</script></body>');
    writeFileSync(file, html + '\n<!--\n' + credits + '\n-->\n');
    return file;
  }
  mkdirSync(join(site, 'assets'), { recursive: true });
  for (const file of files) copyFileSync(join(project, file), join(site, file));
  return site;
}

if (require.main === module) console.log(build(process.argv.includes('--offline')));
module.exports = build;
