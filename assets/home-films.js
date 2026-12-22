/* 首页的真片清单，中文页和英文页共用。
   films 空着时，真片那一块和所有提到它的地方都不出现。要放片，就按下面的样子一条条填：

   films: [
     {
       name:   { zh: '水墨', en: 'Ink wash' },          // 名字
       look:   { zh: '手工材料', en: 'Handmade' },       // 画法
       src:    'media/films/ink.mp4',                    // 首页里一起播的小文件
       poster: 'media/films/ink.jpg',                    // 封面
       full:   'media/films/ink-full.mp4',               // 可不写。点开看的大文件，不写就用 src
       model:  '模型名字',                               // 哪个模型做的
     },
   ],

   几条片要一样长，它们会一起播、一起拖。 */
window.HOME_FILMS = {
  title: { zh: '同一段旁白，几种画法', en: 'One narration, several looks' },
  note: {
    zh: '画面全部由代码画出来。拖时间条，几条一起走；点画面看大的。',
    en: 'Every picture is drawn by code. Drag the timeline to scrub them together, or click a clip to enlarge it.',
  },
  dur: 30, // 每条多少秒
  cover: 20, // 没播之前停在第几秒
  // 时间条上的旁白分段，可以留空：{ at: 0, zh: '……', en: '……' }
  lines: [],
  films: [],
};
