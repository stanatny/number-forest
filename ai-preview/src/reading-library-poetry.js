/* Ancient verse follows each cited edition in simplified Chinese. The guides are original. */
(() => {
  const edb = 'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/chi-edu/recommended-passages/';
  const art = 'assets/library/art/';
  (globalThis.ReadingLibraryTitles ||= []).push(
    {
      id: 'oasis-goose', subject: 'chinese', title: '咏鹅', author: '骆宾王', dynasty: '唐',
      source: edb + 'KS1_05_text.pdf', blurb: '跟着墨墨，看白鹅怎样在绿水里游。',
      guide: { speaker: 'momo', text: '我蹲在岸边，看见白鹅的红脚丫在水下划呀划。' },
      lines: ['鹅，鹅，鹅，', '曲项向天歌。', '白毛浮绿水，', '红掌拨清波。'],
      discovery: '白鹅用什么拨开水波？用手学一学它划水的样子。',
      art: art + 'oasis-goose.webp', alt: '墨墨在岸边探头看白鹅。白鹅仰起脖子，红色的脚掌拨开绿色池水。',
      spots: [{ label: '红掌拨开的水波', sound: 'wave', x: 90, y: 67 }]
    },
    {
      id: 'oasis-spring-dawn', subject: 'chinese', title: '春晓', author: '孟浩然', dynasty: '唐',
      source: edb + 'KS1_08_text.pdf', blurb: '陪沙沙推开窗，听一听春天的清晨。',
      guide: { speaker: 'shasha', text: '我还没推开窗，就听见树上的小鸟在叫了。' },
      lines: ['春眠不觉晓，', '处处闻啼鸟。', '夜来风雨声，', '花落知多少？'],
      discovery: '昨夜下过雨，院子里留下了什么？去诗里找一找。',
      art: art + 'oasis-spring-dawn.webp', alt: '沙沙推开窗，树枝上的鸟正张嘴鸣叫，几片落花贴在湿湿的庭院石板上。',
      spots: [{ label: '树上的小鸟', sound: 'bird', x: 82, y: 20 }, { label: '檐下的水滴', sound: 'water', x: 56, y: 19 }]
    },
    {
      id: 'oasis-moonlight', subject: 'chinese', title: '静夜思', author: '李白', dynasty: '唐',
      source: edb + 'KS1_10_text.pdf', blurb: '墨墨在窗前抬起头，看看银白的光从哪里来。',
      guide: { speaker: 'momo', text: '我看见床前一片白，抬起头，窗外挂着圆圆的月亮。' },
      lines: ['床前明月光，', '疑是地上霜。', '举头望明月，', '低头思故乡。'],
      discovery: '和墨墨一起做两个动作，哪一句要抬头，哪一句要低头？',
      art: art + 'oasis-moonlight.webp', alt: '墨墨坐在床边，抬头看圆月。月光穿过木窗，在地板上照出一片银白。',
      spots: [{ label: '窗外的树叶', sound: 'rustle', x: 68, y: 25 }]
    },
    {
      id: 'oasis-little-pond', subject: 'chinese', title: '小池', author: '杨万里', dynasty: '宋',
      source: edb + 'KS1_18_text.pdf', blurb: '跟沙沙蹲在池边，找一位停在荷尖上的小客人。',
      guide: { speaker: 'shasha', text: '我轻轻蹲在池边，一只蜻蜓刚刚停稳。' },
      lines: ['泉眼无声惜细流，', '树阴照水爱晴柔。', '小荷才露尖尖角，', '早有蜻蜓立上头。'],
      discovery: '蜻蜓停在哪里？用手指找出图里的荷尖，再读一遍最后两句。',
      art: art + 'oasis-little-pond.webp', alt: '沙沙蹲在小池旁看蜻蜓。蜻蜓停在一片刚刚露出水面的尖荷叶上，树影倒映在池中。',
      spots: [{ label: '风里的柳叶', sound: 'rustle', x: 9, y: 18 }]
    },
    {
      id: 'oasis-plum', subject: 'chinese', title: '梅花', author: '王安石', dynasty: '宋',
      source: 'https://yllhj.beijing.gov.cn/ztxx/bjhx/hhzs/201902/t20190222_118661.shtml',
      blurb: '和墨墨走到墙角，看看枝头那一点白。',
      guide: { speaker: 'momo', text: '我还没走到墙角，就闻到了一点点花香。' },
      lines: ['墙角数枝梅，', '凌寒独自开。', '遥知不是雪，', '为有暗香来。'],
      discovery: '隔着一段路，诗人怎么知道那是梅花？最后一句藏着线索。',
      art: art + 'oasis-plum.webp', alt: '墙角的枝头开着白梅，地上还有薄雪。墨墨站在小径上，闭起眼闻花香。',
      spots: [{ label: '风中的梅枝', sound: 'wind', x: 72, y: 25 }]
    }
  );
})();
