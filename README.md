# 小羊 · 设计档案（Design Archive · UI & AI Product Design）

个人设计档案站，视觉与交互沿用「脑雾灵感库」的春夏浅色风格。

- **项目作品**：左侧分类树（全部 / B 端 / 移动端 / 平面）+ 3 列卡片，点卡片打开逐页画廊（左 72% 浏览 + 右 28% 项目信息）。
- **设计资产**：组件库汇集 / Icon 汇集，场景筛选 + 搜索 + 卡片墙 + 点击展开规范弹窗。
- **产品思维**：方法论与模板卡片 + 全文阅读。

## 数据维护
- `data/works.json`：项目列表。真实界面图放入 `assets/works/`，然后填写项目的 `cover` 与 `screens`（每项 `{no,label,pageType,image}`）；为空时显示「界面图待从 Figma / 蓝湖同步」占位封面。`colors` 填写色值后在右侧显示可复制色板。
- `data/assets.json`：组件库初稿 Token 与 Icon 套系 SVG。
- `data/docs.json`：产品思维文档（Markdown）。
