# 代码成片指南 · Code-to-Film Guide

[网站](https://achooachoo.github.io/code-video-motion-atlas/)　·　[动效图鉴](https://achooachoo.github.io/code-video-motion-atlas/atlas.html)　·　[大模型读的指南](guide/README.md)　·　[English](#english)

把 `guide/` 文件夹交给大模型，说一句话，它就写代码画出每一帧，再渲染成 MP4。讲解、数据、故事、片头都可以做，不用剪辑软件，也不用视频模型。

[![四条代码写成的样片：一座唐式大殿、黑洞撕开恒星、金缮的青瓷碗、一只镂空的机械表](media/films/four-films.jpg)](https://achooachoo.github.io/code-video-motion-atlas/)

上面是四条样片的定格，没用视频模型，也没用图片素材。代码都在 [guide/示例](guide/示例/)，可以直接跑，要独立显卡。会动的、带声音的在[网站](https://achooachoo.github.io/code-video-motion-atlas/)上看。

## 怎么用

1. **拿到文件夹。** 整个仓库约 900 MB，大半是图鉴的视频。只拿指南和动效源码，用这几行：

   ~~~sh
   git clone --filter=blob:none --sparse https://github.com/achooachoo/code-video-motion-atlas.git
   cd code-video-motion-atlas
   git sparse-checkout set guide studio
   ~~~

2. **说一句话。** 用 Claude Code、Codex 这类能读写文件、能跑命令的工具打开它，然后说：

   > 先读 guide/README.md 的第一部分，按里面的八步做一条 30 秒的片，讲【你的题目】。画法你自己选，写明理由。

3. **看片，点名改。** 说清哪一秒、哪样东西、怎么不对。只说“再改改”，它会往画面里加东西，不一定更好。

电脑上要有 Node 22 以上、Chrome 或 Edge、ffmpeg，不用装别的包。ffmpeg 不在 PATH 里时，把完整路径写进 [guide/kit/config.json](guide/kit/config.json)。没有显卡，把里面的 `gpu` 改成 `false`，能用，三维和粒子会慢很多。

想先试试工具，跑一条自带的示例，成片在 `guide/示例/小镇/out/`：

~~~sh
node guide/kit/kit.mjs render guide/示例/小镇 --force
~~~

`--force` 是跳过出片前的检查，示例没有写方案，所以要加。自己做片时不要加。

## 文件夹

| 在哪 | 是什么 |
| --- | --- |
| [guide/](guide/) | 指南。正文、出片工具、模板、示例、25 种画法、200 条动效的连续帧图 |
| [atlas.html](https://achooachoo.github.io/code-video-motion-atlas/atlas.html) | 动效图鉴。200 条动效的视频、写法、参数和提示词 |
| [studio/](studio/README.md) | 200 条动效的源码和渲染脚本 |
| [media/](media/) | 200 条成片、封面和字幕，还有首页用的示例片 |
| [references/](references/) | 调研记录：[六种制作路线](references/methods.zh.html)、[工具与项目实测](references/github.zh.html)、[样本调研](references/research.zh.html)、[35 项扩充记录](references/expansion.zh.html) |
| [llms.zh.md](llms.zh.md)、[llms.en.md](llms.en.md) | 图鉴的纯文字版，给大模型查 |

## 动效图鉴

[![Motion Atlas，200 个代码动效，22 个家族](assets/motion-atlas-cover.jpg)](https://achooachoo.github.io/code-video-motion-atlas/atlas.html)

想不出怎么动的时候翻它。200 个镜头和实现它们的代码放在一起，每条都能逐帧看，附有做法、可改写的提示词和验收方法。

[![图鉴里的三个镜头](assets/motion-atlas-reel.gif)](https://achooachoo.github.io/code-video-motion-atlas/atlas.html#catalog)

- 在本机看：完整克隆，或者 **Code → Download ZIP** 解压，打开 `atlas.html`。不用装任何东西。
- 可以按场景、类型、观感、家族和取帧方式交叉筛选，点书签收藏。盲看会打乱当前结果，等你揭晓后再显示技法。
- 按 / 搜索，输入三位编号直接定位。播放时左右方向键逐帧走，J 看下一条，K 看上一条。网址末尾写 `atlas.html#entry-编号`，可以直接打开某一条。
- 成片都是 1280 × 720、24 fps、H.264，右上角的字标用同一个[矢量文件](assets/achooachoo.svg)。少数带声音，其中几条有英文字幕。
- 交给大模型时，让它在 [llms.zh.md](llms.zh.md) 里按三位编号检索，取完整的二级标题段落。

### 用代码重画一条

每个条目的“源码”一行写着自己的脚本和命令，在仓库根目录运行。命令有两种：

~~~sh
# 源码在 studio/films/编号/ 的，用指南里的出片工具，成片在该文件夹的 out/
node guide/kit/kit.mjs render studio/films/编号 --force

# 源码是 studio/ 下其他脚本的
npm ci --prefix studio
python3 studio/make.py 编号 --output out
python3 studio/verify.py 编号 --media out
~~~

[渲染说明](studio/README.md)里写了 Node.js、Python、FFmpeg 和字体要求，也写了怎样重建全部成片。一部分条目会读取早期版本的画面或音轨，完整克隆可以直接从版本历史里提取。

## 许可证

[MIT](LICENSE)。代码、文字、图和成片都可以拿去用、改和商用，保留版权声明就行。

用到的别人的东西按各自的许可证。25 种画法的原文来自 [ConardLi/garden-skills](https://github.com/ConardLi/garden-skills)，也是 MIT，没有改动。出片工具、示例和动效源码里有几行算法来自 BakingLab、PCG3D、hash-prospector、Dave Hoskins 和 Krzysztof Narkowicz。来处和许可证全文列在[第三方来源](guide/第三方来源.md)里。

[提交问题或勘误](https://github.com/achooachoo/code-video-motion-atlas/issues)，请附编号和时间点。

## English

[Website](https://achooachoo.github.io/code-video-motion-atlas/index.en.html)　·　[Motion Atlas](https://achooachoo.github.io/code-video-motion-atlas/atlas.en.html)　·　[Guide for LLMs](guide/README.md) (in Chinese)

Hand the `guide/` folder to a coding agent, describe your video in a sentence, and it writes code to draw every frame and renders an MP4. Use it for explainers, data stories, short narratives and openings. There is no editing software and no video model involved.

**Get the folder.** The full repository is about 900 MB, mostly atlas clips. The three commands under [怎么用](#怎么用) fetch only the guide and the motion source.

**Say what you want.** Open the folder in a tool that can edit files and run commands, such as Claude Code or Codex, and send:

> Read Part One of guide/README.md, then follow its eight steps to make a 30-second video about [your subject]. Choose the look yourself and tell me why. Work and reply in English.

The guide is written in Chinese for now. Current models read it directly, so you can brief them in English.

**Watch, then give notes.** Name the second, the object and the problem. “Make it better” tends to add things rather than fix them.

You need Node 22 or later, Chrome or Edge, and ffmpeg. There are no packages to install. If ffmpeg is not on your PATH, put its full path in [guide/kit/config.json](guide/kit/config.json). Without a graphics card, set `gpu` to `false` in the same file; 3D and particle scenes will render much more slowly. To try the kit on a bundled example:

~~~sh
node guide/kit/kit.mjs render guide/示例/小镇 --force
~~~

| Folder | What is in it |
| --- | --- |
| [guide/](guide/) | The guide, render kit, template, examples, 25 looks and frame strips for 200 motions |
| [atlas.en.html](https://achooachoo.github.io/code-video-motion-atlas/atlas.en.html) | Motion Atlas: 200 playable studies in 22 families, with approaches, timings and prompts |
| [studio/](studio/README.md) | Source and render scripts for the 200 studies |
| [media/](media/) | The clips, posters and subtitles, plus the example films on the home page |
| [references/](references/) | Research notes: [six workflows](references/methods.en.html), [tool studies](references/github.en.html), [samples](references/research.en.html), [additional criteria](references/expansion.en.html) |
| [llms.en.md](llms.en.md) | The atlas as plain text for models |

In the atlas, search by ID, combine filters, save clips locally or shuffle the results for a blind screening. The arrow keys step through frames, J plays the next clip and K the previous one. End a link with `atlas.en.html#entry-` and the three-digit ID to open one study. To browse offline, clone the repository or download the ZIP and open `atlas.en.html`. The Source line of each study names its command: `node guide/kit/kit.mjs render studio/films/ID --force` for studies in `studio/films/`, `python3 studio/make.py ID --output out` for the others. The [rendering guide](studio/README.md) covers dependencies, source footage and tests.

**License.** [MIT](LICENSE). Use, change and sell the code, text, images and clips, as long as you keep the copyright notice. Work by others stays under its own licence. The 25 look descriptions come from [ConardLi/garden-skills](https://github.com/ConardLi/garden-skills), also MIT. Other sources and full licences are in [the third-party list](guide/第三方来源.md).

[Report an issue](https://github.com/achooachoo/code-video-motion-atlas/issues) with the clip ID and timestamp.
