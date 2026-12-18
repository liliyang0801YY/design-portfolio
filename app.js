(function () {
  "use strict";
  var state = { tab: "featured", q: "", cat: "all", group: null, child: null, treeQ: "" };
  var collapsed = {};
  var gal = null;
  var DATA = { works: null, assets: null, docs: null };
  var resTab = "components";
  var compScene = null, compQ = "", iconScene = null, iconQ = "";
  var cgLib = null, cgPage = 1, cgSeg = "全部", cgTab = 0, cgChip = 0;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var CATL = { B: "B 端", C: "移动端", P: "平面" };
  var CATC = { B: "cat-b", C: "cat-c", P: "cat-p" };
  function catLabel(k) { return CATL[k] || k; }
  var CARET = '<svg class="caret" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
  var FOLDER = '<svg class="fi" viewBox="0 0 24 24"><path d="M3.5 7A2 2 0 0 1 5.5 5h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></svg>';
  var ICON = {
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'
  };
  var PENDING = "界面图整理中";

  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 1600); }
  function copy(text, msg) {
    var done = function () { toast(msg || "已复制"); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); } else { fallback(); }
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { toast("复制失败，请手动选择"); } ta.remove(); }
  }
  function matchQ(fields, q) { if (!q) return true; return fields.join(" ").toLowerCase().indexOf(q.toLowerCase()) > -1; }

  /* ---------- tabs ---------- */
  function setTab(tab) {
    if (["featured", "works", "assets", "thinking"].indexOf(tab) < 0) tab = "featured";
    state.tab = tab;
    $$(".tab").forEach(function (b) { var on = b.dataset.tab === tab; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
    $$(".view").forEach(function (v) { v.hidden = v.id !== "view-" + tab; });
    $("#search").placeholder = { featured: "搜索项目、分类、标签…", works: "搜索项目、分类、标签…", assets: "搜索组件库、图标套系…", thinking: "搜索文档：架构、规范、AI 工作流…" }[tab];
    window.scrollTo(0, 0);
    render();
  }
  function render() {
    if (state.tab === "featured") renderFeatured();
    else if (state.tab === "works") renderWorks();
    else if (state.tab === "assets") renderAssets();
    else renderDocs();
  }

  /* ---------- works ---------- */
  function items() { return DATA.works.items || []; }
  function pageTypesOf(it) { var a = []; (it.screens || []).forEach(function (s) { if (s.pageType && a.indexOf(s.pageType) < 0) a.push(s.pageType); }); return a; }
  function inChild(it, child) { return (it.subgroups || []).indexOf(child) > -1 || pageTypesOf(it).indexOf(child) > -1; }
  function itemText(it) { return [it.title, it.subtitle, it.summary, it.role, catLabel(it.category), it.group, (it.subgroups || []).join(" "), (it.tags || []).join(" "), (it.highlights || []).join(" "), (it.screens || []).map(function (s) { return s.label + " " + s.pageType; }).join(" ")]; }
  function inScope() { return items().filter(function (it) { return state.cat === "all" || it.category === state.cat; }); }
  function inGroupScope() { return inScope().filter(function (it) { return (!state.group || it.group === state.group) && (!state.child || inChild(it, state.child)); }); }
  function worksFiltered() { return inGroupScope().filter(function (it) { return matchQ(itemText(it), state.q); }); }

  function placeholder(it, big) {
    var idx = items().filter(function (x) { return x.category === it.category; }).indexOf(it) + 1;
    var short = it.coverLabel || it.title.replace(/（.*?）/g, "");
    return '<div class="cover-ph ph-' + it.category.toLowerCase() + (big ? " big" : "") + '">' +
      '<span class="ph-kicker">' + esc(catLabel(it.category)) + " · " + (idx < 10 ? "0" : "") + idx + "</span>" +
      '<strong class="ph-title">' + esc(short) + "</strong>" +
      (it.subtitle ? '<span class="ph-sub">' + esc(it.subtitle) + "</span>" : "") +
      '<span class="ph-pending"><i></i>' + PENDING + "</span></div>";
  }
  function coverOf(it) {
    var img = it.cover || ((it.screens || [])[0] || {}).image;
    if (img) return '<img src="' + esc(img) + '" alt="' + esc(it.title) + '" loading="lazy">';
    return placeholder(it, false);
  }
  function workCard(it) {
    var n = (it.screens || []).length;
    return '<article class="card work-card" tabindex="0" role="button" data-work="' + esc(it.id) + '" aria-label="查看 ' + esc(it.title) + '">' +
      '<div class="thumb-wrap' + (coverOf(it).indexOf("<img") === 0 ? " fig-cover" : "") + '">' + coverOf(it) +
        '<div class="badge-row"><span class="badge ' + CATC[it.category] + '">' + esc(catLabel(it.category)) + "</span>" + (it.status ? '<span class="badge">' + esc(it.status) + "</span>" : "") + "</div>" +
        (n ? '<span class="badge dark screen-n">' + n + " 屏</span>" : "") +
      "</div>" +
      '<div class="card-body"><h3 class="card-title">' + esc(it.title) + '</h3><p class="card-sub">' + esc(it.subtitle || "") + "</p>" +
      '<div class="meta-row"><div class="tags">' + (it.tags || []).slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      ((it.colors || []).length ? '<div class="dots">' + it.colors.slice(0, 4).map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join("") + "</div>" : '<span class="source role-src">' + esc(it.role || "") + "</span>") +
      "</div></div></article>";
  }
  function renderTree() {
    var tx = DATA.works.taxonomy, all = items(), q = state.treeQ.toLowerCase();
    var segs = [{ k: "all", l: "全部" }].concat(tx.categories.map(function (c) { return { k: c.key, l: c.label }; }));
    $("#side-seg").innerHTML = segs.map(function (s) { var cn = s.k === "all" ? all.length : all.filter(function (it) { return it.category === s.k; }).length; return '<button role="tab" data-cat="' + s.k + '" class="' + (state.cat === s.k ? "active" : "") + '">' + s.l + '<sup>' + cn + "</sup></button>"; }).join("");
    var scope = inScope();
    var allLabel = state.cat === "all" ? "全部作品" : "全部" + (state.cat === "B" ? " " : "") + catLabel(state.cat);
    var html = '<button class="tn all ' + (!state.group ? "active" : "") + '" data-node="all">' + FOLDER + '<span class="tl">' + esc(allLabel) + '</span><span class="tc">' + scope.length + "</span></button>";
    tx.categories.forEach(function (c) {
      if (state.cat !== "all" && c.key !== state.cat) return;
      var catItems = all.filter(function (it) { return it.category === c.key; });
      var catHit = !q || c.label.toLowerCase().indexOf(q) > -1;
      var groups = c.groups.map(function (g) {
        var gItems = catItems.filter(function (it) { return it.group === g.name; });
        var projHit = gItems.some(function (it) { return itemText(it).join(" ").toLowerCase().indexOf(q) > -1; });
        var kids = (g.children || []).filter(function (k) { return !q || catHit || projHit || g.name.toLowerCase().indexOf(q) > -1 || k.toLowerCase().indexOf(q) > -1; });
        var hit = catHit || projHit || g.name.toLowerCase().indexOf(q) > -1 || kids.length > 0;
        return { g: g, kids: q ? kids : (g.children || []), hit: hit };
      }).filter(function (x) { return x.hit; });
      if (q && !groups.length) return;
      var ckey = "c:" + c.key, cOpen = q ? true : !collapsed[ckey];
      if (state.cat === "all") {
        html += '<button class="tn cat ' + (cOpen ? "open" : "") + '" data-fold="' + ckey + '">' + CARET + FOLDER + '<span class="tl">' + esc(c.label) + '</span><span class="tc">' + catItems.length + "</span></button>";
      }
      if (!cOpen && state.cat === "all") return;
      html += '<div class="tg' + (state.cat === "all" ? " nested" : "") + '">';
      groups.forEach(function (x) {
        var g = x.g, gItems = catItems.filter(function (it) { return it.group === g.name; });
        var gkey = "g:" + c.key + ":" + g.name, hasKids = (g.children || []).length > 0;
        var gOpen = q ? true : !collapsed[gkey];
        var gActive = state.group === g.name && state.cat === c.key && !state.child;
        html += '<div class="tn-row"><button class="tn grp ' + (gActive ? "active" : "") + (gOpen ? " open" : "") + (gItems.length ? "" : " zero") + '" data-group="' + esc(g.name) + '" data-gcat="' + c.key + '" title="' + esc(g.name) + '">' +
          (hasKids ? '<span class="caret-btn" data-fold="' + gkey + '">' + CARET + "</span>" : '<span class="caret-sp"></span>') + FOLDER + '<span class="tl">' + esc(g.name) + '</span><span class="tc">' + gItems.length + "</span></button></div>";
        if (hasKids && gOpen) {
          html += '<div class="tk">';
          x.kids.forEach(function (k) {
            var n = gItems.filter(function (it) { return inChild(it, k); }).length;
            var on = state.child === k && state.group === g.name;
            html += '<button class="tn kid ' + (on ? "active" : "") + (n ? "" : " zero") + '" data-child="' + esc(k) + '" data-group="' + esc(g.name) + '" data-gcat="' + c.key + '"><span class="dot"></span><span class="tl">' + esc(k) + '</span><span class="tc">' + n + "</span></button>";
          });
          html += "</div>";
        }
      });
      html += "</div>";
    });
    if (q && html.indexOf("tn grp") < 0) html += '<p class="tree-empty">没有匹配的项目或分类</p>';
    $("#tree").innerHTML = html;
  }
  function renderWorks() {
    renderTree();
    var title = "全部作品";
    if (state.child) title = state.child;
    else if (state.group) title = state.group;
    else if (state.cat !== "all") title = catLabel(state.cat) + "设计";
    $("#works-title").textContent = title;
    var list = worksFiltered(), base = inGroupScope().length, scopeN = inScope().length;
    var sub = !!state.q;
    $("#works-count").textContent = sub ? list.length + " / 共 " + base + " 项" : base + " 项";
    $("#works-reset").hidden = !(state.q || state.group || state.child || state.cat !== "all");
    var intro = $("#works-intro");
    intro.textContent = state.cat === "all" && !state.group ? DATA.works.profile.summary + "。" : "";
    intro.hidden = !intro.textContent;
    $("#works-grid").innerHTML = list.map(workCard).join("");
    var empty = $("#works-empty");
    empty.hidden = list.length > 0;
    if (!list.length) {
      if (!state.q && state.cat === "P") empty.innerHTML = '<div class="cover-ph ph-p empty-ph"><span class="ph-kicker">平面设计</span><strong class="ph-title">' + esc(state.group || "平面设计作品") + '</strong><span class="ph-pending"><i></i>作品整理中，待上传</span></div><p>这一分类的平面作品还在整理，上传后会出现在这里。</p>';
      else if (!state.q && base === 0 && scopeN > 0) empty.innerHTML = "<p>当前分类下暂无作品。</p>";
      else empty.innerHTML = "<p>没有符合条件的作品，换个分类或关键词试试。</p>";
    }
  }

  /* ---------- gallery modal ---------- */
  function pages(it) {
    var a = [];
    if (it.cover) a.push({ no: "00", label: "封面", pageType: "封面", image: it.cover });
    (it.screens || []).forEach(function (s) { if (s.image) a.push(s); });
    return a;
  }
  function openWork(id) {
    var it = items().filter(function (x) { return x.id === id; })[0];
    if (!it && (id === "wendao" || id === "vsim")) {
      var pref = id === "wendao" ? "wendao-" : "vsim-";
      var grp = items().filter(function (x) { return x.id.indexOf(pref) === 0; });
      if (grp.length) {
        var allSc = [];
        grp.forEach(function (g) { (g.screens || []).forEach(function (s) { allSc.push({ no: (allSc.length + 1 < 10 ? "0" : "") + (allSc.length + 1), label: s.label, pageType: s.pageType || g.title, image: s.image }); }); });
        it = id === "wendao"
          ? { id: "wendao", category: "B", group: "闻道之萌 AI 新能源实训平台", title: "闻道之萌 AI 新能源实训平台（0-1 全端合集）", subtitle: "原型图 + 教师端 + 学生端 + 管理端", role: "产品设计 + UI 设计", timeline: "2025.11 – 2026.12", status: "已上线", curation: "共 " + allSc.length + " 屏精选界面", summary: "0-1 兼任产品与 UI，覆盖原型图、门户/教师/学生/管理多端工作流与 RBAC 权限体系。", tags: ["B 端 0-1", "AI 教学", "产品+UI"], colors: ["#0D9488", "#2563EB", "#10B981", "#142119"], screens: allSc }
          : { id: "vsim", category: "B", group: "虚拟仿真实训平台", title: "高校虚拟仿真实训平台（5 套合集）", subtitle: "A/O 污水处理 VR、钢铁连铸、冷库、集成电路封装、AI+氢燃料无人机", role: "UI / 交互设计", timeline: "2025 – 2026", status: "5 套已上线", curation: "共 " + allSc.length + " 屏精选界面", summary: "5 套高校工业与环保虚拟仿真教学系统完整合集，覆盖 VR 沉浸界面、DCS 中控与三维实训 HUD。", tags: ["虚拟仿真", "VR / HUD", "已上线"], colors: ["#0D9488", "#0EA5E9", "#EA580C", "#0F172A"], screens: allSc };
      }
    }
    if (!it) return;
    gal = { it: it, pages: pages(it), idx: 0, zoom: false };
    renderGallery(); openModal(); $("#modal").classList.add("gallery-mode");
  }
  function renderGallery() {
    var it = gal.it, ps = gal.pages, p = ps[gal.idx], multi = ps.length > 1;
    var crumb = [catLabel(it.category), it.group].concat(state.child ? [state.child] : []).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("<i>›</i>");
    var stage;
    if (!ps.length) {
      stage = '<div class="gcanvas ph-canvas">' + placeholder(it, true) + '</div><div class="gcaption"><span>00 · 项目封面</span><span>' + PENDING + "</span></div>";
    } else {
      var thumbs = ps.map(function (s, i) { return '<button class="gthumb ' + (i === gal.idx ? "active" : "") + '" data-gidx="' + i + '" title="' + esc(s.no + " · " + (s.full || s.label)) + '"><span class="gthumb-img"><img src="' + esc(s.image) + '" alt="' + esc(s.label) + '"></span><span class="gthumb-lb"><b>' + esc(s.no) + "</b>" + esc(s.label) + "</span></button>"; }).join("");
      stage = '<div class="gcanvas' + (gal.zoom ? " zoom" : "") + (isTall(p) ? " tall" : "") + '" id="gcanvas"><img id="gimg" src="' + esc(p.image) + '" alt="' + esc(it.title + " · " + p.label) + '"></div>' +
        (multi ? '<button class="gnav prev" data-gstep="-1" aria-label="上一页"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button><button class="gnav next" data-gstep="1" aria-label="下一页"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>' : "") +
        '<div class="gcaption"><span>' + esc(p.no) + " · " + esc(p.label) + (p.pageType ? " · " + esc(p.pageType) : "") + "</span><span>" + (gal.idx + 1) + " / " + ps.length + (multi ? " · 点击图片放大，← → 切换" : " · 点击图片放大") + "</span></div>" +
        (multi ? '<div class="gthumbs">' + thumbs + "</div>" : "");
    }
    var colors = it.colors || [];
    var sw = colors.length ? '<div class="swatches">' + colors.map(function (c) { return '<button class="swatch" data-hex="' + esc(c) + '" title="点击复制 ' + esc(c) + '"><i style="background:' + esc(c) + '"></i><span>' + esc(c) + "</span></button>"; }).join("") + "</div>" : "";
    var screenList = ps.length > 1 ? '<div class="gscreens"><p class="block-title">本项目包含</p><ol>' + ps.map(function (s) { return "<li><b>" + esc(s.no) + "</b> " + esc(s.label) + " <span>" + esc(s.pageType || "") + "</span></li>"; }).join("") + "</ol></div>" : "";
    $("#modal-body").innerHTML = '<div class="gallery"><div class="gstage">' + stage + "</div>" +
      '<aside class="ginfo">' +
        '<div class="gcrumb">' + crumb + "</div>" +
        '<h2 id="modal-title">' + esc(it.title) + '</h2><p class="sub">' + esc(it.subtitle || "") + "</p>" +
        '<dl class="gmeta"><dt>角色</dt><dd>' + esc(it.role || "—") + "</dd>" +
          (it.timeline ? "<dt>时间</dt><dd>" + esc(it.timeline) + "</dd>" : "") +
          (it.status ? "<dt>状态</dt><dd>" + esc(it.status) + "</dd>" : "") +
          (it.source ? "<dt>源文件</dt><dd>" + esc(it.source) + "</dd>" : "") + (it.curation ? "<dt>展示</dt><dd>" + esc(it.curation) + "</dd>" : "") + "</dl>" +
        '<div class="gblock"><p class="block-title">项目概述</p><p class="gsummary">' + esc(it.summary || "") + "</p></div>" +
        ((it.highlights || []).length ? '<div class="gblock"><p class="block-title">设计亮点</p><ul class="notes">' + it.highlights.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>" : "") +
        screenList +
        (colors.length ? '<div class="gblock"><p class="block-title">配色 · 点击复制</p>' + sw + "</div>" : "") +
        ((it.tags || []).length ? '<div class="gblock"><p class="block-title">标签</p><div class="tags">' + it.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></div>" : "") +
      "</aside></div>";
  }
  function isTall(p) { var im = p && p.image || ""; return /works-v4\/(shike|xiaobangshou|meikejian)\//.test(im) && p.w && p.h ? p.h / p.w > 2.05 : /works-v4\/shike\//.test(im); }
  function gstep(d) { if (!gal || gal.pages.length < 2) return; gal.idx = (gal.idx + d + gal.pages.length) % gal.pages.length; gal.zoom = false; renderGallery(); }
  function closeDrawer() { var sd = $("#side"); if (!sd) return; sd.classList.remove("open"); $("#side-backdrop").hidden = true; $("#drawer-btn").setAttribute("aria-expanded", "false"); }

  /* ---------- assets: components ---------- */
  var CG_SPEC = {
    btn: ["按钮高度：大 40px / 中 32px（移动端 44px）/ 小 24px", "左右内边距：大 16px / 中 12–16px / 小 8px", "主按钮一个区域只放一个，次要操作用次按钮或文字按钮", "禁用态透明度约 40%，不可点击"],
    tag: ["Tag 高度 22px，左右内边距 8px，字号 12px", "状态色含义全站一致，并配合文字说明", "数量徽章最小 18×18px，超过 99 显示 99+"],
    filter: ["筛选控件高度与按钮一致", "控件间距 8–12px，筛选区与表格间距 16px", "「查询」为主按钮，「重置」为次按钮"],
    form: ["单选 / 复选框 16px，与文字间距 8px", "Switch 宽 40–44px、高 22–24px", "分段控制器高度 32px，选中项白底 + 轻阴影"],
    kpi: ["卡片内边距 20–24px，卡片间距 16px", "指标名称 14px 灰色，主数字 28–32px 半粗", "以下数字仅为组件演示，不代表项目数据"],
    table: ["表头高 44–48px，背景浅灰", "数据行高 48px，单元格左右内边距 16px", "状态用胶囊 Tag；分页器右对齐"],
    feedback: ["Toast 停留 2–3 秒", "确认弹窗宽 400–520px，按钮右对齐", "空状态说明文字 14px 灰色，可附主操作"],
    mobile: ["手机画板 375×812，左右安全边距 16px", "顶部导航栏高 44px", "底部 TabBar 高 50px + 底部安全区", "可点击区域不小于 44×44px"]
  };
  function cgSpec(k) { return '<button class="cg-spec-btn" data-cg-spec="' + k + '">查看规范</button><div class="cg-spec" data-cg-specbox="' + k + '" hidden><ul>' + CG_SPEC[k].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>"; }
  function cgBlock(k, no, title, desc, body, wide) { var sp = cgSpec(k); return '<section class="cg-block' + (wide ? " wide" : "") + '"><header class="cg-head"><div><h3><span>' + no + "</span>" + title + "</h3><p>" + desc + "</p></div>" + sp.split("<div")[0] + "</header>" + "<div" + sp.split("<div")[1] + '<div class="cg-body">' + body + "</div></section>"; }
  var CGI = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    empty: '<svg viewBox="0 0 120 80"><rect x="24" y="14" width="72" height="54" rx="8"/><path d="M24 30h72M36 42h30M36 52h44"/><circle cx="88" cy="58" r="12"/><path d="m97 67 8 8"/></svg>'
  };
  var CG_TONE = { "进行中": "info", "已完成": "ok", "待审核": "warn", "异常告警": "bad", "草稿": "gray" };
  var CG_ROWS = [["KC-101", "设计基础", "教师端", "进行中"], ["KC-102", "交互方法", "学生端", "已完成"], ["KC-103", "品牌实训", "教师端", "待审核"], ["KC-104", "版式练习", "学生端", "草稿"], ["KC-105", "动效入门", "教师端", "进行中"], ["KC-106", "用户研究", "管理端", "已完成"]];
  function cgTable() {
    var rows = CG_ROWS.slice((cgPage - 1) * 3, cgPage * 3);
    return '<div class="ui-table-wrap"><table class="ui-table"><thead><tr><th>编号</th><th>名称</th><th>所属端</th><th>状态</th><th class="r">操作</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td class="mono">' + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + '</td><td><span class="ui-tag ' + CG_TONE[r[3]] + '">' + r[3] + '</span></td><td class="r"><button class="ui-link" data-cg-toast="已打开「' + r[1] + "」详情（演示）\">查看</button><button class=\"ui-link\" data-cg-toast=\"进入「" + r[1] + "」编辑（演示）\">编辑</button></td></tr>"; }).join("") +
      '</tbody></table></div><div class="ui-pager"><span>共 ' + CG_ROWS.length + ' 条（演示数据）</span>' + [1, 2].map(function (n) { return '<button class="pg' + (n === cgPage ? " active" : "") + '" data-cg-page="' + n + '">' + n + "</button>"; }).join("") + "</div>";
  }
  function cgBars(vals) { return '<div class="kpi-bars">' + vals.map(function (v, i) { return '<i style="height:' + v + '%" class="' + (i === vals.length - 1 ? "last" : "") + '"></i>'; }).join("") + "</div>"; }
  function cgGallery() {
    var b = [];
    b.push(cgBlock("btn", "①", "按钮与操作层级", "主次分明，点一下有按压反馈",
      '<div class="cg-row"><button class="ui-btn primary">主按钮</button><button class="ui-btn secondary">次按钮</button><button class="ui-btn outline">线框按钮</button><button class="ui-btn text">文字按钮</button><button class="ui-btn danger">危险按钮</button><button class="ui-btn secondary icon" aria-label="新增">' + CGI.plus + '</button><button class="ui-btn primary" disabled>禁用态</button></div>' +
      '<div class="cg-row cg-sub"><span class="cg-lbl">尺寸</span><button class="ui-btn primary lg">大</button><button class="ui-btn primary">中</button><button class="ui-btn primary sm">小</button></div>'));
    b.push(cgBlock("tag", "②", "状态标签与徽章", "高频状态、数量徽章、角色标签",
      '<div class="cg-row">' + ["进行中", "已完成", "待审核", "异常告警", "草稿"].map(function (t) { return '<span class="ui-tag ' + CG_TONE[t] + '"><i></i>' + t + "</span>"; }).join("") + "</div>" +
      '<div class="cg-row cg-sub"><span class="cg-lbl">徽章</span><span class="ui-badge-wrap">消息<span class="ui-badge">8</span></span><span class="ui-badge-wrap">待办<span class="ui-badge">99+</span></span><span class="ui-dot"></span></div>' +
      '<div class="cg-row cg-sub"><span class="cg-lbl">角色</span><span class="ui-role">教师端</span><span class="ui-role">学生端</span><span class="ui-role">管理端</span></div>'));
    b.push(cgBlock("filter", "③", "输入框与筛选栏", "列表页顶部标准筛选组合，可直接输入和点选",
      '<div class="ui-filter"><label class="ui-input">' + CGI.search + '<input type="search" placeholder="搜索名称 / 编号"></label>' +
      '<label class="ui-select"><select><option>全部所属端</option><option>教师端</option><option>学生端</option><option>管理端</option></select>' + CGI.down + "</label>" +
      '<label class="ui-select"><select><option>全部状态</option><option>进行中</option><option>已完成</option><option>待审核</option></select>' + CGI.down + "</label>" +
      '<button class="ui-btn secondary" data-cg-reset>重置</button><button class="ui-btn primary" data-cg-toast="已按条件查询（演示）">查询</button></div>', true));
    b.push(cgBlock("form", "④", "表单控件与开关", "单选、复选、开关、滑块、分段控制器，都可点按",
      '<div class="cg-row"><label class="ui-radio"><input type="radio" name="cg-r" checked><i></i>按课程</label><label class="ui-radio"><input type="radio" name="cg-r"><i></i>按角色</label></div>' +
      '<div class="cg-row cg-sub"><label class="ui-check"><input type="checkbox" checked><i></i>站内通知</label><label class="ui-check"><input type="checkbox"><i></i>邮件通知</label><label class="ui-check"><input type="checkbox" disabled><i></i>禁用</label></div>' +
      '<div class="cg-row cg-sub"><span class="cg-lbl">开关</span><label class="ui-switch"><input type="checkbox" checked><i></i></label><span class="cg-lbl">滑块</span><input class="ui-range" type="range" min="0" max="100" value="60" aria-label="滑块"></div>' +
      '<div class="cg-row cg-sub"><div class="ui-seg" id="cg-seg">' + ["全部", "本周", "本月"].map(function (s) { return '<button data-cg-seg="' + s + '" class="' + (cgSeg === s ? "active" : "") + '">' + s + "</button>"; }).join("") + "</div></div>"));
    b.push(cgBlock("kpi", "⑤", "指标卡片（KPI Card）", "仪表盘 / 后台常用数据卡（演示占位数字）",
      '<div class="kpi-grid">' + [["指标 A", "—", [40, 55, 48, 62, 70, 66, 82]], ["指标 B", "—", [60, 52, 58, 50, 64, 70, 74]], ["指标 C", "—", [80, 72, 75, 64, 58, 52, 46]]].map(function (k) { return '<div class="kpi"><span class="kpi-name">' + k[0] + '</span><div class="kpi-main"><strong>' + k[1] + '</strong>' + cgBars(k[2]) + '</div><span class="kpi-trend">演示占位</span></div>'; }).join("") + "</div>", true));
    b.push(cgBlock("table", "⑥", "B 端数据表格与分页", "示例表，点分页可切页", '<div id="cg-table">' + cgTable() + "</div>", true));
    b.push(cgBlock("feedback", "⑦", "反馈与弹窗", "轻提示、确认弹窗、空状态",
      '<div class="fb-grid"><div class="fb-left"><div class="cg-row"><button class="ui-btn primary" data-cg-toast="保存成功（演示）">弹出 Toast</button><button class="ui-btn danger" data-cg-modal>打开确认弹窗</button></div>' +
      '<div class="ui-toast-demo"><i>✓</i><span>保存成功</span></div><p class="cg-hint">Toast 轻提示样式示例</p></div>' +
      '<div class="ui-empty">' + CGI.empty + '<strong>暂无数据</strong><span>还没有符合条件的内容，试试调整筛选条件</span><button class="ui-btn primary" data-cg-toast="已打开新建（演示）">新建</button></div></div>'));
    b.push(cgBlock("mobile", "⑧", "移动端常用组件", "手机框内预览，分类胶囊和底部 TabBar 可切换",
      '<div class="phone"><div class="ph-status"><span>9:41</span><span>●●●</span></div><div class="ph-nav"><span>‹</span><strong>列表页</strong><span>⌕</span></div>' +
      '<div class="ph-chips" id="cg-chips">' + ["全部", "推荐", "检测", "服务", "预约"].map(function (c, i) { return '<button data-cg-chip="' + i + '" class="' + (cgChip === i ? "active" : "") + '">' + c + "</button>"; }).join("") + "</div>" +
      '<div class="ph-cards"><div class="ph-card"><div class="ph-thumb a"></div><div><strong>卡片标题一</strong><span>辅助说明 · 标签</span><em>进行中</em></div></div><div class="ph-card"><div class="ph-thumb b"></div><div><strong>卡片标题二</strong><span>辅助说明 · 标签</span><em>待开始</em></div></div></div>' +
      '<div class="ph-tabbar" id="cg-tabbar">' + [["⌂", "首页"], ["▤", "记录"], ["✦", "AI"], ["☺", "我的"]].map(function (t, i) { return '<button data-cg-tab="' + i + '" class="' + (cgTab === i ? "active" : "") + '"><b>' + t[0] + "</b>" + t[1] + "</button>"; }).join("") + "</div></div>"));
    return b.join("");
  }
  function comps() { return (DATA.assets.components && DATA.assets.components.items) || []; }
  function cgVars(x) {
    return "--p:" + x.primary + ";--p-soft:" + x.primarySoft + ";--r:" + x.radius + ";--rb:" + x.cardRadius + ";--btn-r:" + x.btnRadius +
      ";--bd:" + x.border + ";--fill:" + x.fill + ";--tx:" + x.text + ";--mut:" + x.muted + ";--softbtn:" + x.secondaryBg + ";--shadow:" + x.shadow +
      ";--ctl:" + (x.scene === "C 端移动端" ? "40px" : x.controlHeight) + ";--fs:14px";
  }
  function cgTokensFor(x) {
    return [["主色", x.primary, x.primary], ["圆角", x.radiusLabel || x.radius, ""], ["控件高度", x.controlHeight, ""], ["边框", x.border, ""], ["阴影", x.shadowLabel, ""], ["基础字号", x.font, ""]].map(function (t) {
      return '<button class="cg-token" data-cg-copy="' + esc(t[1]) + '" title="点击复制"><i' + (t[2] ? ' style="background:' + esc(t[2]) + '"' : ' class="plain"') + "></i><span>" + t[0] + "</span><b>" + esc(t[1]) + "</b></button>";
    }).join("");
  }
  function compCard(x) {
    return '<article class="comp-dir-card" tabindex="0" role="button" data-comp-open="' + esc(x.id) + '" style="' + cgVars(x) + '" aria-label="查看 ' + esc(x.name) + ' 组件规范">' +
      '<header class="cdc-head"><div class="cdc-title"><h3>' + esc(x.name) + '</h3><span class="draft-badge">' + esc(x.status) + '</span></div><span class="cdc-scene">' + esc(x.scene) + "</span></header>" +
      '<p class="cdc-source">提炼来源：' + esc(x.source) + "</p>" +
      '<div class="cdc-preview"><div class="cdc-ui"><span class="ui-btn primary">主按钮</span><span class="ui-btn secondary">次按钮</span><span class="ui-tag info"><i></i>进行中</span><span class="cdc-input">' + CGI.search + "搜索</span></div>" +
        '<div class="cdc-tokens"><button class="cdc-tok" data-cg-copy="' + esc(x.primary) + '" title="点击复制主色"><i style="background:' + esc(x.primary) + '"></i>主色 ' + esc(x.primary) + "</button>" +
        '<button class="cdc-tok" data-cg-copy="' + esc(x.radius) + '" title="点击复制圆角"><i class="rad" style="border-radius:' + esc(x.radius) + '"></i>圆角 ' + esc(x.radius) + "</button>" +
        '<button class="cdc-tok" data-cg-copy="' + esc(x.controlHeight) + '" title="点击复制控件高度">控件 ' + esc(x.controlHeight) + "</button></div></div>" +
      '<p class="cdc-note">' + esc(x.summary) + "</p>" +
      '<div class="cdc-tags">' + (x.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      '<footer class="cdc-actions"><button class="btn primary" data-comp-open="' + esc(x.id) + '">查看组件规范</button></footer></article>';
  }
  function renderComponents() {
    var c = DATA.assets.components;
    $("#comp-scene-chips").innerHTML = c.scenes.map(function (v) {
      var n = v === "全部" ? c.items.length : c.items.filter(function (x) { return x.scene === v; }).length;
      return '<button class="chip ' + ((compScene || "全部") === v ? "active" : "") + '" data-cscene="' + esc(v) + '">' + esc(v) + '<span class="n">' + n + "</span></button>";
    }).join("");
    $("#comp-tip").textContent = c.tip;
    var list = comps().filter(function (x) {
      if (compScene && x.scene !== compScene) return false;
      var f = [x.name, x.scene, x.source, x.summary, (x.tags || []).join(" ")];
      return matchQ(f, compQ) && matchQ(f, state.q);
    });
    $("#comp-dir-grid").innerHTML = list.map(compCard).join("");
    $("#comp-count").textContent = (list.length !== c.items.length ? list.length + " / 共 " + c.items.length + " 套" : "共 " + list.length + " 套") + "组件库 · 点卡片查看实景组件规范";
    $("#comp-empty").hidden = list.length > 0;
  }
  function openCompModal(id) {
    var x = comps().filter(function (c) { return c.id === id; })[0]; if (!x) return;
    cgLib = x; cgPage = 1; cgSeg = "全部"; cgTab = 0; cgChip = 0;
    $("#cm-head").innerHTML = '<div class="cm-top"><div class="cm-titles"><div class="cm-title-row"><h2 id="cm-title">' + esc(x.name) + '</h2><span class="cdc-scene">' + esc(x.scene) + '</span><span class="draft-badge">' + esc(x.status) + "</span></div>" +
      '<p class="cm-summary">' + esc(x.summary) + "</p></div>" +
      '<div class="cm-links"><button class="cm-close" data-cm-close aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>' +
      '<div class="cm-tokens"><span class="cm-tok-label">Design Token · 点击复制</span>' + cgTokensFor(x) + "</div>";
    $("#comp-modal").classList.toggle("dark-lib", !!x.dark); $("#cm-body").innerHTML = '<p class="cg-note draft-note">以下组件按这套规范的主色、圆角、边框与控件尺寸渲染，可直接点按交互，点「查看规范」可看尺寸说明。<strong>Token 已按真实设计文件校准。</strong></p>' +
      '<div class="cg-stage" id="cg-stage" style="' + cgVars(x) + '">' + cgGallery() + "</div>" +
      '<div class="cg-modal" id="cg-modal" hidden style="' + cgVars(x) + '"><div class="cg-modal-mask" data-cg-close></div><div class="cg-dialog" role="dialog"><h4>确认删除这条记录？</h4><p>删除后将无法恢复，请确认操作。</p><div class="cg-dialog-act"><button class="ui-btn secondary" data-cg-close>取消</button><button class="ui-btn danger solid" data-cg-confirm>确认删除</button></div></div></div>';
    cmLastFocus = document.activeElement;
    $("#comp-modal").hidden = false; document.body.style.overflow = "hidden"; $("#cm-body").scrollTop = 0; $(".cm-close").focus();
  }

  /* ---------- assets: icons ---------- */
  var cmLastFocus = null, iconModalSet = null;
  function sets() { return (DATA.assets.icons && DATA.assets.icons.sets) || []; }
  function sampleBtn(s, i, sm) { return '<button class="sample icon-sample" data-svg="' + esc(s.id) + ":" + i + '" title="点击复制「' + esc(sm.name) + '」SVG"><span class="ic">' + sm.svg + '</span><em>' + esc(sm.name) + "</em></button>"; }
  function iconCard(s) {
    return '<article class="comp-dir-card icon-dir-card" tabindex="0" role="button" data-icon-open="' + esc(s.id) + '" style="--ic:' + esc(s.accent || "#15997F") + '" aria-label="查看 ' + esc(s.name) + '">' +
      '<header class="cdc-head"><div class="cdc-title"><h3>' + esc(s.name) + '</h3><span class="draft-badge">' + esc(s.status) + '</span></div><span class="cdc-scene">' + esc(s.scene) + "</span></header>" +
      '<div class="samples icon-samples">' + s.samples.slice(0, 12).map(function (sm, i) { return sampleBtn(s, i, sm); }).join("") + "</div>" +
      '<dl class="kv"><dt>风格</dt><dd>' + esc(s.style) + "</dd><dt>适用</dt><dd>" + esc(s.usage) + "</dd><dt>数量</dt><dd>" + s.samples.length + " 枚 · 原创</dd></dl>" +
      '<footer class="cdc-actions"><button class="btn primary" data-icon-open="' + esc(s.id) + '">查看全部图标</button><button class="btn" data-copy-set="' + esc(s.id) + '">' + ICON.copy + "复制整套 SVG</button></footer></article>";
  }
  function renderIcons() {
    var c = DATA.assets.icons;
    $("#icon-scene-chips").innerHTML = c.scenes.map(function (v) {
      var n = v === "全部" ? c.sets.length : c.sets.filter(function (x) { return x.scene === v; }).length;
      return '<button class="chip ' + ((iconScene || "全部") === v ? "active" : "") + '" data-iscene="' + esc(v) + '">' + esc(v) + '<span class="n">' + n + "</span></button>";
    }).join("");
    $("#icon-tip").textContent = c.tip;
    var list = sets().filter(function (s) {
      if (iconScene && s.scene !== iconScene) return false;
      var f = [s.name, s.scene, s.style, s.usage, s.samples.map(function (m) { return m.name; }).join(" ")];
      return matchQ(f, iconQ) && matchQ(f, state.q);
    });
    $("#icon-dir-grid").innerHTML = list.map(iconCard).join("");
    $("#icon-count").textContent = (list.length !== c.sets.length ? list.length + " / 共 " + c.sets.length + " 套" : "共 " + list.length + " 套") + "图标 · 点图标复制 SVG";
    $("#icon-empty").hidden = list.length > 0;
  }
  function openIconModal(id) {
    var s = sets().filter(function (x) { return x.id === id; })[0]; if (!s) return;
    iconModalSet = s;
    $("#cm-head").innerHTML = '<div class="cm-top"><div class="cm-titles"><div class="cm-title-row"><h2 id="cm-title">' + esc(s.name) + '</h2><span class="cdc-scene">' + esc(s.scene) + '</span><span class="draft-badge">' + esc(s.status) + "</span></div>" +
      '<p class="cm-summary">' + esc(s.style) + " · " + esc(s.usage) + "</p></div>" +
      '<div class="cm-links"><button class="btn" data-copy-set="' + esc(s.id) + '">' + ICON.copy + '复制整套 SVG</button><button class="cm-close" data-cm-close aria-label="关闭"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>';
    $("#cm-body").innerHTML = '<p class="cg-note draft-note">点击任一图标复制它的 SVG 代码，可直接粘贴进 Figma。<strong>4 套均为原创绘制，24×24 网格。</strong></p>' +
      '<div class="samples icon-samples big">' + s.samples.map(function (sm, i) { return sampleBtn(s, i, sm); }).join("") + "</div>";
    cmLastFocus = document.activeElement;
    $("#comp-modal").hidden = false; document.body.style.overflow = "hidden"; $("#cm-body").scrollTop = 0; $(".cm-close").focus();
  }
  function closeCompModal() {
    var m = $("#comp-modal"); if (!m || m.hidden) return;
    m.hidden = true; cgLib = null; iconModalSet = null; m.classList.remove("dark-lib");
    document.body.style.overflow = "";
    if (cmLastFocus && cmLastFocus.focus) cmLastFocus.focus();
  }
  function renderAssets() {
    $$("[data-res]").forEach(function (b) { b.classList.toggle("active", b.dataset.res === resTab); b.setAttribute("aria-selected", b.dataset.res === resTab); });
    $("#res-icons").hidden = resTab !== "icons";
    $("#res-components").hidden = resTab !== "components";
    $("#res-illus").hidden = resTab !== "illus";
    if (resTab === "icons") renderIcons(); else if (resTab === "illus") renderIllus(); else renderComponents();
  }

  /* ---------- docs ---------- */
  function inline(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>").replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function md(src) {
    var lines = src.split("\n"), out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (/^\s*$/.test(l)) { i++; continue; }
      var h = l.match(/^(#{1,3})\s+(.*)/);
      if (h) { out.push("<h" + h[1].length + ">" + inline(h[2]) + "</h" + h[1].length + ">"); i++; continue; }
      if (/^---+\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if (/^\s*\x60\x60\x60/.test(l)) { var code = []; i++; while (i < lines.length && !/^\s*\x60\x60\x60/.test(lines[i])) { code.push(lines[i]); i++; } i++; out.push('<div class="codeblock"><button class="code-copy" data-copy-code>复制</button><pre>' + esc(code.join("\n")) + "</pre></div>"); continue; }
      if (/^>/.test(l)) { var qq = []; while (i < lines.length && /^>/.test(lines[i])) { qq.push("<p>" + inline(lines[i].replace(/^>\s?/, "")) + "</p>"); i++; } out.push("<blockquote>" + qq.join("") + "</blockquote>"); continue; }
      if (/^\|/.test(l)) {
        var rows = []; while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.replace(/^\||\|\s*$/g, "").split("|").map(function (c) { return c.trim(); }); };
        var head = cells(rows[0]), body = rows.slice(/^\|[\s:|-]+\|?\s*$/.test(rows[1] || "") ? 2 : 1);
        out.push('<div class="table-wrap"><table><thead><tr>' + head.map(function (c) { return "<th>" + inline(c) + "</th>"; }).join("") + "</tr></thead><tbody>" + body.map(function (r) { return "<tr>" + cells(r).map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
        continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        var ordered = /^\s*\d+\./.test(l), its = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          var t = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, "");
          var task = t.match(/^\[( |x)\]\s*(.*)/);
          its.push(task ? '<li class="task"><input type="checkbox" disabled' + (task[1] === "x" ? " checked" : "") + ">" + inline(task[2]) + "</li>" : "<li>" + inline(t) + "</li>");
          i++;
        }
        out.push((ordered ? "<ol>" : "<ul>") + its.join("") + (ordered ? "</ol>" : "</ul>")); continue;
      }
      var para = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|>|\||\s*([-*]|\d+\.)\s|---)/.test(lines[i])) { para.push(inline(lines[i])); i++; }
      out.push("<p>" + para.join("<br>") + "</p>");
    }
    return out.join("\n");
  }
  function renderDocs() {
    var d = DATA.docs;
    var list = d.docs.filter(function (x) { return matchQ([x.title, x.desc, (x.tags || []).join(" "), x.content], state.q); });
    var label = {}; d.sections.forEach(function (sec) { label[sec.key] = sec.title; });
    $("#doc-sections").innerHTML = list.length ? '<div class="doc-grid docs-wall">' + list.map(function (x) {
      return '<article class="card doc-card" tabindex="0" role="button" data-doc="' + esc(x.id) + '"><div class="doc-card-top"><div class="doc-icon">' + ICON.doc + '</div><span class="doc-sec-label">' + esc(label[x.section] || "") + '</span></div><h3 class="card-title">' + esc(x.title) + '</h3><p class="doc-desc">' + esc(x.desc) + '</p><div class="tags">' + x.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></article>";
    }).join("") + "</div>" : "";
    $("#doc-empty").hidden = list.length > 0;
  }
  function openDoc(id) {
    var x = DATA.docs.docs.filter(function (d) { return d.id === id; })[0]; if (!x) return;
    $("#modal-body").innerHTML = '<div class="reader"><div class="reader-head"><div class="tags">' + x.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + '</div><button class="btn primary" data-copy-md="' + esc(x.id) + '">' + ICON.copy + '复制 Markdown</button></div><div class="md" id="modal-title">' + md(x.content) + "</div></div>";
    openModal();
  }

  /* ---------- featured ---------- */
  function workById(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  /* ---------- v3 · 小羊草地：Hero 游乐场 + Bento ---------- */
  var STICKERS = [
    { t: "#8年老司机", c: "s-lime", x: 0.04, y: 0.06, r: -3 },
    { t: "#AI产品×UI", c: "s-purple", x: 0.56, y: 0.05, r: 2 },
    { t: "#0-1产品与设计", c: "s-mint", x: 0.96, y: 0.14, r: -2.5 },
    { t: "#AI重度玩家", c: "s-white", x: 0.06, y: 0.44, r: 2.5 },
    { t: "#石刻攀岩", c: "s-coral", x: 0.52, y: 0.46, r: -2 },
    { t: "#VR交互", c: "s-lime", x: 0.94, y: 0.52, r: 3 },
    { t: "#设计系统控", c: "s-white", x: 0.16, y: 0.88, r: -1.5 },
    { t: "#正在找有趣的机会", c: "s-ink", x: 0.94, y: 0.9, r: 2 }
  ];
  var stickerPos = null;
  var SHOTS = {
    wendao: [["门户", "门户端 · 首页", "assets/works-v4/wendao-portal/01.webp"], ["教师", "教师端 · 工作台", "assets/works-v4/wendao-teacher/04.webp"], ["学生", "学生端 · 实训项目首页", "assets/works-v4/wendao-student/01.webp"], ["管理", "管理端 · 工作台", "assets/works-v4/wendao-admin/01.webp"]],
    vsim: [["VR 首页", "基于 VR 眼镜的 A/O 污水处理工艺仿真教学系统 · 首页", "assets/works-v4/vsim-wastewater/01.webp"], ["DCS 中控", "A/O 污水处理 · DCS 监控画面", "assets/works-v4/vsim-wastewater/04.webp"], ["仿真矩阵", "钢铁连铸过程虚拟仿真 · 首页", "assets/works-v4/vsim-steel/03.webp"]]
  };
  var MOODS = ["💡 正在画 AI 交互", "🧗 准备去攀岩", "☕ 咖啡续命中", "🧩 整理组件库中", "🐱 撸鸡腿充电中"];
  var moodIdx = 0;
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function sheepSVG() {
    var wool = [[34, 58, 17], [46, 38, 17], [66, 34, 17], [84, 48, 17], [88, 68, 16], [72, 84, 16], [48, 84, 16], [32, 74, 15], [60, 60, 26]];
    var c = function (fill, stroke) { return wool.map(function (w) { return '<circle cx="' + w[0] + '" cy="' + w[1] + '" r="' + w[2] + '"' + (stroke ? ' fill="none" stroke="#142119" stroke-width="5"' : ' fill="' + fill + '"') + "/>"; }).join(""); };
    return '<svg class="sheep-svg" viewBox="0 0 120 112" aria-hidden="true">' +
      '<rect x="46" y="92" width="8" height="15" rx="4" fill="#142119"/><rect x="66" y="92" width="8" height="15" rx="4" fill="#142119"/>' +
      c(null, true) + c("#FFFFFF") +
      '<ellipse cx="38" cy="62" rx="9" ry="5" transform="rotate(-24 38 62)" fill="#142119"/><ellipse cx="82" cy="62" rx="9" ry="5" transform="rotate(24 82 62)" fill="#142119"/>' +
      '<rect x="40" y="46" width="40" height="44" rx="19" fill="#142119"/>' +
      '<g class="eyes-open"><circle cx="52" cy="62" r="7" fill="#FFFFFF"/><circle cx="68" cy="62" r="7" fill="#FFFFFF"/>' +
      '<circle class="pupil" data-cx="52" data-cy="62" cx="52" cy="62" r="3.4" fill="#142119"/><circle class="pupil" data-cx="68" data-cy="62" cx="68" cy="62" r="3.4" fill="#142119"/></g>' +
      '<g class="eyes-happy" fill="none" stroke="#FAF9F5" stroke-width="2.6" stroke-linecap="round"><path d="M46.5 63.5q5.5-6 11 0"/><path d="M62.5 63.5q5.5-6 11 0"/></g>' +
      '<circle cx="47" cy="74" r="2.6" fill="#FF5E3A"/><circle cx="73" cy="74" r="2.6" fill="#FF5E3A"/>' +
      '<path class="mouth" d="M56.5 77.5q3.5 2.6 7 0" fill="none" stroke="#FAF9F5" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path class="mouth-happy" d="M54 76q6 6.5 12 0" fill="#FF5E3A" stroke="#FAF9F5" stroke-width="2" stroke-linejoin="round"/>' +
      '<g transform="rotate(-14 62 30)"><ellipse cx="62" cy="31" rx="24" ry="9" fill="#B8F227" stroke="#142119" stroke-width="3"/><path d="M40 33.5q22 7 44 0" fill="none" stroke="#2CE68B" stroke-width="3.4"/><circle cx="62" cy="21" r="3.6" fill="#142119"/></g>' +
      "</svg>";
  }
  function workById(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  function caseOf(id) { return DATA.works.featured.cases.filter(function (c) { return c.id === id; })[0] || {}; }
  function screensN(ids) { return ids.map(workById).filter(Boolean).reduce(function (a, w) { return a + (w.screens || []).length; }, 0); }
  function linksOf(ids) { return '<div class="case-links">' + ids.map(workById).filter(Boolean).map(function (w) { return '<button class="case-link" data-work="' + esc(w.id) + '">' + esc(w.title.replace(/（.*?）/g, "")) + " · " + (w.screens || []).length + ' 屏<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>'; }).join("") + "</div>"; }
  function shotCover(k) {
    var list = SHOTS[k];
    return '<div class="b-cover fig-cover shots">' +
      list.map(function (s, i) { return '<img class="shot' + (i ? "" : " on") + '" src="' + s[2] + '" alt="' + esc(s[1]) + '"' + (i ? ' loading="lazy"' : "") + ">"; }).join("") +
      '<div class="mini-tabs" role="tablist">' + list.map(function (s, i) { return '<button type="button" role="tab" aria-selected="' + (!i) + '" class="' + (i ? "" : "on") + '" data-shot="' + k + ":" + i + '">' + esc(s[0]) + "</button>"; }).join("") + "</div>" +
      '<span class="shot-cap">' + esc(list[0][1]) + "</span></div>";
  }
  function phoneCover(imgs, tone) {
    var list = Array.isArray(imgs) ? imgs : [[imgs, ""]];
    return '<div class="b-cover fig-cover phones ' + (tone || "") + (list.length > 1 ? " pair" : "") + '">' +
      list.map(function (p, i) { return '<div class="phone p' + i + '"><img src="' + p[0] + '" alt="' + esc(p[1]) + '" loading="lazy"></div>'; }).join("") +
      "</div>";
  }
  function projTile(o) {
    return '<article class="card bento ' + o.cls + '" tabindex="0" role="button" data-work="' + esc(o.work) + '" data-text="' + esc(o.text) + '" aria-label="查看 ' + esc(o.title) + '">' +
      o.cover + '<div class="b-body"><div class="b-chips">' + o.chips.map(function (c) { return '<span class="pill ' + (c[1] || "s-white") + '">' + esc(c[0]) + "</span>"; }).join("") + "</div>" +
      "<h3>" + esc(o.title) + "</h3>" + (o.desc ? '<p class="b-desc">' + esc(o.desc) + "</p>" : "") + (o.extra || "") +
      '<div class="b-foot"><span class="b-count">' + o.n + " 屏精选界面</span>" +
        (o.links ? '<div class="b-links">' + o.links + "</div>" : '<span class="b-go">查看界面' + ARROW + "</span>") +
      "</div></div></article>";
  }
  function renderFeatured() {
    var f = DATA.works.featured, h = f.hero, r = DATA.works.resume, q = state.q;
    var cw = caseOf("case-wendao"), cv = caseOf("case-vsim"), cm = caseOf("case-meike"), cs = caseOf("case-shike"), cx = caseOf("case-xbs"), sd = f.side;
    var html = '<section class="hero-play">' +
      '<div class="hp-text">' +
        '<p class="hp-kicker"><span class="pill s-ink">Portfolio · 2018 — 2026</span><span class="pill s-coral">开放新机会</span></p>' +
        '<h1 class="hp-name">' + esc(h.name) + "</h1>" +
        '<p class="hp-title"><mark>' + esc(h.title) + "</mark></p>" +
        '<p class="hp-focus">' + esc(h.focus) + "</p>" +
        '<p class="hp-intro">' + esc(h.intro) + "</p>" +
        '<div class="hero-cta"><button class="btn primary pf-jump" data-pf-jump>浏览 48 页完整作品集 ↓</button><button class="btn" data-tab="works">项目成品' + ARROW + '</button><button class="btn" data-resume>查看在线简历</button></div>' +
      "</div>" +
      '<div class="playground" id="playground" aria-label="可拖拽贴纸游乐场">' +
        '<div class="pg-bar"><span class="pg-dots"><i></i><i></i><i></i></span><span class="pg-title">playground.fig · 拖拽贴纸试试</span><button type="button" class="pg-reset" data-sticker-reset>整理归位</button></div>' +
        '<div class="pg-board" id="pg-board">' +
          '<span class="pg-cursor" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M2 1.5 13.5 7 8 8.4 5.6 14z"/></svg><b>杨丽</b></span>' +
          STICKERS.map(function (s, i) { return '<button type="button" class="sticker ' + s.c + '" data-sticker="' + i + '" style="--r:' + s.r + 'deg">' + esc(s.t) + "</button>"; }).join("") +
        "</div>" +
      "</div>" +
      '<div class="hp-facts">' + h.facts.map(function (x) { return '<div class="hf"><b>' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>" +
    "</section>";

    var tiles = [];
    // Row 1: 闻道之萌 (7 cols) + 个人状态卡 (5 cols)
    tiles.push(projTile({ cls: "b-flag b-wendao", work: "wendao", title: "闻道之萌 AI 新能源实训平台",
      text: [cw.title, cw.desc, cw.kicker].concat(cw.facts || []).join(" "),
      cover: shotCover("wendao"), chips: [["B 端 · 0-1 · 四端"], ["2026.12 上线", "s-coral"], ["AI 工作台", "s-purple"]],
      desc: cw.desc, extra: '<div class="tags">' + (cw.facts || []).slice(0, 2).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>", n: screensN(cw.works || ["wendao-proto", "wendao-teacher", "wendao-student", "wendao-admin"]) }));
    tiles.push({ html: '<article class="card bento b-me" data-text="' + esc(r.name + " " + r.title + " 简历 状态 设计 产品 AIGC") + '">' +
      '<div class="me-top"><button type="button" class="me-sheep" data-sheep aria-label="戳一下宠物">' + sheepSVG() + '</button><div class="me-id"><p class="me-kicker">今日状态 · Status</p><h3>' + esc(h.name) + "</h3><p>" + esc(h.title) + "</p></div></div>" +
      '<div class="me-mood"><span class="me-label">当前心情 / 灵感状态机</span><button type="button" class="mood-btn" data-mood title="点击切换心情">' + esc(MOODS[moodIdx]) + '</button></div>' +
      '<ul class="me-meta">' + r.meta.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" +
      '<div class="me-stats"><div><b>UI 设计</b><span>设计系统与多端高保真</span></div><div><b>AI 产品 0-1</b><span>需求梳理 · 原型 · 落地</span></div><div><b>AIGC 工作流</b><span>图标 · 插画 · 视觉赋能</span></div></div>' +
      '<div class="me-cta"><button class="btn primary" data-resume>打开简历' + ARROW + '</button><button class="btn" data-pf-jump>看完整作品集 ↓</button></div></article>' });

    // Row 2 (图一 — exact 3 side-by-side cards): 1. 石刻攀岩小程序  2. 小帮手 3.0  3. 每刻检
    tiles.push(projTile({ cls: "b-sq b-shike", work: "shike", title: "石刻攀岩小程序",
      text: [cs.title, cs.desc, cs.kicker, "售卡 约课 核销 MVP"].join(" "),
      cover: phoneCover([["assets/works-v4/shike/01.webp", "石刻攀岩小程序首页"], ["assets/works-v4/shike/05.webp", "课程详情 · 约课"]], "tone-mint"),
      chips: [["售卡 · 约课 · 核销 MVP", "s-mint"], ["概念方案 · 未上线"]],
      desc: "为本地攀岩馆独立梳理需求与核心交易链路，落地高保真小程序核心页面与视觉规范。", n: screensN(["shike"]) }));
    tiles.push(projTile({ cls: "b-sq b-xbs", work: "xiaobangshou", title: "小帮手 3.0",
      text: [cx.title, cx.desc, cx.kicker, "留存 DAU 找服务耗时 小帮手"].join(" "),
      cover: phoneCover([["assets/works-v4/xiaobangshou/01.webp", "小帮手 3.0 首页"], ["assets/works-v4/xiaobangshou/08.webp", "好友帮点"]], "tone-lime"),
      chips: [["移动端 · 改版"], ["已上线", "s-coral"]],
      extra: '<div class="b-metrics">' + (cx.metrics || []).map(function (m) { return "<div><b>" + esc(m[1]) + "</b><span>" + esc(m[0]) + "</span></div>"; }).join("") + "</div>", n: screensN(["xiaobangshou"]) }));
    tiles.push(projTile({ cls: "b-sq b-meike", work: "meikejian", title: "每刻检多端检测系统",
      text: [cm.title, cm.desc, cm.kicker, "受检端 扫描端 大屏端 每刻检"].join(" "),
      cover: '<div class="b-cover fig-cover bleed"><img src="assets/works-v4/meikejian/13.webp" alt="每刻检 · 数据概览大屏" loading="lazy"><span class="bleed-cap">大屏端 · 数据概览</span></div>',
      chips: [["受检端 · 扫描端 · 大屏端"], ["已上线", "s-coral"]],
      desc: "江苏美克 2021.06–2025.04 · 负责受检端、扫描端与实时数据大屏多端检测系统设计与上线。", n: screensN(["meikejian"]) }));

    // Row 3 (图二): 脑雾灵感库 (5 cols) + 虚拟仿真大卡 (7 cols, default cover = VR A/O 污水处理首页!)
    tiles.push({ html: '<a class="card bento b-side" href="' + esc(sd.url) + '" target="_blank" rel="noopener" data-text="' + esc([sd.title, sd.desc, sd.badge].concat(sd.tags).join(" ")) + '">' +
      '<div class="bs-win"><span class="pg-dots"><i></i><i></i><i></i></span><span class="bs-url">liliyang0801yy.github.io/brainfog-inspiration</span></div>' +
      '<div class="bs-main"><div class="side-mark"><svg viewBox="0 0 24 24"><path d="M12 3.5c-3.6 0-6.5 2.6-6.5 6 0 2 1 3.6 2.5 4.7V17h8v-2.8c1.5-1.1 2.5-2.7 2.5-4.7 0-3.4-2.9-6-6.5-6z"/><path d="M9.5 20h5"/></svg></div>' +
      '<div class="b-chips"><span class="pill s-purple">个人自建副项目</span><span class="pill s-white">' + esc(sd.badge) + "</span></div>" +
      "<h3>" + esc(sd.title) + '</h3><p class="b-desc">' + esc(sd.desc) + '</p><div class="tags">' + sd.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></div>" +
      '<span class="b-go">访问站点<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></span></a>' });
    tiles.push(projTile({ cls: "b-flag b-vsim", work: "vsim-wastewater", title: "基于VR眼镜的A/O污水处理工艺仿真 & 虚拟仿真矩阵",
      text: [cv.title, cv.desc, cv.kicker, "AI 废水处理 污水处理 VR 虚拟仿真"].concat(cv.facts || []).join(" "),
      cover: shotCover("vsim"), chips: [["虚拟仿真"], ["5 套已上线", "s-coral"], ["DCS / HUD", "s-purple"]],
      desc: cv.desc,
      links: '<button class="mini-btn" data-work="vsim-wastewater">A/O 污水处理 VR 仿真 · 15 屏 ›</button><button class="mini-btn" data-work="vsim">全部 5 套虚拟仿真 · ' + screensN(cv.works || []) + ' 屏 ›</button>',
      n: screensN(cv.works || ["vsim-wastewater", "vsim-steel", "vsim-cold", "vsim-ic", "vsim-drone"]) }));

    var shown = tiles.map(function (t) { return t.html || t; }).filter(function (t) { if (!q) return true; var m = t.match(/data-text="([^"]*)"/); return matchQ([m ? m[1] : ""], q); });
    html += '<div class="sec-head bento-head"><h2>精选作品</h2><span>' + (q ? "搜索「" + esc(q) + "」· " + shown.length + " 个结果" : "点击卡片查看精选界面 · 封面小标签可切换预览不同端") + "</span></div>" +
      (shown.length ? '<div class="bento-grid">' + shown.join("") + "</div>" : '<div class="empty">没有匹配的精选内容，试试「项目成品」里的完整列表。</div>');
    html += pfSection();
    $("#featured").innerHTML = html;
    renderPf();
    placeStickers();
  }
  function boardInfo() { var b = $("#pg-board"); return b ? { el: b, w: b.clientWidth, h: b.clientHeight } : null; }
  function placeStickers() {
    var bi = boardInfo(); if (!bi) return;
    if (!stickerPos) stickerPos = STICKERS.map(function (s) { return [s.x, s.y]; });
    $$(".sticker", bi.el).forEach(function (el, i) {
      var p = stickerPos[i];
      el.style.left = Math.round(p[0] * Math.max(0, bi.w - el.offsetWidth)) + "px";
      el.style.top = Math.round(p[1] * Math.max(0, bi.h - el.offsetHeight)) + "px";
    });
  }
  var zTop = 10, drag = null;
  document.addEventListener("pointerdown", function (e) {
    var el = e.target.closest && e.target.closest(".sticker"); if (!el || e.button > 0) return;
    var bi = boardInfo(); if (!bi) return;
    e.preventDefault();
    var r = el.getBoundingClientRect();
    drag = { el: el, i: +el.dataset.sticker, dx: e.clientX - r.left, dy: e.clientY - r.top, bi: bi, id: e.pointerId, moved: false };
    el.style.zIndex = ++zTop; el.classList.add("dragging");
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var br = drag.bi.el.getBoundingClientRect(), el = drag.el;
    var mx = Math.max(0, drag.bi.w - el.offsetWidth), my = Math.max(0, drag.bi.h - el.offsetHeight);
    var x = Math.min(mx, Math.max(0, e.clientX - br.left - drag.dx - drag.bi.el.clientLeft));
    var y = Math.min(my, Math.max(0, e.clientY - br.top - drag.dy - drag.bi.el.clientTop));
    el.style.left = x + "px"; el.style.top = y + "px"; drag.moved = true;
    stickerPos[drag.i] = [mx ? x / mx : 0, my ? y / my : 0];
  });
  function endDrag() { if (!drag) return; drag.el.classList.remove("dragging"); drag = null; }
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", function () { placeStickers(); });

  /* ---------- v3 · 小羊宠物：追鼠标眼睛 + 心情状态机 ---------- */
  var eyeRaf = 0, mouse = null;
  function trackEyes() {
    eyeRaf = 0; if (!mouse) return;
    $$(".sheep-svg").forEach(function (svg) {
      var rc = svg.getBoundingClientRect(); if (!rc.width) return;
      var k = rc.width / 120;
      $$(".pupil", svg).forEach(function (p) {
        var ex = rc.left + (+p.dataset.cx) * k, ey = rc.top + (+p.dataset.cy) * k;
        var dx = mouse[0] - ex, dy = mouse[1] - ey, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var m = Math.min(3.2, d / 40);
        p.style.transform = "translate(" + (dx / d * m).toFixed(2) + "px," + (dy / d * m).toFixed(2) + "px)";
      });
    });
  }
  document.addEventListener("pointermove", function (e) { mouse = [e.clientX, e.clientY]; if (!eyeRaf) eyeRaf = requestAnimationFrame(trackEyes); }, { passive: true });
  function mountSheep() { $$("[data-sheep-svg]").forEach(function (x) { if (!x.firstChild) x.innerHTML = sheepSVG(); }); }
  function setMood(i) {
    moodIdx = (i + MOODS.length) % MOODS.length;
    $$("[data-mood]").forEach(function (b) { b.textContent = MOODS[moodIdx]; b.classList.remove("bounce"); void b.offsetWidth; b.classList.add("bounce"); });
  }
  function happy(btn) { btn.classList.remove("happy"); void btn.offsetWidth; btn.classList.add("happy"); clearTimeout(btn._h); btn._h = setTimeout(function () { btn.classList.remove("happy"); }, 1100); }

  /* ---------- v3 · 一键切换画风 ---------- */
  var MODES = { grass: "活力草地", corp: "B 端严谨" };
  function figToast(msg) { var t = $("#fig-toast"); if (!t) return; t.querySelector("span").textContent = msg; t.hidden = false; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show"); clearTimeout(figToast._t); figToast._t = setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.hidden = true; }, 250); }, 2800); }
  function setMode(m, silent) {
    if (!MODES[m]) m = "grass";
    document.documentElement.setAttribute("data-theme", m);
    try { sessionStorage.setItem("xy-mode", m); } catch (x) {}
    $$("[data-mode]").forEach(function (b) { var on = b.dataset.mode === m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    if (!silent) {
      figToast("已切换到「" + MODES[m] + "」画风");
    }
    requestAnimationFrame(placeStickers);
  }
  window.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-mode],[data-mood],[data-sheep],[data-sticker-reset],[data-shot]");
    if (!t) return;
    e.stopPropagation();
    var ds = t.dataset;
    if (ds.mode) return setMode(ds.mode);
    if (t.hasAttribute("data-mood")) return setMood(moodIdx + 1);
    if (t.hasAttribute("data-sheep")) { happy(t); return; }
    if (t.hasAttribute("data-sticker-reset")) { stickerPos = null; var b = $("#pg-board"); if (b) { b.classList.add("resetting"); placeStickers(); setTimeout(function () { b.classList.remove("resetting"); }, 450); } return; }
    if (ds.shot) {
      var pr = ds.shot.split(":"), i = +pr[1], cv = t.closest(".b-cover");
      $$(".shot", cv).forEach(function (im, k) { im.classList.toggle("on", k === i); if (k === i) im.loading = "eager"; });
      $$("[data-shot]", cv).forEach(function (b2, k) { b2.classList.toggle("on", k === i); b2.setAttribute("aria-selected", k === i); });
      cv.querySelector(".shot-cap").textContent = SHOTS[pr[0]][i][1];
    }
  }, true);

  /* ---------- v4 · 48-page full portfolio + presenter ---------- */
  var pf = { chap: "all", cols: 3 }, pres = { list: [], i: 0, z: 1, kind: "pf" }, ZS = [1, 1.5, 2, 3];
  function pfPages() { var P = (DATA.pf && DATA.pf.pages) || []; return pf.chap === "all" ? P : P.filter(function (p) { return p.chapter === pf.chap; }); }
  function pfSection() {
    var d = DATA.pf; if (!d) return "";
    return '<section class="pf48" id="pf48" aria-labelledby="pf48-title">' +
      '<div class="pf-head"><div class="pf-htext"><p class="pf-kicker"><span class="pill s-ink">Full Portfolio</span><span class="pill">' + esc(d.source) + '</span></p>' +
      '<h2 id="pf48-title">完整作品集 · 全 ' + d.total + ' 页</h2>' +
      '<p class="pf-sub">从封面、目录到 5 大章节与封尾，Figma 原稿高清导出、一页不落。点击任意一页进入大屏演示，支持 ← / → 翻页、跳页与缩放。</p></div>' +
      '<div class="pf-view" role="tablist" aria-label="浏览方式"><button type="button" role="tab" class="on" aria-selected="true" data-pf-view="grid">画册网格预览</button><button type="button" role="tab" aria-selected="false" data-pf-view="present">逐页大屏演示模式</button></div></div>' +
      '<div class="pf-bar"><div class="pf-chips" id="pf-chips" role="tablist" aria-label="章节筛选"></div><div class="pf-cols" aria-label="列数"><button type="button" data-pf-cols="2">2 列</button><button type="button" data-pf-cols="3">3 列</button></div></div>' +
      '<div class="pf-grid" id="pf-grid"></div></section>';
  }
  function renderPf() {
    var d = DATA.pf, box = $("#pf-grid"); if (!d || !box) return;
    var all = d.pages;
    $("#pf-chips").innerHTML = '<button type="button" role="tab" data-pf-chap="all" class="' + (pf.chap === "all" ? "on" : "") + '">全部 ' + all.length + ' 页</button>' +
      d.chapters.filter(function (c) { return c.filter; }).map(function (c) { return '<button type="button" role="tab" data-pf-chap="' + c.key + '" class="' + (pf.chap === c.key ? "on" : "") + '">' + esc(c.label) + "<sup>" + c.count + "</sup></button>"; }).join("");
    $$("[data-pf-cols]").forEach(function (b) { b.classList.toggle("on", +b.dataset.pfCols === pf.cols); });
    box.className = "pf-grid cols-" + pf.cols;
    box.innerHTML = pfPages().map(function (p) {
      return '<button type="button" class="pf-page" data-pf-open="' + esc(p.no) + '" aria-label="大屏查看第 ' + p.no + " 页 · " + esc(p.title) + '">' +
        '<span class="pf-img"><img src="' + esc(p.src) + '" alt="作品集第 ' + p.no + " 页 · " + esc(p.title) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"><span class="pf-zoom" aria-hidden="true">大屏查看</span></span>' +
        '<span class="pf-cap"><b>' + p.no + "/" + all.length + "</b><em>" + esc(p.title) + "</em><i>" + esc(p.chapterLabel) + "</i></span></button>";
    }).join("");
  }
  function presEl() {
    var el = $("#pres"); if (el) return el;
    el = document.createElement("div"); el.id = "pres"; el.className = "pres"; el.hidden = true; el.tabIndex = -1;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "逐页大屏演示");
    el.innerHTML = '<div class="pres-top"><div class="pres-info"><b id="pres-no"></b><span id="pres-title"></span><em id="pres-chap"></em></div>' +
      '<div class="pres-tools"><label class="pres-jump">跳至 <input id="pres-jump" type="number" min="1" inputmode="numeric"> 页<button type="button" data-pres="go">Go</button></label>' +
      '<span class="pres-zoom"><button type="button" data-pres="zout" aria-label="缩小">−</button><button type="button" data-pres="zfit" id="pres-z" title="适应屏幕">适应</button><button type="button" data-pres="zin" aria-label="放大">＋</button></span>' +
      '<button type="button" data-pres="fs" class="pres-fs">全屏</button><button type="button" data-pres="close" class="pres-close" aria-label="关闭演示">✕</button></div></div>' +
      '<div class="pres-stage" id="pres-stage"><img id="pres-img" alt=""></div>' +
      '<button type="button" class="pres-nav prev" data-pres="prev" aria-label="上一页">←</button><button type="button" class="pres-nav next" data-pres="next" aria-label="下一页">→</button>' +
      '<div class="pres-foot"><div class="pres-strip" id="pres-strip"></div><p class="pres-hint">← / → 翻页 · + / − 缩放 · 0 适应屏幕 · 点击画面放大 · Esc 退出</p></div>';
    document.body.appendChild(el); return el;
  }
  function openPres(list, i, kind) {
    var el = presEl(); pres.list = list; pres.i = Math.max(0, Math.min(i || 0, list.length - 1)); pres.z = 1; pres.kind = kind || "pf";
    el.classList.toggle("is-doc", pres.kind === "resume");
    $("#pres-jump").max = list.length;
    $("#pres-strip").innerHTML = list.map(function (p, k) { return '<button type="button" data-pres-go="' + k + '" aria-label="第 ' + p.no + ' 页"><img src="' + esc(p.src) + '" alt="" loading="lazy" decoding="async"><b>' + p.no + "</b></button>"; }).join("");
    el.hidden = false; document.body.classList.add("pres-open"); renderPres();
    try { el.focus({ preventScroll: true }); } catch (e) {}
  }
  function presFit(p) {
    var st = $("#pres-stage"), sw = st.clientWidth - 48, sh = st.clientHeight - 24;
    return pres.kind === "resume" ? Math.min(sw / p.w, 1) * 0.86 : Math.min(sw / p.w, sh / p.h);
  }
  function applyZoom() {
    var p = pres.list[pres.i], img = $("#pres-img"); if (!p || !img) return;
    img.style.width = Math.round(p.w * presFit(p) * pres.z) + "px";
    $("#pres-z").textContent = pres.z === 1 ? "适应" : Math.round(pres.z * 100) + "%";
    $("#pres").classList.toggle("zoomed", pres.z > 1);
  }
  function setZoom(dir) {
    var k = ZS.indexOf(pres.z); if (k < 0) k = 0;
    pres.z = dir === 0 ? 1 : ZS[Math.max(0, Math.min(ZS.length - 1, k + dir))]; applyZoom();
  }
  function renderPres() {
    var p = pres.list[pres.i]; if (!p) return;
    var total = pres.list.length, pad = function (n) { return (n < 10 ? "0" : "") + n; };
    $("#pres-no").textContent = p.no + " / " + pad(total);
    $("#pres-title").textContent = (pres.kind === "resume" ? "正式版简历 · " : "") + p.title;
    $("#pres-chap").textContent = pres.kind === "resume" ? "A4 · 公开版已隐藏联系方式" : p.chapterLabel;
    var img = $("#pres-img"); img.src = p.src; img.alt = (pres.kind === "resume" ? "简历第 " : "作品集第 ") + p.no + " 页 · " + p.title; img.setAttribute("width", p.w); img.setAttribute("height", p.h);
    $("#pres-jump").value = pres.i + 1;
    applyZoom(); var st = $("#pres-stage"); st.scrollTop = 0; st.scrollLeft = 0;
    $$("#pres-strip button").forEach(function (b, k) { var on = k === pres.i; b.classList.toggle("on", on); if (on && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "center" }); });
    [pres.i - 1, pres.i + 1].forEach(function (k) { var q = pres.list[(k + total) % total]; if (q) { var im = new Image(); im.src = q.src; } });
  }
  function presStep(d) { var L = pres.list.length; pres.i = (pres.i + d + L) % L; pres.z = 1; renderPres(); }
  function presJump() { var v = parseInt($("#pres-jump").value, 10); if (v >= 1 && v <= pres.list.length) { pres.i = v - 1; pres.z = 1; renderPres(); } else toast("请输入 1–" + pres.list.length + " 之间的页码"); }
  function closePres() {
    var el = $("#pres"); if (!el || el.hidden) return;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    el.hidden = true; document.body.classList.remove("pres-open");
    $$("[data-pf-view]").forEach(function (b) { var on = b.dataset.pfView === "grid"; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
  }
  function pfJump() {
    if (!$("#modal").hidden) closeModal();
    var go = function () { var s = $("#pf48"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); };
    if (state.tab !== "featured") { setTab("featured"); setTimeout(go, 60); } else go();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-pf-jump],[data-pf-chap],[data-pf-cols],[data-pf-view],[data-pf-open],[data-pres],[data-pres-go],[data-rs-zoom],#pres-img");
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute("data-pf-jump")) return pfJump();
    if (t.dataset.pfChap) { pf.chap = t.dataset.pfChap; return renderPf(); }
    if (t.dataset.pfCols) { pf.cols = +t.dataset.pfCols; return renderPf(); }
    var P = (DATA.pf && DATA.pf.pages) || [];
    if (t.dataset.pfView) {
      if (t.dataset.pfView === "present") {
        $$("[data-pf-view]").forEach(function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        var first = pfPages()[0]; return openPres(P, first ? P.indexOf(first) : 0, "pf");
      }
      return closePres();
    }
    if (t.dataset.pfOpen) return openPres(P, P.map(function (p) { return p.no; }).indexOf(t.dataset.pfOpen), "pf");
    if (t.hasAttribute("data-rs-zoom")) return openPres(DATA.pf.resume.pages, +t.dataset.rsZoom || 0, "resume");
    if (t.id === "pres-img") return setZoom(pres.z > 1 ? 0 : 2);
    if (t.hasAttribute("data-pres-go")) { pres.i = +t.dataset.presGo; pres.z = 1; return renderPres(); }
    var a = t.dataset.pres;
    if (a === "prev") presStep(-1); else if (a === "next") presStep(1); else if (a === "close") closePres();
    else if (a === "zin") setZoom(1); else if (a === "zout") setZoom(-1); else if (a === "zfit") setZoom(0); else if (a === "go") presJump();
    else if (a === "fs") { var el = $("#pres"); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); else if (el.requestFullscreen) el.requestFullscreen().catch(function () { toast("当前浏览器不支持全屏，已使用大屏演示"); }); }
  });
  document.addEventListener("keydown", function (e) {
    var el = $("#pres"); if (!el || el.hidden) return;
    var k = e.key;
    if (e.target && e.target.id === "pres-jump" && k !== "Escape") { if (k === "Enter") { e.preventDefault(); presJump(); e.target.blur(); try { el.focus({ preventScroll: true }); } catch (x) {} } e.stopImmediatePropagation(); return; }
    if (k === "ArrowLeft" || k === "PageUp") presStep(-1);
    else if (k === "ArrowRight" || k === "PageDown" || k === " ") presStep(1);
    else if (k === "Escape") closePres();
    else if (k === "+" || k === "=") setZoom(1);
    else if (k === "-" || k === "_") setZoom(-1);
    else if (k === "0") setZoom(0);
    else if (k === "Home") { pres.i = 0; pres.z = 1; renderPres(); }
    else if (k === "End") { pres.i = pres.list.length - 1; pres.z = 1; renderPres(); }
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  window.addEventListener("resize", function () { var el = $("#pres"); if (el && !el.hidden) applyZoom(); });
  document.addEventListener("fullscreenchange", function () { var el = $("#pres"); if (el && !el.hidden) { $(".pres-fs", el).textContent = document.fullscreenElement ? "退出全屏" : "全屏"; setTimeout(applyZoom, 50); } });

  /* ---------- resume ---------- */
  function openResume() {
    var r = DATA.pf && DATA.pf.resume, name = (DATA.works.resume && DATA.works.resume.name) || "杨丽";
    if (!r) return toast("简历加载中，请稍后再试");
    $("#modal-body").innerHTML = '<div class="resume rs-a4"><header class="rs-head"><div><h2 id="modal-title">' + esc(name) + ' · 正式版简历</h2><p class="rs-note-top"><i aria-hidden="true">🔒</i>' + esc(r.note) + '</p></div>' +
      '<div class="rs-actions"><button class="btn" data-rs-zoom="0">放大查看</button><button class="btn primary" data-print>打印 / 存为 PDF</button></div></header>' +
      r.pages.map(function (p, i) { return '<figure class="rs-page"><button type="button" class="rs-img" data-rs-zoom="' + i + '" aria-label="放大查看简历第 ' + p.no + ' 页"><img src="' + esc(p.src) + '" alt="' + esc(name) + " 正式版简历 第 " + p.no + " 页 · " + esc(p.title) + '" width="' + p.w + '" height="' + p.h + '"></button><figcaption>A4 · ' + p.no + " / 0" + r.pages.length + " · " + esc(p.title) + "<span>点击放大</span></figcaption></figure>"; }).join("") + "</div>";
    $("#modal").classList.add("resume-mode");
    openModal();
  }

  /* ---------- illustrations ---------- */
  function illList() { var c = DATA.assets.illustrations; return c.items.filter(function (x) { return matchQ([x.title, x.scene, x.theme], state.q); }); }
  function renderIllus() {
    var c = DATA.assets.illustrations, list = illList();
    $("#illus-tip").textContent = c.tip;
    $("#illus-count").textContent = "共 " + list.length + " 张 · " + c.style + " · 点击放大";
    $("#illus-grid").innerHTML = list.map(function (x, i) {
      return '<figure class="card ill-card" tabindex="0" role="button" data-ill="' + esc(x.id) + '"><div class="ill-img"><img src="' + esc(x.image) + '" alt="' + esc(x.title) + '" loading="lazy"></div>' +
        '<figcaption><h3>' + esc(x.title) + '</h3><p>' + esc(x.scene) + '</p><div class="ill-meta"><span class="dots">' + x.palette.map(function (p) { return '<i style="background:' + esc(p) + '"></i>'; }).join("") + '</span><span>' + esc(x.theme) + "</span></div></figcaption></figure>";
    }).join("");
  }
  var lbIdx = 0;
  function openLightbox(id) {
    var list = illList(); lbIdx = Math.max(0, list.map(function (x) { return x.id; }).indexOf(id)); renderLightbox(); $("#lightbox").hidden = false; document.body.style.overflow = "hidden";
  }
  function renderLightbox() {
    var list = illList(), x = list[lbIdx], c = DATA.assets.illustrations;
    $("#lb-body").innerHTML = '<div class="lb-stage"><img src="' + esc(x.image) + '" alt="' + esc(x.title) + '"><button class="gnav prev" data-lb="-1" aria-label="上一张"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button><button class="gnav next" data-lb="1" aria-label="下一张"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button></div>' +
      '<aside class="lb-info"><p class="case-kicker">插画 ' + (lbIdx + 1) + " / " + list.length + '</p><h2>' + esc(x.title) + '</h2><dl class="gmeta"><dt>风格</dt><dd>' + esc(c.style) + '</dd><dt>场景</dt><dd>' + esc(x.scene) + '</dd><dt>对应</dt><dd>' + esc(x.theme) + '</dd><dt>配色</dt><dd><span class="lb-pal">' + x.palette.map(function (p) { return '<i style="background:' + esc(p) + '"></i>' + esc(p); }).join("") + "</span></dd></dl>" +
      '<p class="gmuted">统一美术方向：医疗健康与生活风扁平矢量插画，柔和低饱和色块，简洁清爽。</p></aside>';
  }
  function closeLightbox() { $("#lightbox").hidden = true; document.body.style.overflow = ""; }

  /* ---------- modal ---------- */
  var lastFocus = null;
  function openModal() { lastFocus = document.activeElement; $("#modal").hidden = false; document.body.style.overflow = "hidden"; $("#modal-body").scrollTop = 0; $(".modal-close").focus(); }
  function closeModal() { $("#modal").hidden = true; $("#modal").classList.remove("gallery-mode"); $("#modal").classList.remove("resume-mode"); gal = null; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-cg-spec],[data-cg-page],[data-cg-seg],[data-cg-tab],[data-cg-chip],[data-cg-toast],[data-cg-modal],[data-cg-close],[data-cg-confirm],[data-cg-reset],[data-cg-copy],[data-cscene],[data-comp-open],[data-cm-close],[data-tab],[data-res],[data-svg],[data-cat],[data-fold],[data-node],[data-group],[data-child],[data-iscene],[data-work],[data-icon-open],[data-copy-set],[data-doc],[data-hex],[data-gidx],[data-gstep],[data-copy-md],[data-copy-code],[data-close],#gcanvas,#drawer-btn,#side-close,#side-backdrop,#works-reset,[data-resume],[data-print],[data-ill],[data-lb],[data-lb-close]");
    if (!t) return;
    var ds = t.dataset;
    if (t.hasAttribute("data-resume")) return openResume();
    if (t.hasAttribute("data-print")) return window.print();
    if (ds.ill) return openLightbox(ds.ill);
    if (ds.lb) { var L = illList().length; lbIdx = (lbIdx + (+ds.lb) + L) % L; return renderLightbox(); }
    if (t.hasAttribute("data-lb-close")) return closeLightbox();
    if (ds.svg) { e.stopPropagation(); var pr = ds.svg.split(":"); var st = sets().filter(function (x) { return x.id === pr[0]; })[0]; var sm = st.samples[+pr[1]]; return copy(sm.svg, "已复制「" + sm.name + "」的 SVG，可直接粘贴进 Figma"); }
    if (ds.copySet) { e.stopPropagation(); var s2 = sets().filter(function (x) { return x.id === ds.copySet; })[0]; return copy(s2.samples.map(function (m) { return "<!-- " + m.name + " -->\n" + m.svg; }).join("\n\n"), "已复制「" + s2.name + "」整套 SVG"); }
    if (ds.res) { resTab = ds.res; return renderAssets(); }
    if (ds.cscene) { compScene = ds.cscene === "全部" ? null : ds.cscene; return renderComponents(); }
    if (t.hasAttribute("data-cm-close")) return closeCompModal();
    if (ds.compOpen) { if (e.target.closest("[data-cg-copy]")) return; return openCompModal(ds.compOpen); }
    if (ds.iconOpen) return openIconModal(ds.iconOpen);
    if (ds.cgSpec) { var sb = document.querySelector('[data-cg-specbox="' + ds.cgSpec + '"]'); sb.hidden = !sb.hidden; t.classList.toggle("open", !sb.hidden); t.textContent = sb.hidden ? "查看规范" : "收起规范"; return; }
    if (ds.cgPage) { cgPage = +ds.cgPage; $("#cg-table").innerHTML = cgTable(); return; }
    if (ds.cgSeg) { cgSeg = ds.cgSeg; $$("[data-cg-seg]").forEach(function (x) { x.classList.toggle("active", x.dataset.cgSeg === cgSeg); }); return; }
    if (ds.cgTab != null) { cgTab = +ds.cgTab; $$("[data-cg-tab]").forEach(function (x) { x.classList.toggle("active", +x.dataset.cgTab === cgTab); }); return; }
    if (ds.cgChip != null) { cgChip = +ds.cgChip; $$("[data-cg-chip]").forEach(function (x) { x.classList.toggle("active", +x.dataset.cgChip === cgChip); }); return; }
    if (ds.cgToast) return toast(ds.cgToast);
    if (t.hasAttribute("data-cg-modal")) { $("#cg-modal").hidden = false; return; }
    if (t.hasAttribute("data-cg-confirm")) { $("#cg-modal").hidden = true; return toast("已删除（演示）"); }
    if (t.hasAttribute("data-cg-close")) { $("#cg-modal").hidden = true; return; }
    if (t.hasAttribute("data-cg-reset")) { $$(".ui-filter input").forEach(function (i) { i.value = ""; }); $$(".ui-filter select").forEach(function (i) { i.selectedIndex = 0; }); return toast("已重置筛选条件"); }
    if (ds.cgCopy) { e.stopPropagation(); return copy(ds.cgCopy, "已复制 " + ds.cgCopy); }
    if (ds.tab) { location.hash = ds.tab; return; }
    if (t.classList.contains("caret-btn")) { collapsed[ds.fold] = !collapsed[ds.fold]; return renderTree(); }
    if (ds.fold) { collapsed[ds.fold] = !collapsed[ds.fold]; return renderTree(); }
    if (ds.node === "all") { state.group = null; state.child = null; closeDrawer(); return renderWorks(); }
    if (ds.cat) { state.cat = ds.cat; state.group = null; state.child = null; return renderWorks(); }
    if (ds.child) { var same = state.child === ds.child && state.group === ds.group; state.cat = ds.gcat; state.group = ds.group; state.child = same ? null : ds.child; closeDrawer(); return renderWorks(); }
    if (ds.group) { state.cat = ds.gcat; state.group = ds.group; state.child = null; closeDrawer(); return renderWorks(); }
    if (ds.iscene) { iconScene = ds.iscene === "全部" ? null : ds.iscene; return renderIcons(); }
    if (ds.work) return openWork(ds.work);
    if (ds.doc) return openDoc(ds.doc);
    if (ds.gidx != null && gal) { gal.idx = +ds.gidx; gal.zoom = false; return renderGallery(); }
    if (ds.gstep && gal) return gstep(+ds.gstep);
    if (t.id === "gcanvas" && gal) { gal.zoom = !gal.zoom; t.classList.toggle("zoom", gal.zoom); return; }
    if (ds.hex) return copy(ds.hex, "已复制色值 " + ds.hex);
    if (t.id === "drawer-btn") { $("#side").classList.add("open"); $("#side-backdrop").hidden = false; t.setAttribute("aria-expanded", "true"); return; }
    if (t.id === "side-close" || t.id === "side-backdrop") return closeDrawer();
    if (t.hasAttribute("data-copy-code")) { return copy(t.parentNode.querySelector("pre").textContent, "已复制这段内容"); }
    if (ds.copyMd) { var d = DATA.docs.docs.filter(function (x) { return x.id === ds.copyMd; })[0]; return copy(d.content, "已复制 Markdown"); }
    if (t.hasAttribute("data-close")) return closeModal();
    if (t.id === "works-reset") { state.cat = "all"; state.group = null; state.child = null; state.q = ""; $("#search").value = ""; return renderWorks(); }
  });
  $("#search").addEventListener("input", function (e) { state.q = e.target.value.trim(); render(); });
  document.addEventListener("input", function (e) {
    if (!e.target) return;
    if (e.target.id === "comp-q") { compQ = e.target.value.trim(); renderComponents(); }
    if (e.target.id === "icon-q") { iconQ = e.target.value.trim(); renderIcons(); }
  });
  document.addEventListener("keydown", function (e) {
    var c = e.target.closest && e.target.closest("[data-work],[data-comp-open],[data-icon-open],[data-doc],[data-ill]");
    if (c && e.target === c && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      if (c.dataset.work) openWork(c.dataset.work); else if (c.dataset.compOpen) openCompModal(c.dataset.compOpen); else if (c.dataset.iconOpen) openIconModal(c.dataset.iconOpen); else if (c.dataset.doc) openDoc(c.dataset.doc); else if (c.dataset.ill) openLightbox(c.dataset.ill);
      return;
    }
    if (!$("#lightbox").hidden) { if (e.key === "Escape") return closeLightbox(); if (e.key === "ArrowLeft" || e.key === "ArrowRight") { var L = illList().length; lbIdx = (lbIdx + (e.key === "ArrowLeft" ? -1 : 1) + L) % L; return renderLightbox(); } }
    if (e.key === "Escape" && $("#cg-modal") && !$("#cg-modal").hidden) { $("#cg-modal").hidden = true; return; }
    if (e.key === "Escape" && !$("#comp-modal").hidden) { closeCompModal(); return; }
    if (e.key === "Escape" && !$("#modal").hidden) { closeModal(); return; }
    if (e.key === "Escape") closeDrawer();
    if (gal && !$("#modal").hidden && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); gstep(e.key === "ArrowLeft" ? -1 : 1); }
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#search").focus(); }
  });
  window.addEventListener("hashchange", function () { setTab(location.hash.slice(1)); });

  setMode(document.documentElement.getAttribute("data-theme"), true);
  mountSheep();

  Promise.all(["data/works.json", "data/assets.json", "data/docs.json", "data/portfolio.json"].map(function (u) { return u + "?v=20261218v6"; }).map(function (u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }))
    .then(function (r) {
      DATA.works = r[0]; DATA.assets = r[1]; DATA.docs = r[2]; DATA.pf = r[3];
      setTab(location.hash.slice(1) || "featured");
    })
    .catch(function (err) { console.error("BOOT_ERR:", err && err.stack || err); document.querySelector("main").innerHTML = '<div class="empty">数据加载失败，请刷新重试。</div>'; });
})();
