# 渲染与验证 · Motion Atlas Studio

[中文图鉴](../index.html) · [English atlas](../index.en.html) · [回到仓库说明](../README.md)

## 先画一只鹤

以下命令在仓库根目录运行。看图鉴只需打开 HTML。渲染需要 Python 3.9 或更高版本、Node.js 20 或更高版本、npm、带 libx264 的 FFmpeg 和 ffprobe。播放测试另外使用本机 Chrome。

~~~sh
npm ci --prefix studio
python3 studio/make.py 062 --output out
python3 studio/verify.py 062 --media out
~~~

打开 out/062.mp4 与 out/posters/062.jpg。修改 [atelier.js](atelier.js) 的纸鹤动作后，再运行渲染命令并加 --replace。单条镜头编码和检查成功后才替换对应文件。也可使用不同输出目录并排看片。

## 按帧工作

~~~sh
python3 studio/make.py 011,062,187-190 --proof --output proofs
python3 studio/make.py 001-200 --inputs
python3 studio/make.py 001-200 --output out-all --jobs 3 --cache .atlas-cache
python3 studio/verify.py 001-200 --media out-all --report checks.json
~~~

- 选择器支持单号、范围和逗号组合。--proof 输出每条七帧的横向分镜和一张关键帧。--inputs 只列出本次需要的旧版文件。--jobs 取 1 到 8。
- [shots.json](shots.json) 指定脚本、封面位置和输入。每个脚本按数字导出绘制函数。[take.js](take.js) 提供从 0 开始的帧号 n、总帧数 N、秒数 t 和归一化进度 u。绘制后由 [brand.js](brand.js) 叠加[原版矢量字标](../assets/achooachoo.svg)。所有成片使用同一位置和尺寸。
- 126 条可以完全独立绘制。另有 74 条使用旧版画面、裁片、表演或音轨，共需 51 个原始 MP4。[inputs.json](inputs.json) 记录原文件的 SHA-256、帧数与音轨标记。19 条 AAC 音轨直接复制。
- 完整克隆默认从 [基准提交 a8ed292](https://github.com/achooachoo/code-video-motion-atlas/tree/a8ed29249db3f0fa2946b56bd46809d35f32a9d0/media) 读取旧版文件，无须切换分支。下载的源码 ZIP 和浅克隆可能缺少该历史。此时可解压[基准提交的 ZIP](https://github.com/achooachoo/code-video-motion-atlas/archive/a8ed29249db3f0fa2946b56bd46809d35f32a9d0.zip)，通过 --source 指向其中的 media 目录。含审片材料的离线包自动识别根目录下的 original/media。
- 缓存只用于提取底片。不要用新版 media 代替旧版输入。--compare 可验证原版和新版的 AAC 音频包逐字节一致。

~~~sh
python3 studio/make.py 017,198 --source original/media --output out-audio
python3 studio/verify.py 017,198 --media out-audio --compare original/media
~~~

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

替换成片或封面后，运行 npm run showcase --prefix studio 重新生成仓库封面、三联预览动图和图鉴首屏的轻量版纸鹤视频。命令会覆盖 assets 下的这三个生成文件。

设 ATLAS_ALL=1 会在浏览器中依次打开全部 200 条，核对实际解码的画幅与时长。验证脚本逐帧解码成片，检查字标区域亮度与对比度、帧数、画幅、音轨、快速起播结构和封面对应关系。它还会比对成片散列，排查文件重复或误用旧版。测试中的几何与守恒条件针对这些示意动画。流体和振型的数值只用于教学。

## English

Run the commands above from the repository root. The atlas itself is a static site. To draw a clip, install Python 3.9+, Node.js 20+, npm, FFmpeg with libx264 and ffprobe. The first example renders 062 without any input footage. The browser suite uses an installed Chrome. Set CHROME_PATH for a custom executable or ATLAS_URL for a local HTTP preview with a trailing slash.

Choose IDs and ranges with commas. Use --proof for seven sampled frames and a hero still, --inputs for a list of original files, and --replace to replace prior outputs after each clip passes its encode checks. The renderer works at 1280 × 720, 24 fps, with frame indices starting at zero. A shared final pass adds the same vector mark to all frames.

126 studies need no earlier footage. The other 74 draw from 51 original clips, including source plates, cropped details, performances and 19 AAC tracks. A full Git clone reads the pinned [baseline](https://github.com/achooachoo/code-video-motion-atlas/tree/a8ed29249db3f0fa2946b56bd46809d35f32a9d0) without checking it out. For shallow clones and source archives, point --source at the media directory in the [baseline ZIP](https://github.com/achooachoo/code-video-motion-atlas/archive/a8ed29249db3f0fa2946b56bd46809d35f32a9d0.zip). The review bundle also supports automatic discovery at original/media. Use --compare to check AAC packets against these originals.

Edit the two llms Markdown files and the templates in site/, then regenerate both pages with catalog.py. After replacing clips or posters, run npm run showcase --prefix studio to rebuild the repository cover, three-panel GIF and lightweight crane preview in assets/. The browser needs no local server. The tests cover the registry, selected motion and geometry invariants, local links, controls, subtitles and responsive layout. Use ATLAS_ALL=1 for a full browser playback check. The flow and vibration fields are illustrative models.

## 复现环境 · Reproduction environment

本次全量验证使用 macOS arm64、Node 26.0.0、Python 3.9.6、@napi-rs/canvas 1.2.1 和 FFmpeg 8.1.2。两次构建的 200 条视频和 200 张封面在这套环境中一致。字体、图形库或编码器改变会影响排版、像素和文件散列。

The reference build uses the versions above. Text depends on local fonts including Avenir Next, Heiti SC, Songti SC, Baskerville, Menlo, DIN Condensed and Helvetica Neue. See the font lists in [ink.js](ink.js) for fallbacks. Install CJK fonts before rendering Chinese titles on other systems. Different fonts, graphics libraries and encoders may change layout and file hashes.
