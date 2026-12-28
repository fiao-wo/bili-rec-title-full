# 完整显示推荐标题 · Bili-Space 插件

把 B 站视频页右侧「接下来播放 / 推荐」卡片的标题从两行截断改成完整换行。默认始终展开，也可以在设置里改成悬停或键盘聚焦时展开。

**当前状态（2026-12-28）：** v0.1.0 已在 Bili-Space 1.0.9 的实际客户端中验收通过，并已上架 Bili-Space 内置插件市场。

- 源码与发布：<https://github.com/fiao-wo/bili-rec-title-full>
- 下载：[v0.1.0 Release](https://github.com/fiao-wo/bili-rec-title-full/releases/tag/v0.1.0)
- 问题反馈：<https://github.com/fiao-wo/bili-rec-title-full/issues>

![现状与导入插件后的本地预览](preview.png)

## 为什么改缩放没用

B 站视频页的原始样式给右栏标题写了：

```css
.video-page-card-small .card-box .info .title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

`-webkit-line-clamp: 2` 固定最多两行，缩放页面只会把这两行等比放大，不会多显示一个字。插件只针对右栏推荐列表解除这条截断：

```css
.recommend-list-v1 .video-page-card-small .card-box .info .title { ... }
```

不改字号、缩略图、UP 主、播放量，也不碰推荐列表以外的卡片。

## 文件

- `bili-rec-title-full.js`：单个文件插件，可直接导入。
- `preview.png`：上面那张本地渲染预览。样例来自实际抓取的视频页卡片，缩略图是占位色块；它**不是** Bili-Space 窗口截图。
- `LICENSE`：MIT 许可证。

## 安装

**从市场安装：** 打开 Bili-Space 的 **设置 → 扩展插件 → 插件市场**，搜索「完整显示推荐标题」或 `bili-rec-title-full`，一键安装启用。

**从 GitHub Release 安装：** 从 [v0.1.0 Release](https://github.com/fiao-wo/bili-rec-title-full/releases/tag/v0.1.0) 下载 `bili-rec-title-full.js`，再按下面的手动步骤导入。

**手动安装：**

1. 打开 Bili-Space 的 **设置 → 扩展插件 → 导入插件…**（若还没有这个入口，按通知里的版本提示先更新 Bili-Space）。
2. 选择 `bili-rec-title-full.js`，导入后立即启用，不需要刷新。

在同一个设置页的插件卡片里调整「标题显示方式」；禁用或删除插件会立即还原。

插件只做页面样式注入，不申请 `native` 权限、不联网、不读账号数据，没有定时器或 DOM 监听。

## 两种显示方式

- **始终展开（默认）**：每个推荐标题最多按其内容需要换行，标题、UP 主、播放量顺次向下排。
- **悬停 / 键盘聚焦时展开**：列表平时仍是紧凑的两行预览；鼠标移入整张卡片，或用 Tab 聚焦标题链接时显示全文，移出或失焦后收起。适合觉得「始终展开」让右栏太长的时候。

## 验证到哪一步

**已经验证：**

- 2026-12-28 在 Bili-Space 1.0.9 的实际客户端中导入启用，用户验收通过，功能实现。
- `node --check` 通过。
- 在 Chromium headless 中加载 B 站视频页真实样式表（2026-12-27 抓取，578,916 字节）和页面里的 20 张真实推荐卡片，按 Bili-Space 的宿主行为模拟 `header` / `page` 两个视图、设置读取与 `settings` 广播：
  - 改动前有 5 条标题被截断（`clientHeight` 38px、`scrollHeight` 57px，即两行放不下三行；其余 15 条本来就能在两行内放下）。
  - 始终展开后 20/20 标题均为 `display: block`、`-webkit-line-clamp: none`、`overflow: visible`，`clientHeight === scrollHeight`；那 5 条从两行展开为完整三行，UP 主和播放量随之下移，没有重叠。
  - 在 `.recommend-list-v1` 外放一个相同的卡片作对照，它仍保持两行截断，说明改动只影响推荐列表。
  - 切换到悬停模式时，所有卡片恢复到改动前的两行；用真实鼠标移动事件悬停目标卡片时只有它展开，移出后收起；对标题链接调用焦点时通过 `:focus-within` 展开，失焦后收起。
  - 在模拟宿主中从默认值切到悬停再切回始终展开，页面视图都随着 `settings` 事件即时重新应用样式。
- 读过本机 Bili-Space 1.0.9 的 `assets/plugins.js` 和 `docs/PLUGINS.md`：其中 `api.css`、`api.settings.define/get`、`api.on('settings', …)` 和跨视图广播的行为与插件所用的一致。插件不使用任何未在这些文件里看到的接口。

**已知边界：**

- 这个选择器只覆盖已确认的 `.recommend-list-v1 .video-page-card-small`。如果 B 站改版换了类名，或 Bili-Space 之后的版本覆写了这一区域，需要同步调整选择器；特殊推广卡片（`.video-page-special-card-small`）不在范围内。

## 验收要点

| 场景 | 预期 |
| --- | --- |
| 打开任意 B 站视频页，右栏有长标题 | 默认直接看到完整标题，没有省略号截断 |
| 设置 → 标题显示方式 → 悬停 / 键盘聚焦时展开 | 列表立即恢复两行预览；悬停卡片或 Tab 聚焦标题后显示全文 |
| 禁用插件 | 立刻恢复原来的两行截断，无需重启或刷新 |

## 许可证

[MIT](LICENSE) © 2026 fiao-wo
