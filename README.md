# Motion Atlas · 代码生成视频动效图鉴

[![Motion Atlas by achooachoo — 200 effects, 22 families, 6 workflows](assets/motion-atlas-cover.jpg)](https://achooachoo.github.io/code-video-motion-atlas/)

**《代码生成视频史上最全版-原理+提示词+动效三合一》**

[打开中文图鉴](https://achooachoo.github.io/code-video-motion-atlas/)　·　[Explore in English](https://achooachoo.github.io/code-video-motion-atlas/index.en.html)　·　[下载完整离线包 / Download](https://github.com/achooachoo/code-video-motion-atlas/releases/latest)　·　[中文 LLM 版](llms.zh.md)　·　[English LLM edition](llms.en.md)

看到一个动效，怎么把它写成能执行的制作指令？这本图鉴把 **200 条可播放的成片**与各自的实现原理、镜头提示词、节奏参数和验收方法放在一起。你可以按观看效果、使用场景和特效类型组合筛选，也可以隐藏名称盲看，判断画面是否真的达到了预期。

## 先看三个镜头

[![三条成片同时播放。左侧是重块触地后的冲击波，中间是连续起伏的粒子波面，右侧是随翻页展开的立体纸景。](assets/motion-atlas-reel.gif)](https://achooachoo.github.io/code-video-motion-atlas/#catalog)

| 镜头 | 看哪里 | 打开条目 |
| --- | --- | --- |
| **157　砸地冲击环与命中反馈** | 波前先拍到近靶，再拍到远靶。停在两次撞击之间，远靶还应直立。 | [中文](https://achooachoo.github.io/code-video-motion-atlas/#entry-157) · [English](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#entry-157) |
| **159　起伏粒子波面** | 沿波面追一粒亮点，看它怎样随相邻点升降，同时维持点阵的连续性。 | [中文](https://achooachoo.github.io/code-video-motion-atlas/#entry-159) · [English](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#entry-159) |
| **187　立体书开页联动弹起** | 慢慢拖动进度条，观察纸景怎样跟随书页夹角立起，折脚始终连着纸面。 | [中文](https://achooachoo.github.io/code-video-motion-atlas/#entry-187) · [English](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#entry-187) |

## 怎么用这本图鉴

- **做镜头**：先在[代码生成方法](https://achooachoo.github.io/code-video-motion-atlas/#generate)选择路线。Canvas 2D 适合逐帧笔触和粒子，ManimGL 用于空间与机位，Manim Community 用于数学推演，HyperFrames 组织网页图层，Remotion 驱动数据模板，OpenMontage 编排多镜头。
- **找效果**：在[动效目录](https://achooachoo.github.io/code-video-motion-atlas/#catalog)同时选用途、观感和特效类型。例如，想做有冲击力的动作高光，可以组合“动作高光”“震撼”“物理特效”，先看成片，再复制该条提示词。
- **交给模型**：从 [llms.zh.md](llms.zh.md) 或 [llms.en.md](llms.en.md) 读取制作方法和目标编号。例如检索二级标题 `## 157`，取该段直到下一个二级标题，替换场景、主体和交付尺寸即可。
- **离线使用**：从 [Releases](https://github.com/achooachoo/code-video-motion-atlas/releases/latest) 下载完整 ZIP，解压并打开 `index.html` 或 `index.en.html`。成片存放在 `media/`，按三位编号对应条目。

## English

Motion Atlas is a bilingual field guide to making video with code. Across **22 motion families**, each of the 200 entries pairs a finished clip with its mechanism, a production prompt, timing parameters and a way to judge the result on screen. The six workflows at the front help you choose a tool before you build a shot.

[Choose a workflow](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#generate) · [Browse the films](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#catalog) · [Read the LLM edition](llms.en.md)

The two editions share the same 720p, 24 fps clips. Six clips with Mandarin vocals have timed English captions. For a worked example, open [157 · Ground-Slam Shockwave](https://achooachoo.github.io/code-video-motion-atlas/index.en.html#entry-157) and pause between the two targets’ reactions. The farther target should still be upright.

发现成片、参数或翻译有出入？欢迎在 [Issues](https://github.com/achooachoo/code-video-motion-atlas/issues) 附上三位编号和时间点。For corrections, include the effect ID and the timestamp you checked.
