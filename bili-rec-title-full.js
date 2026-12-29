// @id          bili-rec-title-full
// @name        右侧推荐栏宽度与标题自定义
// @version     0.4.1
// @description 针对 1080P 开发者使用场景适配：宽窗口下自定义视频页右侧推荐栏宽度，或让右栏随界面缩小持续加宽；并可独立开关推荐标题的完整展开。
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
  var ROW_FULL = 1800;
  var MAIN_WIDTH = 1392;
  var ROW = [
    'html[data-bs-page=video]:not([data-bs-pip=true]):not([data-bs-full=true])',
    ':not([data-bs-wide=true]) :is(.video-container-v1,.video-container-v2)'
  ].join('');
  var CARD_SELECTOR = '.plugin-card[data-plugin="bili-rec-title-full"]';

  // 设置页只显示这几个方案名；精确像素数收在 details 的「自定义宽度」里。
  var PRESETS = [
    { width: 320, name: '原版比例', description: '保持 B 站默认布局' },
    { width: 400, name: '轻量加宽', description: '右栏比默认稍宽一点' },
    { width: 480, name: '舒适宽栏', description: '推荐内容更好读' },
    { width: 600, name: '超大宽栏', description: '给推荐栏更多空间' },
    { width: 'unlimited', name: '无上限', description: '界面缩得越小，右栏越宽，多出来的空间全给它', fun: true }
  ];

  var SETTINGS_CSS = [
    '.bs-rrt { display: flex; flex-direction: column; gap: 10px; margin: 12px 0 4px; color: var(--ink); }',
    '.bs-rrt-section { padding: 13px 14px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--bg); }',
    '.bs-rrt-section-head { display: flex; align-items: flex-start; gap: 10px; }',
    '.bs-rrt-section-icon { display: grid; flex: 0 0 auto; place-items: center; width: 30px; height: 30px; border-radius: 9px; background: var(--field); color: var(--accent); font-size: 12px; font-weight: 700; line-height: 1; }',
    '.bs-rrt-section--width .bs-rrt-section-icon { font-size: 17px; }',
    '.bs-rrt-section-copy { flex: 1; min-width: 0; }',
    '.bs-rrt-section-copy strong { display: block; color: var(--ink); font-size: 13.5px; font-weight: 650; line-height: 1.4; }',
    '.bs-rrt-section-copy small { display: block; margin-top: 3px; color: var(--muted); font-size: 11px; line-height: 1.55; }',
    '.bs-rrt-section-body { margin-top: 11px; }',
    '.bs-rrt-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
    '.bs-rrt-choice { position: relative; display: flex; align-items: center; gap: 10px; min-width: 0; margin: 0; padding: 10px 11px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 10px; background: var(--field); cursor: pointer; transition: border-color .15s ease, box-shadow .15s ease; }',
    '.bs-rrt-choice:hover { border-color: var(--muted); }',
    '.bs-rrt-choice:has(input:checked) { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }',
    '.bs-rrt-choice:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }',
    '.bs-rrt-choice input { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none; }',
    '.bs-rrt-copy { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }',
    '.bs-rrt-copy strong { font-size: 12.5px; font-weight: 600; line-height: 1.35; }',
    '.bs-rrt-copy small { color: var(--muted); font-size: 11px; line-height: 1.4; }',
    '.bs-rrt-choice::after { content: ""; flex: 0 0 auto; width: 15px; height: 15px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 50%; background: transparent; }',
    '.bs-rrt-choice:has(input:checked)::after { border-color: var(--accent); background: var(--accent); box-shadow: inset 0 0 0 3px var(--field); }',
    '.bs-rrt-choice--fun { grid-column: 1 / -1; background: linear-gradient(120deg, var(--field) 45%, var(--bg)); }',
    '.bs-rrt-choice--fun .bs-rrt-copy strong { color: var(--accent); }',
    '.bs-rrt-choice--fun .bs-rrt-copy strong::after { content: "∞"; margin-left: 7px; font-size: 16px; line-height: 1; vertical-align: -1px; }',
    '.bs-rrt-more { margin-top: 10px; border-top: 1px solid var(--line); }',
    '.bs-rrt-more[hidden] { display: none; }',
    '.bs-rrt-more > summary { display: inline-flex; align-items: center; gap: 6px; margin: 0; padding: 10px 0 4px; list-style: none; color: var(--muted); font-size: 12px; line-height: 1.5; cursor: pointer; user-select: none; }',
    '.bs-rrt-more > summary::-webkit-details-marker { display: none; }',
    '.bs-rrt-more > summary::before { display: inline-grid; place-items: center; width: 14px; height: 14px; box-sizing: border-box; border: 1px solid var(--line); border-radius: 50%; content: "+"; font-size: 11px; line-height: 1; }',
    '.bs-rrt-more[open] > summary::before { content: "−"; }',
    '.bs-rrt-more > summary:hover { color: var(--ink); }',
    '.bs-rrt-more .plugin-setting { display: flex; align-items: center; justify-content: space-between; gap: 18px; min-height: 0; padding: 7px 0 8px; border-bottom: 0; }',
    '.bs-rrt-more .plugin-setting > label { font-size: 12px; }',
    '.bs-rrt-more .plugin-setting .hint { margin-top: 2px; max-width: 390px; }',
    '.bs-rrt-more input[type=number] { width: 88px; box-sizing: border-box; padding: 7px 9px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); font: inherit; font-size: 12px; text-align: right; }',
    '.bs-rrt-more input[type=number]:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-color: transparent; }',
    '.bs-rrt-section--title .plugin-setting { display: flex; align-items: center; justify-content: space-between; gap: 18px; min-height: 0; padding: 0 0 11px; border-bottom: 1px solid var(--line); }',
    '.bs-rrt-section--title .plugin-setting + .plugin-setting { padding-top: 11px; padding-bottom: 0; border-bottom: 0; }',
    '.bs-rrt-section--title .plugin-setting > label { font-size: 12.5px; }',
    '.bs-rrt-section--title .plugin-setting .hint { margin-top: 2px; max-width: 410px; }',
    '@media (max-width: 520px) { .bs-rrt-presets { grid-template-columns: minmax(0, 1fr); } }',
    '@media (prefers-reduced-motion: reduce) { .bs-rrt-choice { transition: none; } }'
  ].join('\n');

  if (api.view === 'header') {
    // 设置项只能在常驻顶栏视图里声明，设置页才读得到。
    // 字段类型必须是 Bili-Space 认识的 toggle / select / number，界面润色交给 shell 里的装饰。
    api.settings.define([
      {
        key: 'titleEnabled',
        label: '完整显示推荐标题',
        hint: '关闭后恢复 B 站原本的两行截断；右栏宽度仍单独生效。',
        type: 'toggle',
        default: true
      },
      {
        key: 'mode',
        label: '标题显示方式',
        hint: '“始终展开”直接看全文；“悬停时展开”让列表更紧凑。',
        type: 'select',
        options: [
          { value: 'always', label: '始终展开' },
          { value: 'hover', label: '悬停时展开' }
        ],
        default: 'always'
      },
      {
        key: 'rightWidth',
        label: '像素宽度（px）',
        hint: '240–640 px，默认 320 px；只有窗口够宽时才生效，不会挤窄主画面。',
        type: 'number',
        default: WIDTH_DEFAULT,
        min: WIDTH_MIN,
        max: WIDTH_MAX
      }
    ]);
    enhanceSettings();
    return;
  }

  function cleanWidth(raw) {
    if (raw === undefined || raw === null || String(raw).trim() === '') return WIDTH_DEFAULT;
    var value = Number(raw);
    if (!isFinite(value)) return WIDTH_DEFAULT;
    return Math.round(Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, value)));
  }

  function readWidth() {
    var raw = api.settings && typeof api.settings.get === 'function'
      ? api.settings.get('rightWidth')
      : undefined;
    return cleanWidth(raw);
  }

  function widthModeFrom(raw) {
    return raw === 'unlimited' ? 'unlimited' : 'fixed';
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

  function widthCssFor(width) {
    // Bili-Space 原布局封顶 1800px：左右各 32px 内边距，主栏 / 间距 / 右栏为 1392 / 24 / 320。
    // 右栏目标宽度为 W 时，整行最大可以到 1800 + max(0, W - 320)，主栏仍保持 1392。
    // 窗口还没这么宽时完全不覆盖：先维持原版比例，等窗口够宽、能容纳 W 且不挤窄主画面才生效。
    var rowMax = ROW_FULL + Math.max(0, width - WIDTH_DEFAULT);
    var activeFrom = Math.max(ROW_FULL, rowMax);
    return [
      '/* 右栏宽度：只有整行达到上限、两侧开始留黑时才覆盖；到达前保持 B 站原版比例。 */',
      '@media (min-width: ' + activeFrom + 'px) {',
      '  ' + ROW + ' {',
      '    grid-template-columns: minmax(0, 1fr) ' + width + 'px !important;',
      '    max-width: ' + rowMax + 'px !important;',
      '  }',
      '}'
    ].join('\n');
  }

  function unlimitedWidthCss() {
    // 从 B 站原生整行上限 1800px 起接管：主画面保持 1392px，右栏拿走余下的全部宽度。
    // 视口 1800px 时右栏正好 320px，与原生布局无缝衔接；再宽或继续缩小界面时右栏才会持续变宽。
    return [
      '/* 右栏无上限：达到原生整行上限后，主画面保持 1392px，余下的宽度全部交给右栏。 */',
      '@media (min-width: ' + ROW_FULL + 'px) {',
      '  ' + ROW + ' {',
      '    grid-template-columns: minmax(0, ' + MAIN_WIDTH + 'px) minmax(0, 1fr) !important;',
      '    max-width: none !important;',
      '    width: 100% !important;',
      '    margin-left: 0 !important;',
      '    margin-right: 0 !important;',
      '  }',
      '}'
    ].join('\n');
  }

  function apply() {
    var getSetting = api.settings && typeof api.settings.get === 'function'
      ? api.settings.get
      : function () { return undefined; };
    // 页面视图没有设置 schema，未保存过设置时 get 会返回 undefined。
    // 标题开关默认开启，旧版保存的 mode / rightWidth 原样沿用；关掉标题时仍保留宽度功能。
    var titleEnabled = getSetting('titleEnabled') !== false;
    var mode = getSetting('mode') === 'hover' ? 'hover' : 'always';
    var width = readWidth();
    var widthMode = widthModeFrom(getSetting('widthMode'));
    var css = [];
    if (titleEnabled) css.push(titleCssFor(mode));
    if (widthMode === 'unlimited') {
      css.push(unlimitedWidthCss());
    } else if (width !== WIDTH_DEFAULT) {
      // 320 是宿主原生宽度：不加覆盖，升级 Bili-Space 后默认布局仍完全由宿主控制。
      css.push(widthCssFor(width));
    }
    api.css(css.join('\n'));
  }

  // ---- 设置页的简单方案选择：用 shellCss + watch 装饰 Bili-Space 自己渲染的插件卡片。 ----
  // 固定方案只持久化 rightWidth；「无上限」额外用 widthMode 记住，切换回任意固定方案时恢复原宽度。
  function enhanceSettings() {
    if (typeof document === 'undefined' || typeof api.shellCss !== 'function' ||
        typeof api.watch !== 'function' || typeof api.on !== 'function') return;
    var decorations = [];
    api.shellCss(SETTINGS_CSS);
    api.watch(CARD_SELECTOR, function (card) {
      var decoration = decorateSettings(card);
      if (decoration) decorations.push(decoration);
    }, 'shell');
    api.on('destroy', function () {
      while (decorations.length) decorations.pop().restore();
    });
  }

  function makeSettingsSection(kind, iconText, headingText, noteText) {
    var section = document.createElement('section');
    section.className = 'bs-rrt-section bs-rrt-section--' + kind;
    section.setAttribute('aria-label', headingText);
    var head = document.createElement('div');
    head.className = 'bs-rrt-section-head';
    var icon = document.createElement('span');
    icon.className = 'bs-rrt-section-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = iconText;
    var copy = document.createElement('span');
    copy.className = 'bs-rrt-section-copy';
    var heading = document.createElement('strong');
    heading.textContent = headingText;
    var note = document.createElement('small');
    note.textContent = noteText;
    copy.append(heading, note);
    head.append(icon, copy);
    var body = document.createElement('div');
    body.className = 'bs-rrt-section-body';
    section.append(head, body);
    return { section: section, body: body };
  }

  function decorateSettings(card) {
    if (!card || card.querySelector('.bs-rrt')) return null;
    var rows = card.querySelectorAll('.plugin-setting');
    var numberRow = null;
    var titleRow = null;
    var modeRow = null;
    for (var i = 0; i < rows.length; i++) {
      if (!numberRow && rows[i].querySelector('input[type=number]')) numberRow = rows[i];
      if (!titleRow && rows[i].querySelector('input[type=checkbox]')) titleRow = rows[i];
      if (!modeRow && rows[i].querySelector('select')) modeRow = rows[i];
    }
    // 三项分别对应「标题开关 / 标题展开方式 / 右栏宽度」。宿主结构不符时保持原生设置，不做半套重排。
    if (!numberRow || !titleRow || !modeRow) return null;
    var number = numberRow.querySelector('input[type=number]');
    var parent = titleRow.parentNode;

    // 用一个注释占住原设置行的位置；销毁或宿主重绘时按原顺序把三项都还回去。
    var placeholder = document.createComment(' bs-rrt-settings ');
    parent.insertBefore(placeholder, titleRow);

    var panel = document.createElement('div');
    panel.className = 'bs-rrt';
    var widthSection = makeSettingsSection(
      'width',
      '↔',
      '右侧推荐栏宽度',
      '只调整推荐栏宽度；与标题是否完整显示互不影响。'
    );
    var titleSection = makeSettingsSection(
      'title',
      'Aa',
      '推荐标题',
      '只处理右侧推荐视频的标题；与推荐栏宽度互不影响。'
    );

    var details = document.createElement('details');
    details.className = 'bs-rrt-more';
    var summary = document.createElement('summary');
    summary.textContent = '自定义宽度（px）';
    details.append(summary);

    var group = document.createElement('div');
    group.className = 'bs-rrt-presets';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', '右侧推荐栏宽度方案');
    var radios = [];
    PRESETS.forEach(function (preset) {
      var choice = document.createElement('label');
      choice.className = 'bs-rrt-choice' + (preset.fun ? ' bs-rrt-choice--fun' : '');
      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'bs-rrt-width';
      radio.value = String(preset.width);
      var copy = document.createElement('span');
      copy.className = 'bs-rrt-copy';
      var name = document.createElement('strong');
      name.textContent = preset.name;
      var description = document.createElement('small');
      description.textContent = preset.description;
      copy.append(name, description);
      choice.append(radio, copy);
      group.append(choice);
      radios.push(radio);
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        if (preset.width === 'unlimited') {
          details.open = false;
          if (currentWidthMode() !== 'unlimited') api.settings.set('widthMode', 'unlimited');
          return;
        }
        if (currentWidthMode() === 'unlimited') api.settings.set('widthMode', 'fixed');
        number.value = String(preset.width);
        details.open = false;
        // 走宿主原生 number 输入框的 change 路径：保存、广播和“已保存”提示都由宿主负责。
        number.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });

    details.append(numberRow);
    widthSection.body.append(group, details);
    titleSection.body.append(titleRow, modeRow);
    panel.append(widthSection.section, titleSection.section);
    parent.insertBefore(panel, placeholder);

    function currentWidthMode() {
      return widthModeFrom(api.settings && typeof api.settings.get === 'function'
        ? api.settings.get('widthMode')
        : undefined);
    }

    function syncFromWidth(rawValue, rawMode) {
      var width = cleanWidth(rawValue);
      var unlimited = widthModeFrom(arguments.length > 1 ? rawMode : currentWidthMode()) === 'unlimited';
      number.value = String(width);
      details.hidden = unlimited;
      if (unlimited) details.open = false;
      var matched = false;
      for (var j = 0; j < radios.length; j++) {
        var isInfinite = radios[j].value === 'unlimited';
        var on = unlimited ? isInfinite : (!isInfinite && Number(radios[j].value) === width);
        radios[j].checked = on;
        if (on) matched = true;
      }
      // 当前是手填的其它数值时，自动展开高级区域，避免看起来“没有选中任何方案”。
      if (!unlimited && !matched) details.open = true;
      return width;
    }

    function handleNumberChange() {
      syncFromWidth(number.value, currentWidthMode());
    }
    function handleSettings(values) {
      syncFromWidth(values && values.rightWidth, values && values.widthMode);
    }

    number.addEventListener('change', handleNumberChange);
    api.on('settings', handleSettings);
    details.open = false;
    syncFromWidth(readWidth());

    var destroyed = false;
    function restore() {
      if (destroyed) return;
      destroyed = true;
      number.removeEventListener('change', handleNumberChange);
      if (placeholder.parentNode) {
        parent.insertBefore(titleRow, placeholder);
        parent.insertBefore(modeRow, placeholder);
        parent.insertBefore(numberRow, placeholder);
        placeholder.remove();
      }
      if (panel.parentNode) panel.remove();
    }
    return { restore: restore };
  }

  apply();
  api.on('settings', apply);
})();
