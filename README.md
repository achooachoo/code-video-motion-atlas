# Motion Atlas · 代码生成视频动效图鉴

[![Motion Atlas · 200 个代码动效，22 个家族。剪纸丹顶鹤飞过芦荡，下方是六个不同技法的镜头。](assets/motion-atlas-cover.jpg)](index.html)

[中文图鉴](index.html)　·　[English](index.en.html)　·　[渲染与验证](studio/README.md)　·　[模型用中文资料](llms.zh.md)　·　[English Markdown](llms.en.md)

为了让纸鹤看起来像折出来的纸，抬翅时投影要离纸面多远？一块纸板怎样撑起一座小镇？这套图鉴把 **200 个镜头** 和实现它们的代码放在一起。每个条目都能逐帧看，附有实际做法、可改写的提示词和验收方法。

## 先看三个镜头

[![左侧铜箔蛾翼在热边后碎成细粒，中间山村随书页打开，右侧液面在灯带下隆起尖峰。](assets/motion-atlas-reel.gif)](index.html#catalog)

| 编号 | 看哪里 | 实现 |
| --- | --- | --- |
| [034　纹理溶蚀](media/034.mp4) | 停在半片翅膀尚存的瞬间，火星应该跟着正在分解的边缘。 | [masks.js](studio/masks.js) |
| [187　立体书开页联动弹起](media/187.mp4) | 书页半开时，看近处房屋的折脚是否还连着纸面。 | [craft.js](studio/craft.js) |
| [192　磁流体尖峰簇](media/192.mp4) | 追踪一条玫红反光，看它如何从低丘到尖顶逐渐收窄。 | [fluids.js](studio/fluids.js) |

## 打开图鉴

- [线上中文图鉴](https://achooachoo.github.io/code-video-motion-atlas/) 和 [英文图鉴](https://achooachoo.github.io/code-video-motion-atlas/index.en.html) 显示 GitHub Pages 已部署的版本。查看当前分支，可在 GitHub 选择 **Code → Download ZIP**，完整解压后打开 index.html 或 index.en.html。浏览和播放无需安装依赖。
- 先看 24 条精选，或按场景、类型、观感、家族和取帧方式交叉筛选。点击书签可在浏览器中收藏。盲看会打乱当前结果，等你揭晓后再显示技法。
- 按 / 搜索，输入 062 会精确定位纸鹤。在播放器里用左右方向键逐帧前后移动，J 看下一条，K 看上一条。帧号从 0 开始。链接中的 #entry-062 可直接定位条目。
- 200 条成片均为 1280 × 720、24 fps、H.264，保留 19 条 AAC 音轨和 6 套英文字幕。每一帧右上角的字标都使用同一个 [achooachoo 矢量文件](assets/achooachoo.svg)。

## 用代码复现

在仓库根目录执行以下命令，可以直接画出第 062 号剪纸鹤。

~~~sh
npm ci --prefix studio
python3 studio/make.py 062 --output out
python3 studio/verify.py 062 --media out
~~~

[渲染说明](studio/README.md) 列出了 Node.js、Python、FFmpeg 和字体要求，也说明如何一次重建全部成片。126 条可独立绘制，另外 74 条会读取早期版本的画面或音轨。完整克隆可以直接从版本历史提取所需文件。

想改编镜头时，可查 [六种制作路线](references/methods.zh.html)、[工具与项目实测](references/github.zh.html)、[样本调研](references/research.zh.html) 和 [35 项扩充记录](references/expansion.zh.html)。把条目交给模型时，在 [llms.zh.md](llms.zh.md) 中按三位编号检索，取完整的二级标题段落。建议的制作路线、示意模型与实际渲染代码在条目中分开标明。

## English

Motion Atlas is a bilingual collection of **200 playable studies in 22 families**. Each pairs a shot with its actual rendering code, an adaptable brief and practical review criteria. Try [034](media/034.mp4) for a moving erosion front, [187](media/187.mp4) for a hinged pop-up town and [192](media/192.mp4) for specular reflections on a rising fluid surface.

The [live English site](https://achooachoo.github.io/code-video-motion-atlas/index.en.html) follows the deployed Pages version. To see this branch, download its ZIP, extract the whole folder and open index.en.html. Search by ID, combine filters, save clips locally or shuffle the current results for a blind screening. Press the arrow keys to step through frames, J for the next clip and K for the previous one. Six clips include timed English subtitles.

The [rendering guide](studio/README.md) covers dependencies, source footage and tests. The commands above draw the cut-paper crane using code alone. For an adaptable brief, find the corresponding three-digit heading in the [English Markdown edition](llms.en.md). See also the [six workflows](references/methods.en.html), [tool studies](references/github.en.html), [research notes](references/research.en.html) and [additional review criteria](references/expansion.en.html).

[提交问题或勘误 / Report an issue](https://github.com/achooachoo/code-video-motion-atlas/issues)　请附编号和时间点。Include the clip ID and timestamp.
