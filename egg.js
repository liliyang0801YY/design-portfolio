/* ===== v9 · 互动彩蛋（盖章 + 便签墙 + 投喂小羊 + 建联卡） =====
   数据目前只保存在访客自己的浏览器 localStorage 中。 */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* [后端接入点] API_ADAPTER
     接入真实后端时，只需替换下面 4 个方法（返回 Promise 亦可），其余界面逻辑不用改：
       API_ADAPTER.load()            读取盖章数 / 投喂数 / 便签列表与位置
       API_ADAPTER.saveStamps(obj)   保存盖章计数
       API_ADAPTER.saveFeeds(n)      保存投喂计数
       API_ADAPTER.saveNotes(list)   保存便签（内容、颜色、位置、倾斜角）
     当前实现：localStorage。 */
  var KEY = "yl-egg-v1";
  var API_ADAPTER = {
    backend: "localStorage",
    load: function () { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } },
    save: function (data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} },
    saveStamps: function (stamps) { var d = API_ADAPTER.load() || {}; d.stamps = stamps; API_ADAPTER.save(d); },
    saveFeeds: function (n) { var d = API_ADAPTER.load() || {}; d.feeds = n; API_ADAPTER.save(d); },
    saveNotes: function (notes) { var d = API_ADAPTER.load() || {}; d.notes = notes; API_ADAPTER.save(d); }
  };

  var STAMPS = [
    { id: "interview", label: "🔥 约面预定！", fx: ["🔥", "⭐", "✨"] },
    { id: "ai", label: "🤖 AI 想法很酷", fx: ["🤖", "✨", "💡"] },
    { id: "bc", label: "✨ B/C端经验很稳", fx: ["✨", "⭐", "💫"] },
    { id: "sheep", label: "🐑 冲着小羊头像来的", fx: ["🐑", "💚", "⭐"] }
  ];
  var PRESETS = [
    "作品集很扎实，想约时间聊聊 👋",
    "对你的 AI/VR 项目很感兴趣，求发 PDF 简历",
    "审美和交互细节很赞，已加入重点关注！"
  ];
  var COLORS = [["lime", "#B8F227", "荧光绿"], ["sky", "#93C5FD", "晴空蓝"], ["yellow", "#FDE047", "奶油黄"]];
  var SAMPLES = [
    { id: "s1", who: "示例 · HR", text: "作品集结构清楚，从需求到高保真的过程讲得很明白，想约时间聊聊 👋", color: "lime", x: 3, y: 6, r: -2.2 },
    { id: "s2", who: "示例 · 设计负责人", text: "B 端页面克制、层级清楚，状态和细节都有交代。", color: "sky", x: 37, y: 3, r: 1.6 },
    { id: "s3", who: "示例 · 产品负责人", text: "0-1 的需求边界、状态流和决策记录很完整，产品思维在线 🧩", color: "yellow", x: 68, y: 8, r: -1.2 },
    { id: "s4", who: "示例 · 招聘伙伴", text: "虚拟仿真和移动端项目都能看到完整页面，审美在线 ✨", color: "peach", x: 20, y: 52, r: 2.4 }
  ];
  var EGGS = [
    "隐藏技能：会攀岩的 8 年 UI 老司机 🧗‍♀️",
    "设计信条：复杂逻辑做减法，有趣灵魂做加法 ✨",
    "周末充电：带娃刷南京老山野路，也爱室内攀岩 ⛰️",
    "幕后监工：家里有只叫「鸡腿」的猫 🐱",
    "出图习惯：从 0-1 产品文档、状态流到高保真一套打通 🧩",
    "效率搭子：用 AI 辅助梳理需求、画原型，关键判断自己把关 🤖"
  ];
  var SHEEP = '<svg xmlns="http://www.w3.org/2000/svg" class="sheep-svg" viewBox="0 0 120 112" aria-hidden="true"><rect x="45" y="92" width="8" height="15" rx="4" fill="#142119"/><rect x="67" y="92" width="8" height="15" rx="4" fill="#142119"/><ellipse cx="24" cy="62" rx="13" ry="6" transform="rotate(-24 24 62)" fill="#142119"/><ellipse cx="96" cy="62" rx="13" ry="6" transform="rotate(24 96 62)" fill="#142119"/><path class="vl-wool" d="M 60 28 C 68.84 20.78 74.72 22.69 77.63 33.73 C 89.03 33.09 92.67 38.09 88.53 48.73 C 98.13 54.91 98.13 61.09 88.53 67.27 C 92.67 77.91 89.03 82.91 77.63 82.27 C 74.72 93.31 68.84 95.22 60 88 C 51.16 95.22 45.28 93.31 42.37 82.27 C 30.97 82.91 27.33 77.91 31.47 67.27 C 21.87 61.09 21.87 54.91 31.47 48.73 C 27.33 38.09 30.97 33.09 42.37 33.73 C 45.28 22.69 51.16 20.78 60 28 Z" fill="#FFFFFF" stroke="#142119" stroke-width="3.2" stroke-linejoin="round"/><path d="M60 42c8.5 0 14 6 14 15.5v7c0 9.5-6 15.5-14 15.5s-14-6-14-15.5v-7C46 48 51.5 42 60 42z" fill="#142119"/><g class="eyes-open"><circle cx="53.5" cy="58" r="5.6" fill="#FFFFFF"/><circle cx="66.5" cy="58" r="5.6" fill="#FFFFFF"/><circle class="pupil" data-cx="53.5" data-cy="58" cx="53.5" cy="58" r="2.8" fill="#142119"/><circle class="pupil" data-cx="66.5" data-cy="58" cx="66.5" cy="58" r="2.8" fill="#142119"/></g><g class="eyes-happy" fill="none" stroke="#FAF9F5" stroke-width="2.4" stroke-linecap="round"><path d="M49 59.5q4.5-5 9 0"/><path d="M62 59.5q4.5-5 9 0"/></g><circle cx="49.5" cy="68" r="2.2" fill="#FF5E3A"/><circle cx="70.5" cy="68" r="2.2" fill="#FF5E3A"/><path class="mouth" d="M56.5 70.5q3.5 2.6 7 0" fill="none" stroke="#FAF9F5" stroke-width="2" stroke-linecap="round"/><path class="mouth-happy" d="M54.5 69.5q5.5 6 11 0" fill="#FF5E3A" stroke="#FAF9F5" stroke-width="1.8" stroke-linejoin="round"/><path class="vl-hline" d="M51.16 20.78 L60 28 L68.84 20.78" fill="none" stroke-width="1.8" stroke-linecap="round"/><circle class="vl-hdot" cx="68.84" cy="20.78" r="3" fill="#FFFFFF" stroke-width="1.8"/><circle class="vl-hdot" cx="51.16" cy="20.78" r="3" fill="#FFFFFF" stroke-width="1.8"/><rect class="vl-node vl-node-on" x="56.4" y="24.4" width="7.2" height="7.2" stroke-width="2"/><rect class="vl-node" x="74.53" y="30.63" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="85.43" y="45.63" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="85.43" y="64.17" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="74.53" y="79.17" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="56.9" y="84.9" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="39.27" y="79.17" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="28.37" y="64.17" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="28.37" y="45.63" width="6.2" height="6.2" stroke-width="2"/><rect class="vl-node" x="39.27" y="30.63" width="6.2" height="6.2" stroke-width="2"/></svg>';

  var data = API_ADAPTER.load() || {};
  data.stamps = data.stamps || {};
  data.feeds = data.feeds || 0;
  data.notes = Array.isArray(data.notes) ? data.notes : [];
  data.pos = data.pos || {};
  var color = "lime";
  var eggQueue = [], lastEgg = -1;
  var zTop = 10;
  var mounted = false;

  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function burst(host, list) {
    if (!host) return;
    for (var i = 0; i < 7; i++) {
      var p = document.createElement("span");
      p.className = "eg-particle";
      p.textContent = list[i % list.length];
      var ang = -Math.PI * (0.15 + 0.7 * Math.random());
      var dist = 46 + Math.random() * 40;
      p.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(1) + "px");
      p.style.setProperty("--dy", (Math.sin(ang) * dist - 10).toFixed(1) + "px");
      p.style.setProperty("--rot", ((Math.random() - 0.5) * 60).toFixed(0) + "deg");
      p.style.left = (30 + Math.random() * 40) + "%";
      host.appendChild(p);
      (function (el) { setTimeout(function () { el.remove(); }, 1000); })(p);
    }
  }

  function noteHTML(n, isNew) {
    var pos = data.pos[n.id] || { x: n.x, y: n.y };
    return '<article class="eg-note eg-c-' + esc(n.color) + (isNew ? " is-new" : "") + (n.sample ? " is-sample" : "") + '" data-note="' + esc(n.id) + '" style="left:' + (+pos.x).toFixed(2) + '%;top:' + (+pos.y).toFixed(2) + '%;--r:' + (+n.r).toFixed(2) + 'deg" tabindex="0">' +
      '<span class="eg-tape" aria-hidden="true"></span><p>' + esc(n.text) + '</p><footer><span>' + esc(n.who || "匿名访客") + '</span>' + (n.sample ? '<em>示例</em>' : '<em>' + esc(n.time || "") + '</em>') + '</footer></article>';
  }

  function renderNotes(newId) {
    var wall = $("#eg-wall"); if (!wall) return;
    var all = SAMPLES.map(function (s) { var c = {}; for (var k in s) c[k] = s[k]; c.sample = true; return c; }).concat(data.notes);
    wall.innerHTML = all.map(function (n) { return noteHTML(n, n.id === newId); }).join("");
    $("#eg-note-count").textContent = all.length + " 张便签";
  }

  function renderStamps() {
    STAMPS.forEach(function (s) { var el = $('[data-stamp-n="' + s.id + '"]'); if (el) el.textContent = data.stamps[s.id] || 0; });
  }
  function renderFeeds() {
    var el = $("#eg-feed-n"); if (el) el.textContent = data.feeds;
  }

  function nextEgg() {
    if (!eggQueue.length) {
      eggQueue = EGGS.map(function (_, i) { return i; });
      for (var i = eggQueue.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = eggQueue[i]; eggQueue[i] = eggQueue[j]; eggQueue[j] = t; }
      if (eggQueue[0] === lastEgg && eggQueue.length > 1) { eggQueue.push(eggQueue.shift()); }
    }
    lastEgg = eggQueue.shift();
    return EGGS[lastEgg];
  }

  function mount() {
    var root = $("#egg-root"); if (!root || mounted) return;
    mounted = true;
    root.innerHTML =
      '<header class="eg-head"><div><p class="eg-kicker"><i></i>For HR &amp; Hiring Team · 互动白板</p><h1>互动彩蛋</h1><p class="eg-sub">看完作品，盖个章、贴张便签，或者投喂一下小羊。互动记录保存在你当前的浏览器里。</p></div>' +
      '<div class="eg-legend" aria-hidden="true"><span class="eg-cursor c1"><svg viewBox="0 0 24 24"><path d="M4 3l16 7-7 2.5L10.5 20z"/></svg><b>HR</b></span><span class="eg-cursor c2"><svg viewBox="0 0 24 24"><path d="M4 3l16 7-7 2.5L10.5 20z"/></svg><b>杨丽</b></span></div></header>' +
      '<div class="eg-grid">' +
        '<section class="eg-left">' +
          '<div class="eg-card eg-stamps"><div class="eg-card-h"><span class="eg-no">01</span><div><h2>一键盖章</h2><p>不用打字，点一下就好</p></div></div>' +
            '<div class="eg-stamp-row">' + STAMPS.map(function (s, i) {
              return '<button type="button" class="eg-stamp st-' + i + '" data-stamp="' + s.id + '"><span class="eg-stamp-fx" aria-hidden="true"></span><span class="eg-stamp-t">' + s.label + '</span><span class="eg-stamp-n">× <b data-stamp-n="' + s.id + '">0</b></span></button>';
            }).join("") + '</div></div>' +
          '<div class="eg-card eg-compose"><div class="eg-card-h"><span class="eg-no">02</span><div><h2>贴一张便签</h2><p>选一句现成的，或者自己写</p></div></div>' +
            '<div class="eg-presets"><span class="eg-presets-l">HR 快捷回复</span>' + PRESETS.map(function (p, i) { return '<button type="button" class="eg-preset" data-preset="' + i + '">' + esc(p) + '</button>'; }).join("") + '</div>' +
            '<div class="eg-form">' +
              '<textarea id="eg-text" maxlength="120" rows="3" placeholder="留下一张便签给我…"></textarea>' +
              '<div class="eg-form-row"><input id="eg-who" maxlength="24" placeholder="你的称呼/公司，如：某厂HR" autocomplete="off">' +
              '<div class="eg-colors" role="radiogroup" aria-label="便签颜色">' + COLORS.map(function (c) { return '<button type="button" class="eg-color' + (c[0] === color ? " on" : "") + '" role="radio" aria-checked="' + (c[0] === color) + '" data-color="' + c[0] + '" style="--c:' + c[1] + '" aria-label="' + c[2] + '" title="' + c[2] + '"></button>'; }).join("") + '</div>' +
              '<button type="button" class="eg-btn eg-btn-primary" id="eg-post">贴上便签</button></div>' +
            '<p class="eg-hint" id="eg-hint" hidden></p>' +
            '</div></div>' +
          '<div class="eg-card eg-wallcard"><div class="eg-card-h"><span class="eg-no">03</span><div><h2>便签留言墙</h2><p>拖动便签可以重新摆放位置</p></div><span class="eg-count" id="eg-note-count"></span></div>' +
            '<div class="eg-wall" id="eg-wall" aria-label="便签墙"></div></div>' +
        '</section>' +
        '<aside class="eg-right">' +
          '<div class="eg-card eg-feed"><div class="eg-card-h"><span class="eg-no">04</span><div><h2>投喂小羊彩蛋</h2><p>每投喂一次，解锁一条隐藏文案</p></div></div>' +
            '<div class="eg-feed-stage"><span class="eg-feed-fx" aria-hidden="true"></span><button type="button" class="eg-sheep" data-sheep aria-label="戳一下小羊">' + SHEEP + '</button></div>' +
            '<button type="button" class="eg-btn eg-feed-btn" id="eg-feed">🌿 投喂小羊（已收到 <b id="eg-feed-n">0</b> 份认可）</button>' +
            '<div class="eg-egg" id="eg-egg"><span>隐藏彩蛋</span><p id="eg-egg-t">点一下「投喂小羊」，看看藏了什么 👀</p></div></div>' +
          '<div class="eg-card eg-contact"><div class="eg-status"><i></i>目前可随时沟通 · 南京</div>' +
            '<h2>期待和你聊聊</h2><p class="eg-contact-sub">AI 产品 · B/C 端 UI · 0-1 产品与设计</p>' +
            '<a class="eg-btn eg-dl" href="assets/resume/yangli-resume.pdf" download="杨丽-简历.pdf" target="_blank" rel="noopener">📄 下载 PDF 完整简历</a>' +
            '<button type="button" class="eg-btn eg-ghost" id="eg-goto-note">📝 去左侧贴张便签</button>' +
            '<p class="eg-contact-note">如需微信/邮箱，欢迎通过招聘平台私信或在左侧留便签</p>' +
            '</div>' +
        '</aside>' +
      '</div>';
    renderStamps(); renderFeeds(); renderNotes();
    bindWall();
  }

  function post() {
    var ta = $("#eg-text"), who = $("#eg-who"), hint = $("#eg-hint");
    var text = ta.value.trim();
    if (!text) { hint.hidden = false; hint.textContent = "先写点什么，或者点上面的快捷回复～"; ta.focus(); return; }
    hint.hidden = true;
    var d = new Date();
    var n = {
      id: "n" + Date.now().toString(36),
      text: text.slice(0, 120),
      who: who.value.trim().slice(0, 24) || "匿名访客",
      color: color,
      r: +(Math.random() * 6 - 3).toFixed(2),
      time: (d.getMonth() + 1) + "/" + d.getDate()
    };
    var k = data.notes.length;
    n.x = 50 + ((k * 9) % 18);
    n.y = 50 + ((k * 8) % 20);
    data.notes.push(n);
    API_ADAPTER.saveNotes(data.notes);
    // 位置单独存，拖拽后更新
    data.pos[n.id] = { x: n.x, y: n.y };
    var dd = API_ADAPTER.load() || {}; dd.pos = data.pos; API_ADAPTER.save(dd);
    renderNotes(n.id);
    ta.value = ""; who.value = "";
    toast("便签已贴上 📌");
  }

  function bindWall() {
    var wall = $("#eg-wall");
    var drag = null;
    wall.addEventListener("pointerdown", function (e) {
      var note = e.target.closest(".eg-note"); if (!note || e.button !== 0) return;
      var wr = wall.getBoundingClientRect(), nr = note.getBoundingClientRect();
      drag = { note: note, dx: e.clientX - nr.left, dy: e.clientY - nr.top, wr: wr, moved: false };
      note.setPointerCapture(e.pointerId);
      note.style.zIndex = ++zTop;
    });
    wall.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var note = drag.note, wr = wall.getBoundingClientRect();
      var x = e.clientX - wr.left - drag.dx, y = e.clientY - wr.top - drag.dy;
      var maxX = wr.width - note.offsetWidth - 6, maxY = wr.height - note.offsetHeight - 6;
      x = Math.max(6, Math.min(maxX, x)); y = Math.max(6, Math.min(maxY, y));
      note.style.left = (x / wr.width * 100).toFixed(2) + "%";
      note.style.top = (y / wr.height * 100).toFixed(2) + "%";
      note.classList.add("dragging");
      drag.moved = true;
    });
    function end() {
      if (!drag) return;
      var note = drag.note;
      note.classList.remove("dragging");
      if (drag.moved) {
        data.pos[note.dataset.note] = { x: parseFloat(note.style.left), y: parseFloat(note.style.top) };
        var dd = API_ADAPTER.load() || {}; dd.pos = data.pos; API_ADAPTER.save(dd);
      }
      drag = null;
    }
    wall.addEventListener("pointerup", end);
    wall.addEventListener("pointercancel", end);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-stamp],[data-preset],[data-color],#eg-post,#eg-feed,#eg-goto-note");
    if (!t) return;
    if (t.dataset.stamp) {
      var id = t.dataset.stamp;
      data.stamps[id] = (data.stamps[id] || 0) + 1;
      API_ADAPTER.saveStamps(data.stamps);
      renderStamps();
      var st = STAMPS.filter(function (s) { return s.id === id; })[0];
      burst(t.querySelector(".eg-stamp-fx"), st.fx);
      t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop");
      return;
    }
    if (t.dataset.preset != null) {
      var ta = $("#eg-text"); ta.value = PRESETS[+t.dataset.preset]; ta.focus();
      $$(".eg-preset").forEach(function (b) { b.classList.toggle("on", b === t); });
      return;
    }
    if (t.dataset.color) {
      color = t.dataset.color;
      $$(".eg-color").forEach(function (b) { var on = b.dataset.color === color; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      return;
    }
    if (t.id === "eg-post") return post();
    if (t.id === "eg-feed") {
      data.feeds += 1;
      API_ADAPTER.saveFeeds(data.feeds);
      renderFeeds();
      var sh = $(".eg-feed .eg-sheep");
      sh.classList.remove("happy"); void sh.offsetWidth; sh.classList.add("happy");
      clearTimeout(sh._h); sh._h = setTimeout(function () { sh.classList.remove("happy"); }, 1100);
      burst($(".eg-feed-fx"), ["🌿", "⭐", "✨", "💚"]);
      var box = $("#eg-egg");
      $("#eg-egg-t").textContent = nextEgg();
      box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap");
      return;
    }
    if (t.id === "eg-goto-note") {
      var left = $(".eg-compose");
      left.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { $("#eg-text").focus({ preventScroll: true }); left.classList.add("focus-flash"); setTimeout(function () { left.classList.remove("focus-flash"); }, 1200); }, 350);
    }
  });

  window.EggModule = { mount: mount };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
