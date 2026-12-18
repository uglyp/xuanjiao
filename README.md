# 星愿之夜

打开页面，许愿、吹蜡烛，再拆开信。点夜空可以放烟花，点相机可以保存纪念照。音乐在第一次互动时开始播放。

## 部署

在 Netlify 导入仓库的 `main` 分支，项目根目录保持默认。`netlify.toml` 已指定构建命令 `node art/build.cjs` 和发布目录 `dist/site`。构建只使用 Node.js 内置模块。

## 离线查看

执行 `node art/build.cjs --offline`，双击打开 `dist/给十八岁的轩.html`。图片、字体和音乐都已嵌入。直接双击源码中的 `index.html` 时，浏览器可能限制照片导出。

## 文字与画面

在 `dedication.js` 修改称呼、愿望、正文和署名。「轩」的七笔轨迹在 `scene.js` 中单独绘制。修改文案后，若要补充手写字形，可运行 `python3 art/typography.py <GreatVibes字体路径> <霞鹜文楷TC字体路径>` 重新提取字体子集。

网页使用静态文件，任何能访问仓库或网站的人都可以读到信件内容。
