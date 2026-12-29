// @id          bili-rec-title-full
// @name        完整显示推荐标题
// @version     0.2.0
// @description 完整显示视频页右侧推荐标题，并可在两边留黑时自定义右栏宽度。
// 作者：-覅我- / fiao-wo · https://github.com/fiao-wo

(function () {
  'use strict';

  // B 站视频页右侧「接下来播放 / 推荐」卡片。原始样式只有 .info .title 上的两行截断，
  // 这里提高选择器优先级并限定在推荐列表内，不改右边的其它卡片。
  var CARD = '.recommend-list-v1 .video-page-card-small';
  var TITLE = CARD + ' .card-box .info .title';
  var UNCLAMP = [
    'display: block !important;',
    '-webkit-line-clamp: unset !important;',
    'line-clamp: unset !important;',
    '-webkit-box-orient: initial !important;',
    'overflow: visible !important;',
    'text-overflow: clip !important;'
  ].join('\n');
  var WIDTH_MIN = 240;
  var WIDTH_MAX = 640;
  var WIDTH_DEFAULT = 320;
  var ROW = [
    'html[data-bs-page=video]:not([data-bs-pip=true]):not([data-bs-full=true])',
    ':not([data-bs-wide=true]) :is(.video-container-v1,.video-container-v2)'
  ].join('');

  if (api.view === 'header') {
    // 设置项只能在常驻顶栏视图里声明，设置页才读得到。
    api.settings.define([
      {
        key: 'mode',
        label: '标题显示方式',
        hint: '“始终展开”最直接；想保持右侧列表紧凑，可改用“悬停展开”。',
        type: 'select',
        options: [
          { value: 'always', label: '始终展开' },
          { value: 'hover', label: '悬停 / 键盘聚焦时展开' }
        ],
        default: 'always'
      },
      {
        key: 'rightWidth',
        label: '右栏宽度（px）',
        hint: '320 是原生宽度；240–640 可调。加宽时优先加宽整行，不挤压主画面；≤1060px 窄屏和宽屏模式保持原样。',
        type: 'number',
        default: WIDTH_DEFAULT,
        min: WIDTH_MIN,
        max: WIDTH_MAX
      }
    ]);
    return;
  }

  function titleCssFor(mode) {
    if (mode === 'hover') {
      return [
        '/* 完整显示推荐标题：平时保持 B 站的两行预览，悬停整张卡片或键盘聚焦时展开。 */',
        CARD + ':hover .card-box .info .title,',
        CARD + ':focus-within .card-box .info .title {',
        UNCLAMP,
        '}'
      ].join('\n');
    }
    return [
      '/* 完整显示推荐标题：取消 B 站 .video-page-card-small .info .title 的两行截断。 */',
      TITLE + ' {',
      UNCLAMP,
      '}'
    ].join('\n');
  }

  function readWidth() {
    var raw = api.settings && typeof api.settings.get === 'function'
      ? api.settings.get('rightWidth')
      : undefined;
    if (raw === undefined || raw === null || String(raw).trim() === '') return WIDTH_DEFAULT;
    var value = Number(raw);
    if (!isFinite(value)) return WIDTH_DEFAULT;
    return Math.round(Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, value)));
  }

  function widthCssFor(width) {
    // Bili-Space 原布局封顶 1800px，左右各 32px 内边距，主栏 / 间距 / 右栏为 1392 / 24 / 320。
    // 右栏比 320 宽出的部分由整行上限接住，主栏保持 1392；比 320 窄时上限不变，省出的空间给主栏。
    // 只在 Bili-Space 的双栏区间覆盖；≤1060px 自动回到原生上下堆叠，宽屏模式交给宿主自己的布局。
    var rowMax = 1800 + Math.max(0, width - WIDTH_DEFAULT);
    return [
      '/* 右栏宽度：沿用 Bili-Space 的 24px 栏距和两侧 clamp() 内边距，只替换轨道宽度与整行上限。 */',
      '@media (min-width: 1061px) {',
      '  ' + ROW + ' {',
      '    grid-template-columns: minmax(0, 1fr) ' + width + 'px !important;',
      '    max-width: ' + rowMax + 'px !important;',
      '  }',
      '}'
    ].join('\n');
  }

  function apply() {
    // 页面视图没有设置 schema，未保存过设置时 get 会返回 undefined，所以这里也兜底到 always。
    var mode = api.settings && api.settings.get('mode') === 'hover' ? 'hover' : 'always';
    var width = readWidth();
    // 320 是宿主原生宽度：不加覆盖，升级 Bili-Space 后默认布局仍完全由宿主控制。
    api.css(width === WIDTH_DEFAULT ? titleCssFor(mode) : titleCssFor(mode) + '\n' + widthCssFor(width));
  }

  apply();
  api.on('settings', apply);
})();
