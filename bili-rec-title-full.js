// @id          bili-rec-title-full
// @name        完整显示推荐标题
// @version     0.1.0
// @description 取消视频页右侧推荐视频标题的两行截断：始终完整显示，或悬停 / 键盘聚焦时展开。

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
      }
    ]);
    return;
  }

  function cssFor(mode) {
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

  function apply() {
    // 页面视图没有设置 schema，未保存过设置时 get 会返回 undefined，所以这里也兜底到 always。
    var mode = api.settings && api.settings.get('mode') === 'hover' ? 'hover' : 'always';
    api.css(cssFor(mode));
  }

  apply();
  api.on('settings', apply);
})();
