# 渲染与验证 · Motion Atlas Studio

[中文图鉴](../atlas.html) · [English atlas](../atlas.en.html) · [回到仓库说明](../README.md)

## 两种源码

每个条目的“源码”一行写着自己的脚本和命令，在仓库根目录运行即可。

| 源码 | 怎样出片 | 需要 |
| --- | --- | --- |
| studio/films/编号/film.js | `node guide/kit/kit.mjs render studio/films/编号 --force`，在 Chrome 里逐帧画出 1920 × 1080 的成片，存到该文件夹的 out/ | Node.js 22 或更高版本、Chrome、FFmpeg |
| studio/ 下的其他脚本 | `python3 studio/make.py 编号 --output out`，直接画出带字标的 1280 × 720 成片 | 见下一节 |

media/ 里的 film.js 成片由 [replace.py](replace.py) 缩到 1280 × 720，再叠上 [wordmark.png](wordmark.png)。make.py 遇到这类条目会跳过并提示。

## 先画一条

以下命令在仓库根目录运行。看图鉴只需打开 HTML。

绝大多数条目的源码在 films/ 里，用指南的出片工具画，不用装任何包：

~~~sh
node guide/kit/kit.mjs render studio/films/062 --force
~~~

成片在 studio/films/062/out/成片.mp4。改 [film.js](films/062/film.js) 之后再运行一次就能看到新的。有声条目的配乐脚本（.mjs 或 .py）和 film.js 放在一起，声音文件已经合成好，改了才需要重新运行。少数条目念的是图鉴早期版本里的旁白，原声也在那个文件夹里。

剩下几条沿用早期画法，由 make.py 画。它需要 Python 3.9 或更高版本、Node.js 20 或更高版本、npm、带 libx264 的 FFmpeg 和 ffprobe：

~~~sh
npm ci --prefix studio
python3 studio/make.py 159 --output out
python3 studio/verify.py 159 --media out
~~~

打开 out/159.mp4 与 out/posters/159.jpg。修改 [forces.js](forces.js) 后，再运行渲染命令并加 --replace。单条镜头编码和检查成功后才替换对应文件。

## make.py 怎样工作

~~~sh
python3 studio/make.py 159,174 --proof --output proofs
python3 studio/make.py 001-200 --inputs
python3 studio/make.py 001-200 --output out-all --jobs 3 --cache .atlas-cache
~~~

