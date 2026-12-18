(function () {
  "use strict";
  var IS_PUB = document.documentElement.getAttribute("data-mode") === "public" || !!window.__IS_PUBLIC__;
  var PUB_REPL = [
    ["闻道之萌 AI 赋能教学实训平台", "AI 赋能智慧教学实训平台"],
    ["闻道之萌 AI 新能源实训平台", "AI 赋能新能源实训平台"],
    ["闻道之萌 AI 实训平台", "AI 赋能实训平台"],
    ["闻道之萌 · ", "AI 实训平台 · "],
    ["闻道之萌", "AI 实训平台"],
    ["闻道系", "AI 实训系"],
    ["每刻检多端检测系统（江苏美克）", "医疗多端检测系统"],
    ["每刻检多端检测系统", "医疗多端检测系统"],
    ["江苏美克多端医疗检测体系", "医疗多端检测系统"],
    ["江苏美克 2021.06–2025.04 · ", "2021.06–2025.04 · "],
    ["江苏美克", "某医疗科技企业"],
    ["每刻检", "医疗多端检测系统"],
    ["石刻攀岩微信小程序（售卡-约课-核销 MVP）", "室内攀岩馆小程序（售卡-约课-核销 MVP）"],
    ["石刻攀岩微信小程序", "室内攀岩馆小程序"],
    ["石刻攀岩小程序", "室内攀岩馆小程序"],
    ["石刻攀岩", "室内攀岩馆"],
    ["石刻系", "攀岩小程序系"],
    ["小帮手 3.0 社区生活服务 App", "本地生活到家服务 App"],
    ["小帮手 3.0", "本地生活到家服务 App"],
    ["小帮手系", "到家服务系"],
    ["小帮手", "本地生活到家服务 App"],
    ["信业能源", "能源行业设计系统"],
    ["南京信息工程大学 · 本科", "设计专业 · 本科"],
    ["南京信息工程大学", "本科院校"],
    ["B 端平台、虚拟仿真与移动端精选核心页展示；平面运营、品牌画册、Icon、扁平插画与 AIGC 视觉完整收录", "B 端平台、虚拟仿真与移动端精选核心页展示"],
    ["杨丽", "小羊"]
  ];
  function pubText(v) {
    if (!IS_PUB || typeof v !== "string") return v;
    for (var i = 0; i < PUB_REPL.length; i++) {
      if (v.indexOf(PUB_REPL[i][0]) !== -1) v = v.split(PUB_REPL[i][0]).join(PUB_REPL[i][1]);
    }
    return v;
  }
  function pubImg(src) {
    if (!IS_PUB || typeof src !== "string") return src;
    if (src === "assets/works-v4/wendao-portal/06.webp") return src;
    return src.replace(/^assets\/works-v4\/(wendao-(?:portal|teacher|student|admin))\//, "assets/works-v4-pub/$1/");
  }
  function sanitizeNode(val) {
    if (typeof val === "string") return pubText(pubImg(val));
    if (Array.isArray(val)) return val.map(sanitizeNode);
    if (val && typeof val === "object") {
      var out = {};
      Object.keys(val).forEach(function (k) { out[k] = sanitizeNode(val[k]); });
      return out;
    }
    return val;
  }
  if (!IS_PUB) {
    var bEl = document.querySelector(".brand");
    if (bEl) bEl.setAttribute("aria-label", "杨丽 · 设计档案首页");
    var bsEl = document.querySelector(".brand-text strong");
    if (bsEl) bsEl.textContent = "杨丽 · 设计档案";
    var ftEl = document.querySelector("footer.site-footer span");
    if (ftEl) ftEl.textContent = "© 2027 杨丽 · 原创设计作品集，仅供招聘评估，严禁任何形式的转载、洗稿或商业用途。";
  }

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
    if (["featured", "works", "assets", "thinking", "egg"].indexOf(tab) < 0) tab = "featured";
    state.tab = tab;
    $$(".tab").forEach(function (b) { var on = b.dataset.tab === tab; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
    $$(".view").forEach(function (v) { v.hidden = v.id !== "view-" + tab; });
    $("#search").placeholder = { featured: "搜索项目、分类、标签…", works: "搜索项目、分类、标签…", assets: "搜索组件库、图标套系…", thinking: "搜索决策、模块关键词…", egg: "本页是互动彩蛋，可直接盖章或留言" }[tab];
    window.scrollTo(0, 0);
    render();
  }
  function render() {
    if (state.tab === "featured") renderFeatured();
    else if (state.tab === "works") renderWorks();
    else if (state.tab === "assets") renderAssets();
    else if (state.tab === "thinking") renderThinking();
    else if (window.EggModule) window.EggModule.mount();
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
          ? { id: "wendao", category: "B", group: pubText("闻道之萌 AI 新能源实训平台"), title: pubText("闻道之萌 AI 新能源实训平台（0-1 全端合集）"), subtitle: "原型图 + 教师端 + 学生端 + 管理端", role: "产品设计 + UI 设计", timeline: "2025.11 – 2026.12", status: "已上线", curation: "共 " + allSc.length + " 屏精选界面", summary: "0-1 兼任产品与 UI，覆盖原型图、门户/教师/学生/管理多端工作流与 RBAC 权限体系。", tags: ["B 端 0-1", "AI 教学", "产品+UI"], colors: ["#0D9488", "#2563EB", "#10B981", "#142119"], screens: allSc }
          : { id: "vsim", category: "B", group: "虚拟仿真实训平台", title: "高校虚拟仿真实训平台（5 套合集）", subtitle: "A/O 污水处理 VR、钢铁连铸、冷库、集成电路封装、AI+氢燃料无人机", role: "UI / 交互设计", timeline: "2025 – 2026", status: "5 套已上线", curation: "共 " + allSc.length + " 屏精选界面", summary: "5 套高校工业与环保虚拟仿真教学系统完整合集，覆盖 VR 沉浸界面、DCS 中控与三维实训 HUD。", tags: ["虚拟仿真", "VR / HUD", "已上线"], colors: ["#0D9488", "#0EA5E9", "#EA580C", "#0F172A"], screens: allSc };
      }
    }
    if (!it) return;
    gal = { it: it, pages: pages(it), idx: 0, zoom: false };
    renderGallery(); openModal(); $("#modal").classList.add("gallery-mode");
  }
  function renderGallery() {
    var it = gal.it, ps = gal.pages, p = ps[gal.idx], multi = ps.length > 1;
    var prevStrip = $(".gthumbs"), prevThumbScroll = prevStrip && gal.stripFor === it ? prevStrip.scrollLeft : 0;
    gal.stripFor = it;
    var crumb = [catLabel(it.category), it.group].concat(state.child ? [state.child] : []).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("<i>›</i>");
    var stage;
    if (!ps.length) {
      stage = '<div class="gcanvas ph-canvas">' + placeholder(it, true) + '</div><div class="gcaption"><span>00 · 项目封面</span><span>' + PENDING + "</span></div>";
    } else {
      var thumbs = ps.map(function (s, i) { return '<button class="gthumb ' + (i === gal.idx ? "active" : "") + '" data-gidx="' + i + '" title="' + esc(s.no + " · " + (s.full || s.label)) + '"><span class="gthumb-img"><img data-src="' + esc(s.image) + '" alt="' + esc(s.label) + '" loading="lazy" decoding="async" fetchpriority="low"></span><span class="gthumb-lb"><b>' + esc(s.no) + "</b>" + esc(s.label) + "</span></button>"; }).join("");
      stage = '<div class="gcanvas' + (gal.zoom ? " zoom" : "") + (isTall(p) ? " tall" : "") + '" id="gcanvas"><img id="gimg" class="gimg-pending" src="' + esc(p.image) + '" alt="' + esc(it.title + " · " + p.label) + '" fetchpriority="high" decoding="async"></div>' +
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
    if (ps.length) { bindMainImage(); setupThumbLazy(prevThumbScroll); preloadNext(); }
  }

  /* ---------- v16: gallery image loading (lazy thumbs, main-image priority, retry) ---------- */
  var thumbIO = null, thumbScrollHandler = null;
  function loadThumb(img) {
    if (!img || img.hasAttribute("src")) return;
    var src = img.getAttribute("data-src");
    if (src) img.setAttribute("src", src);
  }
  function fallbackThumbs(strip) {
    if (!strip || !gal) return;
    var sr = strip.getBoundingClientRect();
    $$(".gthumb", strip).forEach(function (b) {
      var i = +b.getAttribute("data-gidx"), r = b.getBoundingClientRect();
      var near = Math.abs(i - gal.idx) <= 6;
      var visible = sr.width > 0 && r.width > 0 && r.right >= sr.left - 240 && r.left <= sr.right + 240;
      if (near || visible) loadThumb(b.querySelector("img"));
    });
  }
  function setupThumbLazy(prevScroll) {
    if (thumbIO) { thumbIO.disconnect(); thumbIO = null; }
    var strip = $(".gthumbs");
    if (!strip) return;
    if (prevScroll) strip.scrollLeft = prevScroll;
    var active = $(".gthumb.active", strip);
    if (active && active.scrollIntoView) { try { active.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { active.scrollIntoView(false); } }
    var imgs = $$("img[data-src]", strip);
    if ("IntersectionObserver" in window) {
      thumbIO = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) { if (en.isIntersecting) { loadThumb(en.target); obs.unobserve(en.target); } });
      }, { root: strip, rootMargin: "0px 240px", threshold: 0 });
      imgs.forEach(function (im) { thumbIO.observe(im); });
    } else {
      fallbackThumbs(strip);
      requestAnimationFrame(function () { fallbackThumbs(strip); });
      if (thumbScrollHandler) strip.removeEventListener("scroll", thumbScrollHandler);
      thumbScrollHandler = function () { fallbackThumbs(strip); };
      strip.addEventListener("scroll", thumbScrollHandler, { passive: true });
    }
  }
  function preloadNext() {
    if (!gal || gal.pages.length < 2) return;
    [1, -1].forEach(function (d) {
      var n = gal.pages[(gal.idx + d + gal.pages.length) % gal.pages.length];
      if (n && n.image) { var im = new Image(); im.decoding = "async"; im.src = n.image; }
    });
  }
  function bindMainImage() {
    var c = $("#gcanvas"), img = $("#gimg");
    if (!c || !img) return;
    var base = img.getAttribute("src"), tries = 0;
    function ready() {
      c.classList.remove("is-loading", "is-error");
      img.classList.remove("gimg-pending");
      var l = $(".gload", c); if (l) l.remove();
      var r = $(".gretry", c); if (r) r.remove();
    }
    function showLoading() {
      if (c.classList.contains("is-loading")) return;
      c.classList.add("is-loading");
      if (!$(".gload", c)) c.insertAdjacentHTML("beforeend", '<div class="gload" role="status" aria-live="polite"><i aria-hidden="true"></i><span>图片加载中…</span></div>');
    }
    function failed() {
      c.classList.remove("is-loading");
      c.classList.add("is-error");
      var l = $(".gload", c); if (l) l.remove();
      if (!$(".gretry", c)) c.insertAdjacentHTML("beforeend", '<button type="button" class="gretry" data-gretry>国内访问较慢，点击重试加载</button>');
    }
    img.onload = ready;
    img.onerror = function () {
      if (tries < 1) {
        tries++;
        showLoading();
        setTimeout(function () {
          if ($("#gimg") !== img) return;
          img.src = base + (base.indexOf("?") >= 0 ? "&" : "?") + "retry=" + Date.now();
        }, 600);
        return;
      }
      failed();
    };
    img._gretry = function () {
      tries = 0;
      c.classList.remove("is-error");
      var r = $(".gretry", c); if (r) r.remove();
      showLoading();
      img.src = base + (base.indexOf("?") >= 0 ? "&" : "?") + "retry=" + Date.now();
    };
    if (img.complete && img.naturalWidth > 0) { ready(); return; }
    if (img.complete && img.naturalWidth === 0 && base) { img.onerror(); return; }
    // 只有加载超过 120ms 才显示骨架屏，已缓存的图片不会闪烁
    setTimeout(function () { if ($("#gimg") === img && !(img.complete && img.naturalWidth > 0) && !c.classList.contains("is-error")) showLoading(); }, 120);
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

  /* ---------- v7 · 产品思维与交付沉淀（基于 AI 赋能专业实践教学平台真实文档，已脱敏） ---------- */
  var PW = { mod: "m1", dec: "all" };
  function pwBadge(t, k) { return '<span class="pw-b pw-b-' + (k || "n") + '">' + t + "</span>"; }
  function pwTable(head, rows, cls) {
    return '<div class="pw-tw"><table class="pw-t ' + (cls || "") + '"><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (i === 0 ? ' class="pw-k"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function pwSec(no, title, sub, body) {
    return '<section class="pw-sec"><header class="pw-sec-h"><span class="pw-sec-no">' + no + "</span><div><h3>" + title + "</h3>" + (sub ? "<p>" + sub + "</p>" : "") + "</div></header>" + body + "</section>";
  }
  var PW_MODS = [
    ["m1", "01", "0-1 需求定义与 MVP 边界", "四阶段流程 · 基线 · In / Out · 四端页面清单"],
    ["m2", "02", "复杂系统建模", "RBAC 权限矩阵 · 状态流转 · 数据字典"],
    ["m3", "03", "真实产品决策复盘", "8 张 Trade-off 决策卡 · 来自决策日志"],
    ["m4", "04", "AI 工作流与产研协作", "人机分工 · PM 节点 · 研发交接 · 8 步验收"]
  ];

  function pwOverview() {
    var kpis = [
      ["4", "阶段", "0→1 流程", "谋划 · 架构 · 设计与文档 · 落地"],
      ["4", "端", "产品覆盖", "门户 · 学生 · 教师 · 管理"],
      ["10", "条", "需求基线 v1.0", "B-01～B-10 · 与甲方确认后冻结"],
      ["52", "条", "四端页面 / 模块清单", "门户 13 · 学生 15 · 教师 15 · 管理 9"],
      ["25", "个", "P0 必做页面 / 模块", "逐条清点：1 · 10 · 11 · 3"],
      ["80", "条", "产品决策记录", "D-001～D-080 · 决策日志"],
      ["17", "份", "页面字段表", "接口契约：门户 · 教师 · 管理 · 知识点"]
    ];
    return '<div class="pw-hero"><div class="pw-hero-main">' +
      '<div class="pw-kicker"><span class="pw-dot"></span>真实项目沉淀 · AI 赋能专业实践教学平台 · 一人兼任产品与 UI</div>' +
      "<h1>产品思维与交付沉淀</h1>" +
      "<p>从需求基线、MVP 裁剪、四端信息架构与 RBAC，到状态机、决策日志和研发交接——把一个 0→1 的 AI 教学平台，按产品经理的四阶段方法完整沉淀下来。</p>" +
      '<div class="pw-hero-tags"><span>需求基线</span><span>MVP 边界</span><span>RBAC</span><span>状态机</span><span>决策日志</span><span>AI 协作</span><span>UAT 验收</span></div></div>' +
      '<aside class="pw-goal"><span class="pw-goal-l">MVP 一句话目标</span><strong>能开一个教学班，学生能学、能练、能交，<br>教师能评</strong>' +
      '<ol class="pw-goal-flow"><li>管理：人与行政班</li><li>教师：教学班 + 班级码 + 发布</li><li>学生：加班 → 学 → 练 → 交</li><li>教师：参考自动评 + 终评</li></ol></aside></div>' +
      '<div class="pw-kpis">' + kpis.map(function (k) {
        return '<div class="pw-kpi"><div class="pw-kpi-n"><b>' + k[0] + "</b><i>" + k[1] + "</i></div><div class='pw-kpi-t'>" + k[2] + '</div><div class="pw-kpi-s">' + k[3] + "</div></div>";
      }).join("") + "</div>" +
      '<p class="pw-src">数字均从项目文档逐条清点：0-1 四阶段文档地图、需求基线 v1.0、产品信息架构 · 页面明细表、决策日志、17 份字段表。客户、学校与人员信息已脱敏。</p>';
  }

  function pwM1() {
    var stages = [
      ["一", "谋划期", "想清楚再动手", [["竞品分析报告", "todo"], ["业务流程图 · 教学班主链路", "ok"], ["第一期需求池 / MVP 清单", "ok"]], "门禁：主业务流判断清楚、MVP In / Out 能用来挡需求，再进入架构与画图。"],
      ["二", "架构期", "搭建系统骨架", [["产品信息架构 · 四端菜单树", "part"], ["页面明细表 · P0 / P1 / P2", "ok"], ["角色与权限矩阵表 RBAC", "ok"]], "门禁：菜单树稳定、RBAC 可供研发对照，再大规模补页面细节。"],
      ["三", "设计与文档期", "填补血肉", [["产品原型 · 四端线框 + 高保真", "ok"], ["PRD（过渡版）", "part"], ["需求基线 · 决策日志 · 字段表 · 示意字典", "ok"]], "原型先行，PRD 由基线 + 决策 + 字典 + 进度表拼成，研发前需加厚字段与异常。"],
      ["四", "落地期", "跟进与交付", [["验收测试文档 · 学生端 8 步 / 教师端", "part"], ["项目排期表", "part"], ["用户操作手册", "todo"]], "原则：先谋划再画图，谋划期不先开设计稿。"],
    ];
    var stTxt = { ok: ["已完成", "ok"], part: ["部分 / 骨架", "warn"], todo: ["待补", "off"] };
    var stageHtml = '<div class="pw-stages">' + stages.map(function (s, i) {
      return '<div class="pw-stage"><div class="pw-stage-top"><span class="pw-stage-i">' + s[0] + "</span><div><b>" + s[1] + "</b><small>" + s[2] + "</small></div></div><ul>" +
        s[3].map(function (d) { return "<li><span>" + d[0] + "</span>" + pwBadge(stTxt[d[1]][0], stTxt[d[1]][1]) + "</li>"; }).join("") + "</ul><p>" + s[4] + "</p>" + (i < 3 ? '<i class="pw-stage-arrow">→</i>' : "") + "</div>";
    }).join("") + "</div>";

    var roles = pwTable(["角色", "主要端", "在主链路中的职责"], [
      ["管理员", "管理端", "维护教师、学生、行政班等基础信息；<b>不管课、不评分</b>"],
      ["教师", "教师端", "建教学班、发班级码、发布课程 / 项目 / 数据、看进度、终评"],
      ["学生", "学生端", "凭班级码加入教学班、学资料、进工作台、提交、看评价"],
      ["访客 / 全员", "门户端", "浏览内容（可选）、登录后按角色进入对应端"]
    ]);
    var pains = '<div class="pw-cards3">' + [
      ["平台不能只是资源展示", "需求分析要求支持学生真实完成数据处理、编程、模型训练、结果分析与提交，并形成可评价成果。"],
      ["AI 助学，不代写", "基线 B-05：AI 提供知识解释、思路提示、报错分析；不直接代写完整答案。"],
      ["评价权在教师", "基线 B-07：系统自动评价（MAE / RMSE / MAPE）只作参考，最终评价由教师完成。"],
      ["进度成绩要有归属", "基线 B-10：教学班是 MVP 核心对象，进度、成果、成绩归属教学班。"],
      ["三端权限相互隔离", "不同角色登录后的菜单、数据权限、操作权限相互隔离；管理员不代备课、不代评分。"],
      ["口头需求不默认进范围", "未写入基线或变更记录的口头需求，不默认进入范围；冲突时以基线 B-01～B-10 为准。"]
    ].map(function (c) { return '<div class="pw-mini"><b>' + c[0] + "</b><p>" + c[1] + "</p></div>"; }).join("") + "</div>";

    var scope = '<div class="pw-io">' +
      '<div class="pw-io-col in"><h4>' + pwBadge("IN", "ok") + ' MVP 必须包含</h4><ul>' +
      ["门户：登录入口，能进入系统（登录页设计暂缓，D-009）", "学生：加入教学班、课程学习、进工作台、编程运行、提交、看评价", "教师：建教学班 / 班级码、维护课程资料、发布项目、挂数据、看进度、评价", "管理：维护教师 / 学生 / 行政班基础信息，角色权限基本可用", "主链路不可拆：管理建人 → 教师建班发布 → 学生学练交 → 教师评价 → 归属教学班"].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>" +
      '<div class="pw-io-col out"><h4>' + pwBadge("OUT", "bad") + ' 一期明确不做</h4><ul>' +
      ["公开课商城 / 社会注册 / 标价售卖", "AI 代写完整答案或整份报告（基线禁止）", "管理员代备课、代评分（基线禁止）", "完整多租户 SaaS 运营后台", "门户内嵌完整 IDE 替代学生端", "门户大面积 AI 侧栏 / 第二主屏（D-001 否决）", "申请试用页 / 售卖线索表单（D-008）", "全量双语、全部非功能压测达标证明", "多个专业线同时精品化：先 1 课 1 项目 1 数据跑通"].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div></div>" +
      '<div class="pw-next"><b>MVP 之后：</b>门户内容展厅完善 · 数据分组分配增强 · 自动评价规则可配 · 学情分析与导出 · 统一认证与监控 · 对外售卖配置</div>';

    function P(x) { return x === "P0" ? pwBadge("P0", "p0") : x === "P1" ? pwBadge("P1", "p1") : x === "P2" ? pwBadge("P2", "p2") : pwBadge(x, "off"); }
    var pages = pwTable(["端", "清单条数", "P0", "P1", "P2", "其他", "MVP 底线"], [
      ["门户端", "13", "1", "8", "3", "首期不做 1", "必须有登录入口；首页 / 列表可简"],
      ["学生端", "15", "10", "3", "2", "—", "加班 → 首页 / 课程 / 项目 → 工作台 → 提交 → 我的评价"],
      ["教师端", "15", "11", "2", "2", "—", "教学班 / 班级码 → 课 / 数据 / 项目 → 发布 → 进度 / 提交 / 评价"],
      ["管理端", "9", "3", "3", "2", "明确无页面 1", "用户管理、行政班、角色权限；无内容建设与评分页"],
      ["<b>合计</b>", "<b>52</b>", "<b>25</b>", "<b>16</b>", "<b>9</b>", "<b>2</b>", "页面可合并，实际路由数可少于清单条数"]
    ], "pw-num");

    return pwSec("1.1", "0→1 四阶段流程", "按产品经理标准四阶段组织文档，并如实标注每份文档的完成度。", stageHtml) +
      pwSec("1.2", "角色目标与业务要点", "先统一「谁在什么端做什么」，再拆页面。", roles + pains) +
      pwSec("1.3", "MVP 范围与边界取舍", "依据：需求基线 v1.0（已确认 10 条）· 第一期需求池 / MVP 清单。", scope) +
      pwSec("1.4", "四端 MVP 页面总览", "来源：产品信息架构 · 页面明细表。P0 = 无此跑不通主链路；P1 = 建议有、可极简；P2 = 第二期。", pages);
  }

  function pwM2() {
    function c(v) {
      var m = { "y": ["✓", "yes"], "n": ["✕", "no"], "r": ["👁 只读", "ro"], "x": ["—", "na"] };
      var k = m[v] || null;
      return k ? '<span class="pw-pm ' + k[1] + '">' + k[0] + "</span>" : '<span class="pw-pmt">' + v + "</span>";
    }
    var ends = pwTable(["端 / 能力", "访客", "学生", "教师", "管理员"], [
      ["门户展厅浏览", "y", "y", "y", "y"], ["门户登录", "y", "y", "y", "y"],
      ["进入学生端", "n", "y", "n*", "n"], ["进入教师端", "n", "n", "y", "n*"], ["进入管理端", "n", "n", "n", "y"],
      ["申请试用", "首期不做", "x", "x", "x"]
    ].map(function (r) { return [r[0]].concat(r.slice(1).map(c)); }), "pw-mx");
    var biz = pwTable(["功能模块", "访客", "学生", "教师", "管理员"], [
      ["查看门户课程 / 项目 / 数据目录", "试看规则内", "y", "y", "目录治理"],
      ["维护课程资料", "n", "n", "y", "n"],
      ["创建教学班 / 班级码", "n", "n", "y", "n"],
      ["向教学班发布课 / 项目 / 数据", "n", "n", "y", "n"],
      ["加入教学班（班级码）", "n", "y", "n", "n"],
      ["课程学习（班内）", "n", "y", "可后续", "n"],
      ["进入训练工作台 · 运行代码", "n", "y", "预览可后续", "环境配置可后续"],
      ["AI 助学（工作台）", "n", "y", "配置可后续", "服务管理可后续"],
      ["提交代码 / 结果 / 报告", "n", "y", "n", "n"],
      ["查看自己的评价 / 成绩", "n", "y", "x", "n"],
      ["查看班级学生进度", "n", "n", "y", "n"],
      ["自动参考分（系统）", "x", "仅参考", "参考", "x"],
      ["终评 / 退回重交", "n", "看结果", "y", "n"],
      ["维护教师 / 学生账号", "n", "n", "n", "y"],
      ["行政班 / 专业目录", "n", "n", "n", "y"],
      ["角色权限配置", "n", "n", "n", "y"],
      ["平台运行监控", "n", "n", "n", "可简"]
    ].map(function (r) { return [r[0]].concat(r.slice(1).map(c)); }), "pw-mx");
    var legend = '<div class="pw-legend"><span><i class="pw-pm yes">✓</i>可访问 / 可操作</span><span><i class="pw-pm ro">👁</i>只读</span><span><i class="pw-pm no">✕</i>不可</span><span><i class="pw-pm na">—</i>不涉及</span><span>* 一人多角色时由登录落地 / 选角色处理（P1）</span></div>';
    var fixed = '<div class="pw-note">MVP 固定三角色：管理员 · 教师 · 学生，账号绑定其一，<b>不做自定义角色矩阵</b>。敏感操作按「本班」隔离：教师只能看 / 评 / 重置班级码 / 发布自己班的内容，其他教师班与管理员均不可。</div>';

    var flow = pwFlow();
    var states = '<div class="pw-states">' + [
      ["教学班", "教师端 · D-012 / D-013", [["未发布", "草稿"], ["进行中", "已向学生开放"], ["已结束", "只读"]], "未发布 → 开放班级 → 进行中 → 结束教学班 → 已结束；已结束可重新开启。班开放 ≠ 自动发课。"],
      ["学生项目", "学生端 · 示意字典", [["todo", "未开始"], ["ing", "进行中"], ["sub", "已提交"], ["done", "已评价"], ["rework", "需重交"]], "列表 / 详情状态；步骤是执行清单，不是课件库。"],
      ["提交与评价", "学生 ⇄ 教师 · D-063", [["pending", "待教师评价 / 待终评"], ["done", "已评价 / 已评"], ["rework", "需重交"]], "项目勾选的成果都交齐才进入待终评；缺件留在学习进度，状态为未交。需重交是交齐后的质量退回。"],
      ["账号", "管理端 · 示意字典", [["启用", "可登录对应端"], ["停用", "不可登录"]], "停用 ≠ 退班：学籍仍在行政班，行政班名单包含停用账号。"]
    ].map(function (s) {
      return '<div class="pw-state"><div class="pw-state-h"><b>' + s[0] + "</b><small>" + s[1] + '</small></div><div class="pw-chips">' + s[2].map(function (x, i) {
        return '<span class="pw-chip"><code>' + x[0] + "</code>" + x[1] + "</span>" + (i < s[2].length - 1 ? '<i>›</i>' : "");
      }).join("") + "</div><p>" + s[3] + "</p></div>";
    }).join("") + "</div>";

    var ents = pwTable(["对象", "归属 / 维护方", "关键规则", "MVP"], [
      ["行政班", "管理端维护", "学籍组织；无班级码；不挂所属教师；成员仅为学生（D-027）", "P0"],
      ["教学班", "教师创建，绑定课程", "学生凭班级码加入；进度 / 提交 / 成绩归属教学班（B-10）", "P0"],
      ["班级码", "教师生成 / 重置", "学生加入凭证；错误或过期时提示，教师可重置", "P0"],
      ["课程", "教师备课", "结构：课 → 章 → 节 → 资料（D-015 升级）；整课发布到教学班", "P0"],
      ["实训项目", "教师配置", "与课程分开；步骤只有标题，不挂课件；一个项目只挂一套数据", "P0"],
      ["教学数据", "教师管理", "挂载入口在项目，不在数据页（D-048）；一份数据可挂多个项目", "P0"],
      ["知识点", "管理端课程名录", "专业 ⊃ 课程名录 ⊃ 规范知识点；教师只引用到章，新点走申请（D-077）", "—"],
      ["提交版本", "学生提交", "代码 · 运行结果 · 实验报告；退回后可再提交，历史版本保留", "P0"],
      ["评价", "系统 + 教师", "自动评价仅供参考；最终评价由教师完成（B-07）", "P0"]
    ].map(function (r) { return [r[0], r[1], r[2], r[3] === "P0" ? pwBadge("P0", "p0") : "后续"]; }));

    return pwSec("2.1", "四端角色 × 权限矩阵", "来源：角色与权限矩阵表（RBAC）。端级访问 + 业务功能两层。", legend + '<div class="pw-two"><div>' + ends + fixed + "</div><div>" + biz + "</div></div>") +
      pwSec("2.2", "教学班端到端主链路与状态流转", "来源：业务流程图 · 教学班主链路；虚线为数据就绪依赖，红色虚线为退回重交。", flow) +
      pwSec("2.3", "关键对象状态字典", "跨端统一状态文案，保证三端演示数据一致、不穿帮。", states) +
      pwSec("2.4", "核心实体与归属规则", "跨端对象不是页面，但决定权限语义与数据归属。", ents);
  }

  function pwFlow() {
    function lane(y, label, cls) {
      return '<rect class="pw-lane ' + cls + '" x="8" y="' + y + '" width="1184" height="84" rx="12"/>' +
        '<text class="pw-lane-t" x="26" y="' + (y + 47) + '">' + label + "</text>";
    }
    function node(x, y, w, t1, t2, cls) {
      var cy = t2 ? y + 25 : y + 32;
      return '<g class="pw-node ' + (cls || "") + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="52" rx="10"/>' +
        '<text x="' + (x + w / 2) + '" y="' + cy + '">' + t1 + "</text>" + (t2 ? '<text class="sub" x="' + (x + w / 2) + '" y="' + (y + 41) + '">' + t2 + "</text>" : "") + "</g>";
    }
    function arrow(d, cls) { return '<path class="pw-arr ' + (cls || "") + '" d="' + d + '" marker-end="url(#pwah' + (cls === "back" ? "b" : cls === "dep" ? "d" : "") + ')"/>'; }
    var s = '<svg class="pw-flow" viewBox="0 0 1200 520" role="img" aria-label="教学班端到端主链路与状态流转图"><defs>' +
      '<marker id="pwah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mk"/></marker>' +
      '<marker id="pwahb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mkb"/></marker>' +
      '<marker id="pwahd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mkd"/></marker></defs>';
    s += lane(8, "门户端", "l-portal") + lane(104, "管理端", "l-admin") + lane(200, "教师端", "l-teacher") + lane(296, "学生端", "l-student") + lane(392, "评价 · 归属", "l-eval");
    // portal
    s += node(120, 24, 150, "打开门户", "浏览内容") + node(310, 24, 150, "登录", "按角色分流");
    s += arrow("M270 50H306");
    s += '<text class="pw-lbl" x="490" y="54">门户只做展示 + 登录；教学班 / 工作台 / 提交评价不在门户做完整流程（D-002）</text>';
    // admin
    s += node(120, 120, 190, "维护教师 / 学生账号", "行政班等基础信息") + node(350, 120, 150, "基础数据就绪", "");
    s += arrow("M310 146H346");
    s += '<text class="pw-lbl" x="530" y="150">管理员不建课程内容、不发项目、不给学生评分</text>';
    // teacher
    s += node(120, 216, 140, "创建教学班", "") + node(284, 216, 130, "生成班级码", "可重置") + node(438, 216, 190, "建设课程 / 数据 / 项目", "可与建班并行准备") + node(652, 216, 170, "向教学班发布", "对学生生效以发布为准");
    s += arrow("M260 242H280") + arrow("M414 242H434") + arrow("M628 242H648");
    s += '<g class="pw-statepill"><rect x="850" y="222" width="330" height="40" rx="20"/><text x="1015" y="247">班状态：未发布 → 进行中 → 已结束</text></g>';
    // student
    s += node(120, 312, 130, "凭班级码加入", "教学班") + node(272, 312, 110, "课程学习", "") + node(404, 312, 120, "项目中心", "看任务 / 步骤") + node(546, 312, 140, "训练工作台", "运行 · 看报错") + node(708, 312, 120, "结果分析", "") + node(850, 312, 130, "提交三件套", "代码 / 结果 / 报告");
    s += arrow("M250 338H268") + arrow("M382 338H400") + arrow("M524 338H542") + arrow("M686 338H704") + arrow("M828 338H846");
    // eval
    s += node(850, 408, 150, "查看过程与提交", "已交齐才待终评") + node(640, 408, 170, "参考自动评价", "MAE / RMSE / MAPE") + node(420, 408, 180, "教师终评 / 反馈", "或退回重交") + node(120, 408, 180, "进度 · 提交 · 成绩", "∈ 该教学班", "own");
    s += arrow("M846 434H814") + arrow("M636 434H604") + arrow("M416 434H304");
    // cross-lane
    s += arrow("M700 268V308", "dep");
    s += '<text class="pw-lbl sm" x="706" y="293">发布后班内可见</text>';
    s += arrow("M915 364V404");
    // rework back
    s += '<path class="pw-arr back" d="M510 460V486H1120V350H984" marker-end="url(#pwahb)"/>';
    s += '<text class="pw-lbl back" x="815" y="480">教师退回重交 → 学生可再提交 · 历史版本保留</text>';
    s += "</svg>";
    var exc = '<div class="pw-exc"><b>关键分叉与异常</b><ul>' +
      [["班级码错误 / 过期", "提示错误；教师可重置码"], ["未加入教学班", "看不到该班发布的课 / 项目"], ["项目未发布", "学生项目中心不出现或不可进入工作台"], ["代码运行失败", "工作台展示报错；可求助 AI；不中断平台"], ["缺必交成果", "不进提交列表与评价页，留在学习进度（D-063）"], ["教师退回重交", "学生可再提交；历史版本保留"]].map(function (e) { return "<li><span>" + e[0] + "</span>" + e[1] + "</li>"; }).join("") + "</ul></div>";
    return '<div class="pw-flowwrap">' + s + "</div>" + exc;
  }

  var PW_DECISIONS = [
    { id: "D-001", date: "2026-07-29", ends: ["门户"], topic: "AI 边界", title: "门户 AI：大侧栏 → 右下小弹窗",
      conflict: "门户课程 / 项目页要不要放 AI？若放，用占主区的大侧栏还是轻量入口？",
      options: [["占主区的大面积 AI 侧栏 / 第二主屏", false], ["右下角悬浮按钮 + 约 320×440 小弹窗", true], ["门户完全不放 AI（若甲方否决时的备选）", false]],
      final: "采用右下角小弹窗，不做占主区的大侧栏。",
      why: ["门户是内容展厅，大侧栏像半成品工作台，抢主内容", "深度 AI 在学生端工作台（B-05）", "门户只需要「边看边问」的轻量入口"],
      result: "边界：只做知识点解释与目标 / 步骤 / 评价提示，不代写。状态为产品已定（原型），门户是否保留 AI 待甲方确认。" },
    { id: "D-008", date: "2026-07-31", ends: ["门户"], topic: "范围裁剪", title: "申请试用移出首期",
      conflict: "门户是否需要「申请试用」页承接售卖线索？",
      options: [["保留申请试用页与线索表单", false], ["首期不做，校内部署隐藏入口", true]],
      final: "申请试用页不做；校内部署默认无该入口。",
      why: ["当前为校内落地场景", "售卖线索不是本阶段目标"],
      result: "门户页面 PT-07 取消，不再列为待设计；MVP 清单同步写入「明确不做」。" },
    { id: "D-022", date: "2026-08-03", ends: ["学生"], topic: "信息架构", title: "加入教学班：低频入口不占主导航",
      conflict: "「加入教学班」单独占主导航，与课程 / 项目平级，低频入口过重，体验鸡肋。",
      options: [["加入教学班作为常驻一级菜单", false], ["作为首页子流程：未入班时首页主按钮引导", true]],
      final: "登录后默认进学生首页；未入班时首页主按钮「输入班级码加入」；已入班后加班只保留「加入其他班」弱入口。",
      why: ["按使用频率分配导航权重", "已入班学生的主导航应服务课 / 项目 / 提交主任务", "成功后回到首页指挥台，不放与侧栏重复的快捷入口"],
      result: "形成学生端 8 步演示脚本的第 1～2 步，并写入学生端验收文档。" },
    { id: "D-027", date: "2026-08-05", ends: ["管理"], topic: "对象建模", title: "行政班 ≠ 教学班",
      conflict: "行政班页的「添加成员」容易与教学班 / 班级码混淆；行政班是否挂教师也不清楚。",
      options: [["行政班沿用班级码 / 邀请式加人", false], ["行政班 = 学籍组织，与教学班彻底分开", true]],
      final: "行政班由管理端维护：无班级码、不挂所属教师、成员仅为学生；挂班入口只在用户管理新建 / 编辑学生时。",
      why: ["避免两个「班」概念在界面上互相污染", "教学班仍由教师创建 + 班级码，学生登录后凭码加入教学班"],
      result: "列表 → 详情（成员表）两级；管理端示意字典写明「≠ 教学班」，后续详情迭代延续该边界。" },
    { id: "D-015", date: "2026-08-17", ends: ["门户", "教师", "学生"], topic: "对象建模", title: "课程结构升级为 课 → 章 → 节 → 资料",
      conflict: "早期 MVP 约定「不做节」，资料只挂在章下；实际课程内容需要更细的层级。",
      options: [["维持 课 → 章 → 资料", false], ["升级为 课 → 章 → 节 → 资料", true]],
      final: "升级为四层结构，废止「MVP 不做节」；教师端仍用同一棵树管理课 / 章 / 节 / 资料。",
      why: ["节承载资料上传：上传到当前节，行内替换 / 删除", "发布粒度为整课发到教学班（含章 / 节 / 资料）", "门户目录展示章 + 节，右侧为该节资料"],
      result: "门户、学生端示意字典同步对齐；教师 / 学生线框在对应端设计时再改。" },
    { id: "D-048", date: "2026-09-02", ends: ["教师"], topic: "交互收敛", title: "砍掉数据页「选用到项目」，绑定只在项目挂载区",
      conflict: "教学数据配置页和实训项目页都能发起「数据 ↔ 项目」绑定，出现两处入口、一次假确认。",
      options: [["数据页保留「选用到项目 / 挂到更多项目」弹窗", false], ["只保留实训项目「挂载教学数据」：下拉选数据 + 确认挂载", true]],
      final: "砍掉数据页的选用入口；绑定只在项目挂载区确认。",
      why: ["数据页弹窗只是跳转预填，真正写绑定在项目页", "从数据页发起等于多走一步假确认", "绑定是项目配置，不是分享文件"],
      result: "规则保留：一份数据可被多个项目各挂一套，一个项目只挂一套；HTML、文档与设计稿页头按钮同步对齐。" },
    { id: "D-063", date: "2026-10-08", ends: ["教师"], topic: "状态机", title: "缺必交不进待终评；需重交是质量退回",
      conflict: "提交与评价列表里，「没交齐」和「交齐但质量不合格被退回」混在一起，人数也对不上。",
      options: [["评价页增加第四种「缺件不能打分」状态", false], ["只画已交齐的提交；缺件留在学习进度", true]],
      final: "项目勾选的成果都交了，才进入提交与评价；缺件不进提交列表和评价页。提交页只有三种人：待终评 / 需重交 / 已评。",
      why: ["需重交是交齐之后教师的质量退回，不是缺文件", "AI 评语草稿只根据已交文件；重交说明只写质量问题", "学习进度与提交两处人数必须能对上"],
      result: "覆盖此前示意中的冲突口径；学习进度页同步露出需重交的学生。" },
    { id: "D-077", date: "2026-11-30", ends: ["管理", "教师", "学生"], topic: "对象建模", title: "知识点挂名录：教师只引用到章，新点走申请",
      conflict: "章后练习按知识点推题，但知识点从哪来没定。两个极端都会出问题：管理员录完所有点、老师只能用，跟不上课；每个老师自己发明一套，题库检索、跨班对照、换老师接课全乱。",
      options: [["管理员集中维护，教师只能使用", false], ["教师各自维护私有知识点", false], ["规范点放在管理端课程名录，教师引用到章，缺的点申请新增", true]],
      final: "规范知识点挂在管理端「专业 ⊃ 课程名录」下；教师备课只把已启用的点勾选引用到章；名录没有的点提交申请，通过后才能挂章。",
      why: ["管理端不决定、不展示「引用到哪一章」——章是老师建的", "第一版不做别名，保证规范名唯一", "本期审核就在名录页，由管理员处理"],
      result: "管理端 / 教师端知识点相关状态进入设计稿；学生端本章知识点使用同一套标识。" }
  ];
  function pwM3() {
    var ends = ["all", "门户", "学生", "教师", "管理"];
    var names = { all: "全部", "门户": "门户端", "学生": "学生端", "教师": "教师端", "管理": "管理端" };
    var filters = '<div class="pw-filters"><span>按影响端筛选</span>' + ends.map(function (e) {
      var n = e === "all" ? PW_DECISIONS.length : PW_DECISIONS.filter(function (d) { return d.ends.indexOf(e) >= 0; }).length;
      return '<button class="pw-f' + (PW.dec === e ? " on" : "") + '" data-pw-dec="' + e + '">' + names[e] + "<i>" + n + "</i></button>";
    }).join("") + '<em>从决策日志 80 条中精选 8 条有明确取舍的决策</em></div>';
    var cards = PW_DECISIONS.map(function (d) {
      var show = PW.dec === "all" || d.ends.indexOf(PW.dec) >= 0;
      return '<article class="pw-dec"' + (show ? "" : " hidden") + '><header><span class="pw-dec-id">' + d.id + '</span><div><h4>' + d.title + '</h4><div class="pw-dec-meta"><span>' + d.date + "</span>" + pwBadge(d.topic, "topic") + d.ends.map(function (e) { return pwBadge(names[e], "end"); }).join("") + "</div></div></header>" +
        '<div class="pw-dec-b"><div class="pw-dec-row"><span class="pw-lab">冲突背景</span><p>' + d.conflict + "</p></div>" +
        '<div class="pw-dec-row"><span class="pw-lab">备选方案</span><ul class="pw-opts">' + d.options.map(function (o) { return '<li class="' + (o[1] ? "pick" : "") + '"><i>' + (o[1] ? "✓" : "") + "</i>" + o[0] + "</li>"; }).join("") + "</ul></div>" +
        '<div class="pw-dec-final"><span class="pw-lab">最终拍板</span><p>' + d.final + '</p><ul>' + d.why.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul></div>" +
        '<div class="pw-dec-row"><span class="pw-lab">影响与落地</span><p>' + d.result + "</p></div></div></article>";
    }).join("");
    return '<div class="pw-sec pw-sec-flat"><header class="pw-sec-h"><span class="pw-sec-no">03</span><div><h3>Trade-off 决策卡</h3><p>决策日志的写法：一事一条，记录「为什么做成这样」，防止口径反复、与甲方对不上。</p></div></header>' + filters + '<div class="pw-decs">' + cards + "</div></div>";
  }

  function pwM4() {
    var loop = '<div class="pw-loop">' + [
      ["读", "新对话先读冷启动卡", "ai-bootstrap → 产品 playbook → 设计 playbook → 冻结结论与最近决策；禁止只凭聊天记忆开工。"],
      ["结构化", "需求与文档骨架", "AI 起草文档骨架与决策条目；基线、MVP、页面清单按四阶段专业命名归档。"],
      ["原型", "HTML 线框 / 高保真", "AI 批量改线框、对齐文案；示意数据三端共用同一套字典。"],
      ["规格", "字段表与状态", "逐页字段表写清字段、禁区、空态与弹窗文案，作为接口契约。"],
      ["人审", "拍板与验收", "边界与优先级由人拍板；AI 不得擅自把「可选」升格为「基线强制」。"],
      ["交接", "研发对接一页", "冻结数字、阅读顺序、产品锁、已知债与不在范围，一次说清。"]
    ].map(function (x, i) { return '<div class="pw-loop-i"><span>' + (i + 1) + "</span><b>" + x[0] + " · " + x[1] + "</b><p>" + x[2] + "</p></div>"; }).join("") + "</div>";
    var split = '<div class="pw-two">' + pwTable(["人（产品 / 设计）", "AI 助手"], [
      ["拍板边界与优先级", "起草文档骨架、决策条目"],
      ["验收「能不能给外人讲」", "批量改线框、对齐文案"],
      ["甲方沟通策略", "生成确认问题选项"],
      ["最终对外话术", "检查闭环话术是否夸大"]
    ]) + '<div class="pw-pmnodes"><b>AI 必须先提醒的 PM 节点</b><ol><li>新增或砍掉能力</li><li>准备发给甲方 / 老师</li><li>页面从「示意」变成「定稿」</li><li>跨端职责变化</li><li>连续只改视觉，文档明显落后</li><li>范围变了但基线 / MVP / 决策日志未动</li></ol><p>提醒后由人选择：现在补 / 记 TODO 稍后补 / 跳过（记风险）。一人兼任产品与 UI，可在「PM 模式」与「UI 模式」间切换。</p></div></div>';
    var handoff = '<div class="pw-hand">' + [
      ["01", "需求基线", "范围边界；没写进来的口头需求不算"],
      ["02", "决策日志", "为什么这样；与字段表冲突时以决策为准"],
      ["03", "该页字段表", "字段、禁区、空态、弹窗文案"],
      ["04", "示意数据字典", "人名 / 班 / 课 / 项目必须同一套"],
      ["05", "高保真 HTML", "可执行的页面例子"],
      ["06", "设计稿", "冻稿附图，不是唯一实现源"]
    ].map(function (x) { return '<div class="pw-hand-i"><span>' + x[0] + "</span><b>" + x[1] + "</b><p>" + x[2] + "</p></div>"; }).join("") + "</div>" +
      '<div class="pw-cards3">' + [
        ["冻结数字先行", "品牌色、顶栏 / 侧栏 / 间距 / 字号等先写进主题，再画页面；hover 等系统态看规范站，不逐页出图。"],
        ["产品锁", "课 ≠ 项目；班详情不负责发课发项目；发布粒度为整课 / 整项目 → 教学班。"],
        ["组件策略", "不要求按设计稿另建完整组件库，建议用现有后台组件做主题覆盖。"],
        ["已知债如实写", "例如学生端高保真仍是闭环缺口，不在教师端规范里顺带处理。"]
      ].map(function (c) { return '<div class="pw-mini"><b>' + c[0] + "</b><p>" + c[1] + "</p></div>"; }).join("") + "</div>";
    var steps = [
      ["1", "首页未入班 → 加班 → 回首页", "未入班空态有加入入口；输入班级码成功后回首页看到班信息与待办"],
      ["2", "课程列表 → 学习资料", "先见多课列表，再进入学习态与章节资料"],
      ["3", "项目列表 → 详情 → 工作台", "先见多项目列表；详情可见步骤与成果要求；可进入工作台"],
      ["4", "运行 / 报错 → AI", "有输出 / 报错示意；AI 提供解释 / 提示 / 报错分析之一，不代写整份答案"],
      ["5", "提交三件套 → 成功", "代码 / 结果 / 报告附件区存在，提交成功反馈清晰"],
      ["6", "我的评价 · 列表 + 待评详情", "提交列表与待评详情状态一致"],
      ["7", "终态示意（已评 / 需重交）", "已评显示分数与评语；需重交显示意见与去重交入口"],
      ["8", "教师端对照（可选）", "示意同学 / 项目名与学生字典大致同套；失败只说明跨端未联调"]
    ];
    var uat = '<div class="pw-uat">' + steps.map(function (s) { return '<div class="pw-uat-i' + (s[0] === "8" ? " opt" : "") + '"><span>' + s[0] + "</span><div><b>" + s[1] + "</b><p>" + s[2] + "</p></div></div>"; }).join("") + "</div>" +
      '<div class="pw-note"><b>通过标准：</b>步骤 1～7 全部勾选，步骤 8 可选。<b>有条件通过：</b>1～7 有 ≤2 条非阻断问题并记录。<b>不通过：</b>出现阻断（进不了下一页 / 状态错误）。验收对象是本端 MVP 主链路原型闭环，不是四端联调或开发终验。</div>';
    var dod = pwTable(["阶段", "Done 标准"], [
      ["结构冻结", "结构冻结清单打勾并写入项目说明"],
      ["色系冻结", "唯一色板 + 变量计划明确"],
      ["最小集", "最小交付集各项齐，或明示砍项"],
      ["样板定调", "3～5 个样板页走查通过，决策者认可气质"],
      ["分端 P0", "进度表 P0 全部完成，主路径可演示"],
      ["可研发", "需求文档 / 原型链接齐 + 研发对接一页"]
    ]);
    return pwSec("4.1", "AI 参与的产品设计闭环", "AI 负责起草、批量产出与一致性检查；范围、取舍和对外口径由人决定。", loop + split) +
      pwSec("4.2", "研发交接：按页阅读顺序", "来源：研发对接文档。「按正在做的那一页读」，不要求研发从需求文档第一行读到最后。", handoff) +
      pwSec("4.3", "学生端 8 步验收", "来源：验收测试文档 · 学生端 UAT（原「学生端 8 步验收 checklist」）。", uat) +
      pwSec("4.4", "设计走查与 Done 定义", "区分「设计基建做完」「某端高保真做完」「整包设计做完」，不混说。", dod);
  }

  function renderThinking() {
    var host = $("#doc-sections");
    var body = { m1: pwM1, m2: pwM2, m3: pwM3, m4: pwM4 }[PW.mod]();
    host.innerHTML = '<div class="pw">' + pwOverview() +
      '<nav class="pw-tabs" role="tablist">' + PW_MODS.map(function (m) {
        return '<button class="pw-tab' + (PW.mod === m[0] ? " on" : "") + '" role="tab" aria-selected="' + (PW.mod === m[0]) + '" data-pw-mod="' + m[0] + '"><span>' + m[1] + "</span><div><b>" + m[2] + "</b><small>" + m[3] + "</small></div></button>";
      }).join("") + "</nav>" +
      '<div class="pw-panel" data-pw-panel="' + PW.mod + '">' + body + "</div></div>";
    $("#doc-empty").hidden = true;
  }

  /* ---------- featured ---------- */
  function workById(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  /* ---------- v3 · 小羊草地：Hero 游乐场 + Bento ---------- */
  var STICKERS = [
    { t: "#8年老司机", c: "s-lime", x: 0.04, y: 0.06, r: -3 },
    { t: "#AI产品×UI", c: "s-purple", x: 0.56, y: 0.05, r: 2 },
    { t: "#0-1产品与设计", c: "s-mint", x: 0.96, y: 0.14, r: -2.5 },
    { t: "#AI重度玩家", c: "s-white", x: 0.06, y: 0.44, r: 2.5 },
    { t: IS_PUB ? "#攀岩小程序" : "#石刻攀岩", c: "s-coral", x: 0.52, y: 0.46, r: -2 },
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
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-wave\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><rect x=\"81\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 86 178)\"/><rect x=\"109\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 114 178)\"/><path d=\"M58 142 C44 136 36 124 34 110\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 142 C156 136 164 124 166 110\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-18 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(18 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"34\" cy=\"108\" r=\"7\" fill=\"#142119\"/><circle cx=\"166\" cy=\"108\" r=\"7\" fill=\"#142119\"/></svg>";
  }
  function workById(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  /* ---------- v3 · 小羊草地：Hero 游乐场 + Bento ---------- */
  var STICKERS = [
    { t: "#8年老司机", c: "s-lime", x: 0.04, y: 0.06, r: -3 },
    { t: "#AI产品×UI", c: "s-purple", x: 0.56, y: 0.05, r: 2 },
    { t: "#0-1产品与设计", c: "s-mint", x: 0.96, y: 0.14, r: -2.5 },
    { t: "#AI重度玩家", c: "s-white", x: 0.06, y: 0.44, r: 2.5 },
    { t: IS_PUB ? "#攀岩小程序" : "#石刻攀岩", c: "s-coral", x: 0.52, y: 0.46, r: -2 },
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
  function workById(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  function caseOf(id) { return DATA.works.featured.cases.filter(function (c) { return c.id === id; })[0] || {}; }
  function screensN(ids) { return ids.map(workById).filter(Boolean).reduce(function (a, w) { return a + (w.screens || []).length; }, 0); }
  function linksOf(ids) { return '<div class="case-links">' + ids.map(workById).filter(Boolean).map(function (w) { return '<button class="case-link" data-work="' + esc(w.id) + '">' + esc(w.title.replace(/（.*?）/g, "")) + " · " + (w.screens || []).length + ' 屏<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>'; }).join("") + "</div>"; }
  function shotCover(k) {
    var list = SHOTS[k];
    return '<div class="b-cover fig-cover shots">' +
      list.map(function (s, i) { return '<img class="shot' + (i ? "" : " on") + '" src="' + pubImg(s[2]) + '" alt="' + esc(s[1]) + '"' + (i ? ' loading="lazy"' : "") + ">"; }).join("") +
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
      '<div class="b-foot"><span class="b-count">' + o.n + (o.unit ? " " + esc(o.unit) : " 屏精选界面") + "</span>" +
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
        (IS_PUB ? '<div class="hero-cta"><button class="btn primary" data-tab="works">浏览项目成品' + ARROW + '</button><button class="btn" data-tab="egg">互动彩蛋 · 留张便签</button></div>' : '<div class="hero-cta"><button class="btn primary pf-jump" data-pf-jump>浏览 48 页完整作品集 ↓</button><button class="btn" data-tab="works">项目成品' + ARROW + '</button><button class="btn" data-resume>查看在线简历</button></div>') +
      "</div>" +
      '<div class="playground" id="playground" aria-label="可拖拽贴纸游乐场">' +
        '<div class="pg-bar"><span class="pg-dots"><i></i><i></i><i></i></span><span class="pg-title">playground.fig · 拖拽贴纸试试</span><button type="button" class="pg-reset" data-sticker-reset>整理归位</button></div>' +
        '<div class="pg-board" id="pg-board">' +
          '<span class="pg-cursor" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M2 1.5 13.5 7 8 8.4 5.6 14z"/></svg><b>' + (IS_PUB ? '小羊' : '杨丽') + '</b></span>' +
          STICKERS.map(function (s, i) { return '<button type="button" class="sticker ' + s.c + '" data-sticker="' + i + '" style="--r:' + s.r + 'deg">' + esc(s.t) + "</button>"; }).join("") +
        "</div>" +
      "</div>" +
      '<div class="hp-facts">' + h.facts.map(function (x) { return '<div class="hf"><b>' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>" +
    "</section>";

    var tiles = [];
    // Row 1: 闻道之萌 (7 cols) + 个人状态卡 (5 cols)
    tiles.push(projTile({ cls: "b-flag b-wendao", work: "wendao", title: pubText("闻道之萌 AI 新能源实训平台"),
      text: [cw.title, cw.desc, cw.kicker].concat(cw.facts || []).join(" "),
      cover: shotCover("wendao"), chips: [["B 端 · 0-1 · 四端"], ["2026.12 上线", "s-coral"], ["AI 工作台", "s-purple"]],
      desc: cw.desc, extra: '<div class="tags">' + (cw.facts || []).slice(0, 2).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>", n: screensN(cw.works || ["wendao-proto", "wendao-teacher", "wendao-student", "wendao-admin"]) }));
    tiles.push({ html: '<article class="card bento b-me" data-text="' + esc(r.name + " " + r.title + " 简历 状态 设计 产品 AIGC") + '">' +
      '<div class="me-top"><button type="button" class="me-sheep" data-sheep aria-label="戳一下宠物">' + sheepSVG() + '</button><div class="me-id"><p class="me-kicker">今日状态 · Status</p><h3>' + esc(h.name) + "</h3><p>" + esc(h.title) + "</p></div></div>" +
      '<div class="me-mood"><span class="me-label">当前心情 / 灵感状态机</span><button type="button" class="mood-btn" data-mood title="点击切换心情">' + esc(MOODS[moodIdx]) + '</button></div>' +
      '<ul class="me-meta">' + r.meta.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" +
      '<div class="me-stats"><div><b>UI 设计</b><span>设计系统与多端高保真</span></div><div><b>AI 产品 0-1</b><span>需求梳理 · 原型 · 落地</span></div><div><b>AIGC 工作流</b><span>图标 · 插画 · 视觉赋能</span></div></div>' +
      (IS_PUB ? '<div class="me-cta"><button class="btn primary" data-tab="works">查看项目成品' + ARROW + '</button><button class="btn" data-tab="egg">去互动彩蛋留便签</button></div></article>' : '<div class="me-cta"><button class="btn primary" data-resume>打开简历' + ARROW + '</button><button class="btn" data-pf-jump>看完整作品集 ↓</button></div></article>') });

    // Row 2 (图一 — exact 3 side-by-side cards): 1. 石刻攀岩小程序  2. 运营视觉设计  3. 每刻检
    tiles.push(projTile({ cls: "b-sq b-shike", work: "shike", title: pubText("石刻攀岩小程序"),
      text: [cs.title, cs.desc, cs.kicker, "售卡 约课 核销 MVP"].join(" "),
      cover: phoneCover([["assets/works-v4/shike/01.webp", pubText("石刻攀岩小程序首页")], ["assets/works-v4/shike/05.webp", "课程详情 · 约课"]], "tone-mint"),
      chips: [["售卡 · 约课 · 核销 MVP", "s-mint"], ["概念方案 · 未上线"]],
      desc: "为本地攀岩馆独立梳理需求与核心交易链路，落地高保真小程序核心页面与视觉规范。", n: screensN(["shike"]) }));
    if (IS_PUB) {
    tiles.push(projTile({ cls: "b-sq b-xbs", work: "xiaobangshou", title: pubText("小帮手 3.0 社区生活服务 App"),
      text: [cx.title, cx.desc, cx.kicker, "到家服务 社区生活 留存 DAU"].join(" "),
      cover: phoneCover([["assets/works-v4/xiaobangshou/01.webp", "到家服务 App 首页"], ["assets/works-v4/xiaobangshou/13.webp", "清洗套餐 · 服务列表"]], "tone-coral"),
      chips: [["移动端 · 到家服务"], ["3.0 改版 · 已上线", "s-coral"]],
      desc: (cx.desc || "") + " 上线后留存 +12%、DAU +57%、找服务耗时 -14%。", n: screensN(["xiaobangshou"]) }));
    } else {
    tiles.push(projTile({ cls: "b-sq b-ops", work: "posters", title: "运营视觉设计",
      text: "运营 平面 节日海报 易拉宝 金钞设计 品牌物料 五一 端午 国庆 元旦",
      cover: '<div class="b-cover fig-cover bleed"><img src="assets/works-v4/posters/cover-bento.webp" alt="运营视觉 · 节日海报：五一、端午、元旦" loading="lazy"><span class="bleed-cap">节日海报 · 易拉宝 · 金钞设计</span></div>',
      chips: [["平面 · 运营"], ["海报 · 易拉宝 · 金钞", "s-coral"]],
      desc: "节日海报、展会易拉宝、金钞设计与品牌运营物料，统一品牌调性并延展到多场景传播。", n: screensN(["posters"]), unit: "张运营设计" }));
    }
    tiles.push(projTile({ cls: "b-sq b-meike", work: "meikejian", title: pubText("每刻检多端检测系统"),
      text: [cm.title, cm.desc, cm.kicker, pubText("受检端 扫描端 大屏端 每刻检")].join(" "),
      cover: '<div class="b-cover fig-cover bleed"><img src="assets/works-v4/meikejian/13.webp" alt="' + pubText('每刻检 · 数据概览大屏') + '" loading="lazy"><span class="bleed-cap">大屏端 · 数据概览</span></div>',
      chips: [["受检端 · 扫描端 · 大屏端"], ["已上线", "s-coral"]],
      desc: pubText("江苏美克 2021.06–2025.04 · 负责受检端、扫描端与实时数据大屏多端检测系统设计与上线。"), n: screensN(["meikejian"]) }));

    // Row 3 (图二): 脑雾灵感库 (5 cols) + 虚拟仿真大卡 (7 cols, default cover = VR A/O 污水处理首页!)
    if (!IS_PUB) tiles.push({ html: '<a class="card bento b-side" href="' + esc(sd.url) + '" target="_blank" rel="noopener" data-text="' + esc([sd.title, sd.desc, sd.badge].concat(sd.tags).join(" ")) + '">' +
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
    if (!IS_PUB) html += pfSection();
    $("#featured").innerHTML = html;
    if (!IS_PUB) renderPf();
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
    var t = e.target.closest && e.target.closest("button[data-mode],[data-mood],[data-sheep],[data-sticker-reset],[data-shot]");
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
    if (IS_PUB) return;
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
    var t = e.target.closest("[data-cg-spec],[data-cg-page],[data-cg-seg],[data-cg-tab],[data-cg-chip],[data-cg-toast],[data-cg-modal],[data-cg-close],[data-cg-confirm],[data-cg-reset],[data-cg-copy],[data-cscene],[data-comp-open],[data-cm-close],[data-tab],[data-res],[data-svg],[data-cat],[data-fold],[data-node],[data-group],[data-child],[data-iscene],[data-work],[data-icon-open],[data-copy-set],[data-doc],[data-pw-mod],[data-pw-dec],[data-hex],[data-gidx],[data-gstep],[data-gretry],[data-copy-md],[data-copy-code],[data-close],#gcanvas,#drawer-btn,#side-close,#side-backdrop,#works-reset,[data-resume],[data-print],[data-ill],[data-lb],[data-lb-close]");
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
    var pm = t.closest("[data-pw-mod]"); if (pm) { PW.mod = pm.dataset.pwMod; renderThinking(); pm = document.querySelector('.pw-tab[data-pw-mod="' + PW.mod + '"]'); if (pm) pm.focus({ preventScroll: true }); return; }
    var pd = t.closest("[data-pw-dec]"); if (pd) { PW.dec = pd.dataset.pwDec; renderThinking(); return; }
    if (ds.gidx != null && gal) { gal.idx = +ds.gidx; gal.zoom = false; return renderGallery(); }
    if (ds.gstep && gal) return gstep(+ds.gstep);
    if (t.hasAttribute("data-gretry")) { var gi = $("#gimg"); if (gi && gi._gretry) gi._gretry(); return; }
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

  Promise.all(["data/works.json", "data/assets.json", "data/docs.json", "data/portfolio.json"].map(function (u) { return u + "?v=20261218v16"; }).map(function (u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }))
    .then(function (r) {
      DATA.works = IS_PUB ? sanitizeNode(r[0]) : r[0];
      if (IS_PUB && DATA.works && Array.isArray(DATA.works.items)) {
        /* v15 · 公开引流版：隐藏整个「平面」分类（运营海报 / 品牌画册 / Icon / 插画 / AIGC） */
        DATA.works.items = DATA.works.items.filter(function (it) { return it.category !== "P"; });
        if (DATA.works.taxonomy && Array.isArray(DATA.works.taxonomy.categories)) {
          DATA.works.taxonomy.categories = DATA.works.taxonomy.categories.filter(function (c) { return c.key !== "P"; });
        }
        if (DATA.works.featured && Array.isArray(DATA.works.featured.cases)) {
          DATA.works.featured.cases = DATA.works.featured.cases.filter(function (c) { return !(c.works || []).some(function (w) { return /^(posters|brochure|graphic-)/.test(w); }); });
        }
      }
      DATA.assets = IS_PUB ? sanitizeNode(r[1]) : r[1];
      DATA.docs = IS_PUB ? sanitizeNode(r[2]) : r[2];
      DATA.pf = r[3];
      setTab(location.hash.slice(1) || "featured");
    })
    .catch(function (err) { console.error("BOOT_ERR:", err && err.stack || err); document.querySelector("main").innerHTML = '<div class="empty">数据加载失败，请刷新重试。</div>'; });
})();