- 选择器支持单号、范围和逗号组合，films/ 里的条目会跳过。--proof 输出每条七帧的横向分镜和一张关键帧。--inputs 只列出本次需要的旧版文件。--jobs 取 1 到 8。
- [shots.json](shots.json) 指定脚本、封面位置和输入。每个脚本按数字导出绘制函数。[take.js](take.js) 提供从 0 开始的帧号 n、总帧数 N、秒数 t 和归一化进度 u。绘制后由 [brand.js](brand.js) 叠加[原版矢量字标](../assets/achooachoo.svg)。
- 其中几条会读取旧版画面、裁片或音轨，旧版的 AAC 音轨直接复制。[inputs.json](inputs.json) 里的 sha256 是旧版原文件的散列，取底片时用来核对。frames 和 sound 是 media/ 里现有成片的帧数与音轨标记。
- 完整克隆默认从 [基准提交 a8ed292](https://github.com/achooachoo/code-video-motion-atlas/tree/a8ed29249db3f0fa2946b56bd46809d35f32a9d0/media) 读取旧版文件，无须切换分支。下载的源码 ZIP 和浅克隆可能缺少该历史。此时可解压[基准提交的 ZIP](https://github.com/achooachoo/code-video-motion-atlas/archive/a8ed29249db3f0fa2946b56bd46809d35f32a9d0.zip)，通过 --source 指向其中的 media 目录。
- 缓存只用于提取底片。不要用新版 media 代替旧版输入。
- 被新片换掉的早期画法留在版本历史里，例如[换片之前的提交](https://github.com/achooachoo/code-video-motion-atlas/tree/46aa7fc22dae5cb0e8b6a2c0bca81dc84f993ff6/studio)。

## 换进一条新片

~~~sh
python3 studio/replace.py 041 171 --from 重做文件夹
python3 studio/catalog.py
python3 studio/verify.py 041,171
~~~

重做文件夹按“第05组/041”存放，每条要有 film.js、条目.json 和 out/成片.mp4（1920 × 1080、24 fps）。脚本拷贝 film.js 和它用到的文件，转码并盖字标，按“封面秒”取封面，再改写 inputs.json、shots.json 和两份 Markdown 里的这一条。同一条可以重复换。原有英文字幕默认删除，新片仍是同样的话、同样的时间时，用 --keep-captions 041 保留。ffmpeg 与 ffprobe 从 PATH 查找，也可用环境变量 FFMPEG、FFPROBE 指定。

## 维护图鉴

修改 [中文条目](../llms.zh.md) 和 [英文条目](../llms.en.md) 后，运行下列命令。中英文共用 [样式](../assets/atlas.css)、[播放器](../assets/atlas.js) 和 [页面模板](site/atlas.html)。专题页保留原始研究记录。条目中的推荐制作路线可用于改编，实际镜头的做法见“本片实现”。

~~~sh
python3 studio/catalog.py
python3 studio/catalog.py --check
npm run showcase --prefix studio
npm test --prefix studio
npm run test:catalog --prefix studio
npm run test:browser --prefix studio
ATLAS_ALL=1 npm run test:browser --prefix studio
python3 studio/verify.py
~~~

替换成片或封面后，运行 npm run showcase --prefix studio 重新生成仓库封面、三联预览动图和图鉴首屏的轻量版 062。命令会覆盖 assets 下的这三个生成文件。

设 ATLAS_ALL=1 会在浏览器中依次打开全部 200 条，核对实际解码的画幅与时长。验证脚本逐帧解码成片，检查字标区域亮度与对比度、帧数、画幅、音轨、快速起播结构和封面对应关系。它还会比对成片散列，排查文件重复或误用旧版。条目里的流体、振型和物理数值只用于教学。

## English

Run the commands above from the repository root. The atlas itself is a static site. The Source line of each entry names its script and command. Entries in studio/films run in guide/kit, which draws each frame in Chrome at 1920 × 1080 and writes to the out/ folder of the film. They need Node.js 22+, Chrome and FFmpeg. The clips in media/ are scaled to 1280 × 720 and stamped with wordmark.png by replace.py. make.py draws every other entry and skips the films. For make.py, install Python 3.9+, Node.js 20+, npm, FFmpeg with libx264 and ffprobe. The make.py example renders 159 without any input footage. The browser suite uses an installed Chrome. Set CHROME_PATH for a custom executable or ATLAS_URL for a local HTTP preview with a trailing slash.

Choose IDs and ranges with commas. Use --proof for seven sampled frames and a hero still, --inputs for a list of original files, and --replace to replace prior outputs after each clip passes its encode checks. The renderer works at 1280 × 720, 24 fps, with frame indices starting at zero. A shared final pass adds the same vector mark to all frames.

Some of these studies need no earlier footage. The others draw from original clips, including source plates, cropped details, performances and AAC tracks. In inputs.json, sha256 identifies the original file, while frames and sound describe the clip now in media/. A full Git clone reads the pinned [baseline](https://github.com/achooachoo/code-video-motion-atlas/tree/a8ed29249db3f0fa2946b56bd46809d35f32a9d0) without checking it out. For shallow clones and source archives, point --source at the media directory in the [baseline ZIP](https://github.com/achooachoo/code-video-motion-atlas/archive/a8ed29249db3f0fa2946b56bd46809d35f32a9d0.zip). The review bundle also supports automatic discovery at original/media. Earlier drawings that a film has replaced stay in the Git history.

To swap in a new film, run replace.py with its ID and point --from at the working folder. It copies the source, encodes the clip and poster, and rewrites the entry in inputs.json, shots.json and both Markdown editions. English subtitles are dropped unless the ID follows --keep-captions.

Edit the two llms Markdown files and the templates in site/, then regenerate both pages with catalog.py. After replacing clips or posters, run npm run showcase --prefix studio to rebuild the repository cover, three-panel GIF and lightweight 062 preview in assets/. The browser needs no local server. The tests cover the registry, local links, controls, subtitles and responsive layout. Use ATLAS_ALL=1 for a full browser playback check. The flow and vibration fields are illustrative models.

## 复现环境 · Reproduction environment

make.py 的全量验证使用 macOS arm64、Node 26.0.0、Python 3.9.6、@napi-rs/canvas 1.2.1 和 FFmpeg 8.1.2。两次构建的视频和封面在这套环境中一致。字体、图形库或编码器改变会影响排版、像素和文件散列。

The reference build of make.py uses the versions above. Text depends on local fonts including Avenir Next, Heiti SC, Songti SC, Baskerville, Menlo, DIN Condensed and Helvetica Neue. See the font lists in [ink.js](ink.js) for fallbacks. Install CJK fonts before rendering Chinese titles on other systems. Different fonts, graphics libraries and encoders may change layout and file hashes.
