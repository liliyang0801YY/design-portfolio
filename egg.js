/* ===== v13 · 互动彩蛋（盖章 + 便签墙 + 投喂小羊 + 建联卡 · Supabase 云端互通） ===== */
(function () {
  "use strict";
  var IS_PUB = document.documentElement.getAttribute("data-mode") === "public" || !!window.__IS_PUBLIC__;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  var SB_URL = "https://hltmgnykfgitrbgyhqdh.supabase.co";
  var SB_KEY = "sb_publishable_2_DAbdmezFMD6euPJFK5CA_B_o2mRzM";
  var CACHE_KEY = "yl-egg-v13";
  try {
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf("yl-egg-") === 0 && k !== CACHE_KEY) localStorage.removeItem(k);
    });
  } catch (e) {}

  function fmtTime(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return (d.getMonth() + 1) + "/" + d.getDate();
  }
  function clampPct(v) { return Math.max(2, Math.min(98, +(+v).toFixed(2))); }
  function sbFetch(path, opts) {
    opts = opts || {};
    var headers = { apikey: SB_KEY, "Content-Type": "application/json" };
    if (opts.headers) { for (var k in opts.headers) headers[k] = opts.headers[k]; }
    return fetch(SB_URL + path, { method: opts.method || "GET", headers: headers, body: opts.body, cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("SB " + r.status);
        if (r.status === 204) return null;
        return r.text().then(function (tx) { return tx ? JSON.parse(tx) : null; });
      });
  }
  function saveCache(d) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch (e) {} }
  function loadCache() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) { return null; } }

  /* 云端适配层：原生 fetch 直连 Supabase REST / RPC */
  var API_ADAPTER = {
    backend: "supabase",
    load: function () {
      return Promise.all([
        sbFetch("/rest/v1/egg_counters?select=key,count"),
        sbFetch("/rest/v1/egg_notes?select=id,content,author,color,x,y,tilt,created_at&order=created_at.asc")
      ]).then(function (res) {
        var stamps = {}, feeds = 0;
        (res[0] || []).forEach(function (row) {
          if (row.key === "feeds") feeds = row.count || 0;
          else stamps[row.key] = row.count || 0;
        });
        var pos = {};
        var notes = (res[1] || []).map(function (row) {
          var x = clampPct(row.x), y = clampPct(row.y);
          pos[row.id] = { x: x, y: y };
          return { id: row.id, text: row.content, who: row.author || "匿名访客", color: row.color || "lime", x: x, y: y, r: +row.tilt || 0, time: fmtTime(row.created_at) };
        });
        var out = { stamps: stamps, feeds: feeds, notes: notes, pos: pos };
        saveCache(out);
        return out;
      });
    },
    incrementCounter: function (key) {
      return sbFetch("/rest/v1/rpc/increment_egg_counter", {
        method: "POST",
        body: JSON.stringify({ counter_key: key })
      });
    },
    addNote: function (n) {
      return sbFetch("/rest/v1/egg_notes?select=id,content,author,color,x,y,tilt,created_at", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          content: n.text,
          author: n.who,
          color: n.color,
          x: clampPct(n.x),
          y: clampPct(n.y),
          tilt: +n.r
        })
      }).then(function (rows) { return Array.isArray(rows) ? rows[0] : rows; });
    },
    moveNote: function (id, x, y) {
      return sbFetch("/rest/v1/rpc/move_egg_note", {
        method: "POST",
        body: JSON.stringify({ note_id: id, new_x: clampPct(x), new_y: clampPct(y) })
      });
    }
  };

  var STAMPS = [
    { id: "interview", label: "🔥 约面预定！", fx: ["🔥", "⭐", "✨"] },
    { id: "ai", label: "🤖 AI 想法很酷", fx: ["🤖", "✨", "💡"] },
    { id: "bc", label: "✨ B/C端经验很稳", fx: ["✨", "⭐", "💫"] },
    { id: "sheep", label: "🐑 冲着小羊头像来的", fx: ["🐑", "💚", "⭐"] }
  ];
  var PRESETS = [
    "作品集很扎实，想约时间聊聊 👋",
    IS_PUB ? "对你的 AI/VR 项目很感兴趣，想深入交流一下！" : "对你的 AI/VR 项目很感兴趣，求发 PDF 简历",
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
  var SHEEP_POSES = {"wave": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-wave\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><rect x=\"81\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 86 178)\"/><rect x=\"109\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 114 178)\"/><path d=\"M58 142 C44 136 36 124 34 110\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 142 C156 136 164 124 166 110\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-18 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(18 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"34\" cy=\"108\" r=\"7\" fill=\"#142119\"/><circle cx=\"166\" cy=\"108\" r=\"7\" fill=\"#142119\"/></svg>", "coffee": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-coffee\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><rect x=\"81\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 86 178)\"/><rect x=\"109\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 114 178)\"/><path d=\"M58 144 C46 156 60 172 78 166\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 144 C154 156 142 172 126 166\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-18 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(18 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><g><rect x=\"82\" y=\"146\" width=\"36\" height=\"30\" rx=\"9\" fill=\"#FDE047\" stroke=\"#142119\" stroke-width=\"3\"/><path d=\"M118 150c10 0 10 14 0 14\" fill=\"none\" stroke=\"#142119\" stroke-width=\"3\"/><ellipse cx=\"99\" cy=\"143\" rx=\"17\" ry=\"4\" fill=\"#8B5A2B\" stroke=\"#142119\" stroke-width=\"2.5\"/><path d=\"M91 138c-4-5 4-7 0-14M105 138c-4-5 4-7 0-14\" fill=\"none\" stroke=\"#6B7280\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></g><circle cx=\"80\" cy=\"166\" r=\"6.5\" fill=\"#142119\"/><circle cx=\"122\" cy=\"166\" r=\"6.5\" fill=\"#142119\"/></svg>", "climb": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-climb\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><g><ellipse cx=\"46\" cy=\"80\" rx=\"13\" ry=\"9\" transform=\"rotate(-20 46 80)\" fill=\"#FDE047\" stroke=\"#142119\" stroke-width=\"2.5\"/><ellipse cx=\"154\" cy=\"76\" rx=\"13\" ry=\"9\" transform=\"rotate(25 154 76)\" fill=\"#93C5FD\" stroke=\"#142119\" stroke-width=\"2.5\"/><ellipse cx=\"40\" cy=\"150\" rx=\"10\" ry=\"8\" fill=\"#F9A8D4\" stroke=\"#142119\" stroke-width=\"2.5\"/><ellipse cx=\"164\" cy=\"160\" rx=\"10\" ry=\"8\" fill=\"#B8F227\" stroke=\"#142119\" stroke-width=\"2.5\"/></g><rect x=\"79\" y=\"176\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(-22 84 176)\"/><rect x=\"113\" y=\"172\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(28 118 172)\"/><path d=\"M58 140 C44 124 40 104 46 88\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 138 C156 120 160 100 154 84\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-30 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(30 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"46\" cy=\"86\" r=\"7\" fill=\"#142119\"/><circle cx=\"154\" cy=\"82\" r=\"7\" fill=\"#142119\"/></svg>", "hike": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-hike\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><rect x=\"128\" y=\"118\" width=\"34\" height=\"46\" rx=\"10\" fill=\"#B8F227\" stroke=\"#142119\" stroke-width=\"3\"/><path d=\"M128 140h34\" stroke=\"#142119\" stroke-width=\"2.5\"/><rect x=\"136\" y=\"112\" width=\"18\" height=\"10\" rx=\"4\" fill=\"#93C5FD\" stroke=\"#142119\" stroke-width=\"2.5\"/><rect x=\"83\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(8 88 178)\"/><rect x=\"109\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(-8 114 178)\"/><path d=\"M58 146 C50 156 50 166 56 172\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 146 C150 154 152 160 150 166\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-18 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(18 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M52 118v92\" stroke=\"#A0714B\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M52 118v-4\" stroke=\"#142119\" stroke-width=\"6\" stroke-linecap=\"round\"/><circle cx=\"54\" cy=\"170\" r=\"6.5\" fill=\"#142119\"/><circle cx=\"150\" cy=\"168\" r=\"6.5\" fill=\"#142119\"/><path d=\"M76 36 C78 18 122 18 124 36 Z\" fill=\"#FDE047\" stroke=\"#142119\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M68 36 C84 31 116 31 132 36 C134 40 128 41 124 40 C110 37 90 37 76 40 C72 41 66 40 68 36Z\" fill=\"#FDE047\" stroke=\"#142119\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/></svg>", "draw": "<svg xmlns=\"http://www.w3.org/2000/svg\" class=\"sheep-svg pose-draw\" viewBox=\"0 0 200 220\" aria-hidden=\"true\"><rect x=\"81\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 86 178)\"/><rect x=\"109\" y=\"178\" width=\"10\" height=\"30\" rx=\"5\" fill=\"#142119\" transform=\"rotate(0 114 178)\"/><path d=\"M58 146 C60 160 72 166 86 160\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M142 146 C140 158 130 164 118 160\" fill=\"none\" stroke=\"#142119\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M100.0 110.0 A13.6 13.6 0 0 1 120.3 113.5 A13.6 13.6 0 0 1 137.2 123.2 A13.6 13.6 0 0 1 147.6 137.6 A13.6 13.6 0 0 1 149.7 154.2 A13.6 13.6 0 0 1 143.3 170.0 A13.6 13.6 0 0 1 129.4 182.4 A13.6 13.6 0 0 1 110.4 189.1 A13.6 13.6 0 0 1 89.6 189.1 A13.6 13.6 0 0 1 70.6 182.4 A13.6 13.6 0 0 1 56.7 170.0 A13.6 13.6 0 0 1 50.3 154.2 A13.6 13.6 0 0 1 52.4 137.6 A13.6 13.6 0 0 1 62.8 123.2 A13.6 13.6 0 0 1 79.7 113.5 A13.6 13.6 0 0 1 100.0 110.0Z\" fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"60.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(-18 60.0 76.0)\" fill=\"#142119\"/><ellipse cx=\"140.0\" cy=\"76.0\" rx=\"20\" ry=\"8.5\" transform=\"rotate(18 140.0 76.0)\" fill=\"#142119\"/><g fill=\"#FFFDF7\" stroke=\"#142119\" stroke-width=\"2.2\"><circle cx=\"89.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"111.0\" cy=\"41.0\" r=\"9\"/><circle cx=\"100.0\" cy=\"35.0\" r=\"10\"/></g><g fill=\"#FFFDF7\"><circle cx=\"89.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"111.0\" cy=\"42.0\" r=\"7.6\"/><circle cx=\"100.0\" cy=\"36.0\" r=\"8.6\"/><rect x=\"88.0\" y=\"40.0\" width=\"24\" height=\"8\"/></g><path d=\"M100.0 42.0 C119.0 42.0 127.0 54.0 127.0 72.0 C127.0 92.0 118.0 108.0 100.0 108.0 C82.0 108.0 73.0 92.0 73.0 72.0 C73.0 54.0 81.0 42.0 100.0 42.0Z\" fill=\"#142119\"/><g class=\"eyes-open\"><circle cx=\"89.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle cx=\"111.0\" cy=\"71.0\" r=\"7.2\" fill=\"#FFFFFF\"/><circle class=\"pupil\" data-cx=\"90.0\" data-cy=\"71.5\" cx=\"90.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/><circle class=\"pupil\" data-cx=\"112.0\" data-cy=\"71.5\" cx=\"112.0\" cy=\"71.5\" r=\"3.6\" fill=\"#142119\"/></g><g class=\"eyes-happy\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"3\" stroke-linecap=\"round\"><path d=\"M83.0 72.0q6 -7 12 0\"/><path d=\"M105.0 72.0q6 -7 12 0\"/></g><ellipse cx=\"81.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><ellipse cx=\"119.0\" cy=\"85.0\" rx=\"4.5\" ry=\"2.8\" fill=\"#F9A8D4\" opacity=\".85\"/><path class=\"mouth\" d=\"M95.0 90.0q5 4.5 10 0\" fill=\"none\" stroke=\"#FAF9F5\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path class=\"mouth-happy\" d=\"M93.0 89.0q7 8 14 0\" fill=\"#F9A8D4\" stroke=\"#FAF9F5\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><g transform=\"rotate(-8 100 168)\"><rect x=\"62\" y=\"156\" width=\"76\" height=\"48\" rx=\"6\" fill=\"#FAF9F5\" stroke=\"#142119\" stroke-width=\"3\"/><rect x=\"70\" y=\"164\" width=\"26\" height=\"16\" rx=\"3\" fill=\"#B8F227\" stroke=\"#142119\" stroke-width=\"2\"/><path d=\"M102 168h28M102 176h20M70 190h60\" stroke=\"#93C5FD\" stroke-width=\"3.5\" stroke-linecap=\"round\"/></g><path d=\"M118 132l16 30\" stroke=\"#142119\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M132 158l4 8\" stroke=\"#FDE047\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"118\" cy=\"134\" r=\"6.5\" fill=\"#142119\"/><circle cx=\"80\" cy=\"166\" r=\"6.5\" fill=\"#142119\"/></svg>"};
  var SHEEP = SHEEP_POSES.wave;

  var data = { stamps: {}, feeds: 0, notes: [], pos: {} };
  var pendingMoves = {};
  var syncStarted = false;
  function syncFromCloud() {
    return API_ADAPTER.load().then(function (cloud) {
      if (!cloud) return;
      data.stamps = cloud.stamps || {};
      data.feeds = cloud.feeds || 0;
      data.notes = cloud.notes || [];
      data.pos = cloud.pos || {};
      if (mounted) { renderStamps(); renderFeeds(); renderNotes(); }
    }).catch(function () {
      var cached = loadCache();
      if (cached && !data.notes.length) {
        data.stamps = cached.stamps || {};
        data.feeds = cached.feeds || 0;
        data.notes = Array.isArray(cached.notes) ? cached.notes : [];
        data.pos = cached.pos || {};
        if (mounted) { renderStamps(); renderFeeds(); renderNotes(); }
      }
    });
  }
  var color = "lime";
  var eggQueue = [], lastEgg = -1;
  var POSE_ORDER = ["coffee", "climb", "hike", "draw"];
  var POSES = {
    wave:   { badge: "🐑 挥手打招呼", text: "点一下「投喂小羊」，看看藏了什么 👀" },
    coffee: { badge: "☕ 摸鱼喝咖啡", text: "摸鱼充电：一杯热咖啡，灵感常常就在这一口里 ☕" },
    climb:  { badge: "🧗‍♀️ 室内攀岩中", text: "隐藏技能：会攀岩的 8 年 UI 老司机 🧗‍♀️" },
    hike:   { badge: "⛰️ 老山徒步中", text: "周末充电：带娃刷南京老山野路 ⛰️" },
    draw:   { badge: "🎨 专注画图中", text: "出图习惯：从 0-1 产品文档、状态流到高保真一套打通 🧩" }
  };
  var POSE_CHIPS = [["coffee", "☕ 喝咖啡"], ["climb", "🧗‍♀️ 攀岩"], ["hike", "⛰️ 徒步"], ["draw", "🎨 画图"]];
  var pose = "wave", poseQueue = [];
  function setPose(p, hop) {
    pose = p;
    var sh = $(".eg-feed .eg-sheep"); if (!sh) return;
    sh.innerHTML = SHEEP_POSES[p];
    sh.setAttribute("data-pose", p);
    if (hop) { sh.classList.remove("happy"); void sh.offsetWidth; sh.classList.add("happy"); clearTimeout(sh._h); sh._h = setTimeout(function () { sh.classList.remove("happy"); }, 1100); }
    var bd = $("#eg-pose-badge"); bd.textContent = POSES[p].badge; bd.hidden = p === "wave";
    $$(".eg-pose-chip").forEach(function (c) { var on = c.dataset.pose === p; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
    var box = $("#eg-egg");
    $("#eg-egg-t").textContent = POSES[p].text;
    box.classList.remove("swap"); void box.offsetWidth; box.classList.add("swap");
  }
  function nextPose() {
    if (!poseQueue.length) {
      poseQueue = POSE_ORDER.slice();
      for (var i = poseQueue.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = poseQueue[i]; poseQueue[i] = poseQueue[j]; poseQueue[j] = x; }
      if (poseQueue[0] === pose && poseQueue.length > 1) poseQueue.push(poseQueue.shift());
    }
    return poseQueue.shift();
  }

  /* v10 满屏彩带：轻量 Canvas 物理彩带，pointer-events:none，约 3 秒后自然消散 */
  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var old = document.getElementById("eg-confetti"); if (old) old.remove();
    var cv = document.createElement("canvas"); cv.id = "eg-confetti"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var INK = "#142119", COLORS = ["#B8F227", "#93C5FD", "#FDE047", "#F9A8D4", "#142119"];
    var W = innerWidth, H = innerHeight, parts = [];
    /* 矢量粒子：嫩青草 / 续命咖啡杯 / 小羊头 / 小星星（以原点为中心，尺寸约 s） */
    function grass(s) {
      var k = s / 30; ctx.save(); ctx.scale(k, k); ctx.lineJoin = "round"; ctx.lineCap = "round";
      var blades = [[-0.9, "#5FBF3A"], [0, "#7ED957"], [0.9, "#5FBF3A"]];
      blades.forEach(function (b) {
        ctx.save(); ctx.rotate(b[0] * 0.55);
        ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-5, 0, 0, -15); ctx.quadraticCurveTo(5, 0, 0, 14); ctx.closePath();
        ctx.fillStyle = b[1]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
      });
      ctx.restore();
    }
    function coffee(s) {
      var k = s / 30; ctx.save(); ctx.scale(k, k); ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.strokeStyle = "#6B7280"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-4, -9); ctx.bezierCurveTo(-8, -12, 0, -14, -4, -18); ctx.moveTo(4, -9); ctx.bezierCurveTo(0, -12, 8, -14, 4, -18); ctx.stroke();
      ctx.beginPath(); ctx.arc(9, 2, 5, -1.4, 1.4); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(9, -6); ctx.lineTo(7, 11); ctx.quadraticCurveTo(6, 14, 3, 14); ctx.lineTo(-5, 14); ctx.quadraticCurveTo(-8, 14, -9, 11); ctx.closePath();
      ctx.fillStyle = "#FFFDF7"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = "#B8F227"; ctx.fillRect(-8.5, 0, 15.5, 5);
      ctx.beginPath(); ctx.ellipse(-1, -6, 10, 3, 0, 0, 6.283); ctx.fillStyle = "#7A4A24"; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    function sheepHead(s) {
      var k = s / 32; ctx.save(); ctx.scale(k, k);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(-14, 0, 8, 3.4, -0.3, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, 0, 8, 3.4, 0.3, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#FFFDF7"; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      [[-4.5, -12, 4], [4.5, -12, 4], [0, -15, 4.5]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.283); ctx.fill(); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.bezierCurveTo(8, -12, 11, -7, 11, 0); ctx.bezierCurveTo(11, 8, 7, 14, 0, 14); ctx.bezierCurveTo(-7, 14, -11, 8, -11, 0); ctx.bezierCurveTo(-11, -7, -8, -12, 0, -12); ctx.closePath();
      ctx.fillStyle = INK; ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(-4.3, -2, 3, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(4.3, -2, 3, 0, 6.283); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-4, -1.7, 1.5, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(4.6, -1.7, 1.5, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#F9A8D4"; ctx.beginPath(); ctx.ellipse(-7.5, 3.5, 2, 1.2, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(7.5, 3.5, 2, 1.2, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "#FAF9F5"; ctx.lineWidth = 1.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-2, 5.5); ctx.quadraticCurveTo(0, 7.5, 2, 5.5); ctx.stroke();
      ctx.restore();
    }
    function woolCloud(s) {
      var k = s / 32; ctx.save(); ctx.scale(k, k);
      ctx.beginPath(); ctx.arc(-8, 2, 7, 0, 6.283); ctx.arc(8, 2, 7, 0, 6.283); ctx.arc(-3, -4, 7.5, 0, 6.283); ctx.arc(5, -4, 7, 0, 6.283); ctx.arc(0, 5, 7, 0, 6.283);
      ctx.fillStyle = "#FFFDF7"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    function star(s, c) {
      var k = s / 26; ctx.save(); ctx.scale(k, k); ctx.beginPath();
      for (var i = 0; i < 8; i++) { var r = i % 2 ? 4 : 12, a = -Math.PI / 2 + i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
    }
    var KINDS = ["grass", "coffee", "sheep", "wool", "star", "ribbon", "ribbon", "ribbon"];
    var cols = Math.max(8, Math.round(W / 90));
    for (var i = 0; i < cols * 3; i++) {
      var kind = KINDS[i % KINDS.length];
      parts.push({ kind: kind, x: ((i % cols) + 0.2 + Math.random() * 0.6) * (W / cols), y: -30 - Math.floor(i / cols) * (H * 0.32) - Math.random() * 80,
        vy: 2.2 + Math.random() * 1.8, vx: (Math.random() - 0.5) * 0.8, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.09,
        sway: Math.random() * 6.28, s: kind === "ribbon" ? 12 + Math.random() * 6 : 30 + Math.random() * 12, c: COLORS[i % COLORS.length], w: 8 + Math.random() * 5, h: 14 + Math.random() * 6 });
    }
    /* 两侧向上喷出的主题色丝带，保留礼花感 */
    for (var j = 0; j < 70; j++) {
      var left = j % 2 === 0, ang = left ? -Math.PI * 0.36 : -Math.PI * 0.64, sp = 10 + Math.random() * 9;
      ang += (Math.random() - 0.5) * 1.0;
      parts.push({ kind: "ribbon", x: left ? W * 0.06 : W * 0.94, y: H * 0.92, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, sway: Math.random() * 6.28, c: COLORS[j % COLORS.length], w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, burst: true });
    }
    var start = performance.now(), DUR = 3200;
    function frame(now) {
      var t = now - start;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalAlpha = t > DUR - 700 ? Math.max(0, (DUR - t) / 700) : 1;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.burst) { p.vy += 0.24; p.vx *= 0.985; p.vy *= 0.99; } else { p.vy = Math.min(p.vy + 0.02, 4.2); }
        p.sway += 0.07; p.x += p.vx + Math.sin(p.sway) * (p.burst ? 0.8 : 0.6); p.y += p.vy; p.rot += p.vr;
        if (!p.burst && p.y > H + 40) { p.y = -40; p.x = Math.random() * W; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.kind === "ribbon") { var sq = Math.abs(Math.cos(p.sway)); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2 * (0.3 + 0.7 * sq), p.w, p.h * (0.3 + 0.7 * sq)); }
        else if (p.kind === "grass") grass(p.s);
        else if (p.kind === "coffee") coffee(p.s);
        else if (p.kind === "sheep") sheepHead(p.s);
        else if (p.kind === "wool") woolCloud(p.s);
        else star(p.s, p.c === "#142119" ? "#FDE047" : p.c);
        ctx.restore();
      }
      if (t < DUR) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  }
  function congrats() {
    var el = document.getElementById("eg-congrats");
    if (!el) {
      el = document.createElement("div"); el.id = "eg-congrats"; el.className = "eg-congrats";
      el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      el.innerHTML = '<button type="button" class="eg-cg-x" aria-label="关闭">✕</button>' +
        '<div class="eg-cg-ic" aria-hidden="true">🎉</div>' +
        (IS_PUB ? '<h3>🎉 恭喜通关！谢谢你耐心看完小羊的作品集</h3>' : '<h3>🎉 恭喜通关！谢谢你耐心看完杨丽的作品集</h3>') +
        '<p>你的便签已稳稳贴上白板！奉上一波满屏青草与续命咖啡，祝今天能量满格，期待和你聊聊～</p>';
      document.body.appendChild(el);
      el.querySelector(".eg-cg-x").addEventListener("click", function () { hideCongrats(); });
    }
    clearTimeout(el._t); clearTimeout(el._t2);
    el.hidden = false; el.classList.remove("show", "hide"); void el.offsetWidth; el.classList.add("show");
    el._t = setTimeout(hideCongrats, 4500);
  }
  function hideCongrats() {
    var el = document.getElementById("eg-congrats"); if (!el || el.hidden) return;
    clearTimeout(el._t); el.classList.add("hide");
    el._t2 = setTimeout(function () { el.hidden = true; el.classList.remove("show", "hide"); }, 450);
  }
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
    var all = data.notes.slice(); /* v10：不再放预置示例便签 */
    wall.innerHTML = '<p class="eg-wall-empty" id="eg-wall-empty">白板还是空的，来贴下第一张便签吧 ✏️</p>' + all.map(function (n) { return noteHTML(n, n.id === newId); }).join("");
    $("#eg-note-count").textContent = all.length + " 张便签";
    var empty = $("#eg-wall-empty"); if (empty) empty.hidden = all.length > 0;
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
      '<header class="eg-head"><div><p class="eg-kicker"><i></i>' + (IS_PUB ? 'For Visitors &amp; Friends' : 'For HR &amp; Hiring Team') + ' · 互动白板</p><h1>互动彩蛋</h1><p class="eg-sub">看完作品，盖个章、贴张便签，或者投喂一下小羊。盖章、便签和投喂记录云端同步，所有访客都能看到。</p></div>' +
      '<div class="eg-legend" aria-hidden="true"><span class="eg-cursor c1"><svg viewBox="0 0 24 24"><path d="M4 3l16 7-7 2.5L10.5 20z"/></svg><b>' + (IS_PUB ? '访客' : 'HR') + '</b></span><span class="eg-cursor c2"><svg viewBox="0 0 24 24"><path d="M4 3l16 7-7 2.5L10.5 20z"/></svg><b>' + (IS_PUB ? '小羊' : '杨丽') + '</b></span></div></header>' +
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
            '<div class="eg-wall" id="eg-wall" aria-label="便签墙"><p class="eg-wall-empty" id="eg-wall-empty">白板还是空的，来贴下第一张便签吧 ✏️</p></div></div>' +
        '</section>' +
        '<aside class="eg-right">' +
          '<div class="eg-card eg-feed"><div class="eg-card-h"><span class="eg-no">04</span><div><h2>投喂小羊彩蛋</h2><p>每投喂一次，解锁一条隐藏文案</p></div></div>' +
            '<div class="eg-feed-stage"><span class="eg-feed-fx" aria-hidden="true"></span><button type="button" class="eg-sheep" data-sheep data-pose="wave" aria-label="戳一下小羊">' + SHEEP + '</button><span class="eg-pose-badge" id="eg-pose-badge" hidden></span></div>' +
            '<div class="eg-pose-chips" role="group" aria-label="切换小羊造型">' + POSE_CHIPS.map(function (c) { return '<button type="button" class="eg-pose-chip" data-pose="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join("") + '</div>' +
            '<button type="button" class="eg-btn eg-feed-btn" id="eg-feed">🌿 投喂小羊（已收到 <b id="eg-feed-n">0</b> 份认可）</button>' +
            '<div class="eg-egg" id="eg-egg"><span>隐藏彩蛋</span><p id="eg-egg-t">点一下「投喂小羊」，看看藏了什么 👀</p></div></div>' +
          '<div class="eg-card eg-contact"><div class="eg-status"><i></i>目前可随时沟通 · 南京</div>' +
            '<h2>期待和你聊聊</h2><p class="eg-contact-sub">AI 产品 · B/C 端 UI · 0-1 产品与设计</p>' +
            (IS_PUB ? '' : '<a class="eg-btn eg-dl" href="assets/resume/yangli-resume.pdf" download="杨丽-简历.pdf" target="_blank" rel="noopener">📄 下载 PDF 完整简历</a>') +
            '<button type="button" class="eg-btn eg-ghost" id="eg-goto-note">📝 去左侧贴张便签</button>' +
            '<p class="eg-contact-note">' + (IS_PUB ? '如需完整简历或交流合作，欢迎通过平台私信或在左侧留便签' : '如需微信/邮箱，欢迎通过招聘平台私信或在左侧留便签') + '</p>' +
            '</div>' +
        '</aside>' +
      '</div>';
    renderStamps(); renderFeeds(); renderNotes();
    bindWall();
    if (!syncStarted) { syncStarted = true; syncFromCloud(); }
  }

  function post() {
    var ta = $("#eg-text"), who = $("#eg-who"), hint = $("#eg-hint");
    var text = ta.value.trim();
    if (!text) { hint.hidden = false; hint.textContent = "先写点什么，或者点上面的快捷回复～"; ta.focus(); return; }
    hint.hidden = true;
    var d = new Date();
    var tmpId = "tmp-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
    var n = {
      id: tmpId,
      text: text.slice(0, 120),
      who: who.value.trim().slice(0, 24) || "匿名访客",
      color: color,
      r: +(Math.random() * 6 - 3).toFixed(2),
      time: (d.getMonth() + 1) + "/" + d.getDate()
    };
    var k = data.notes.length;
    n.x = clampPct(20 + ((k * 17) % 52));
    n.y = clampPct(16 + ((k * 19) % 48));
    data.notes.push(n);
    data.pos[n.id] = { x: n.x, y: n.y };
    saveCache(data);
    renderNotes(n.id);
    ta.value = ""; who.value = "";
    confetti();
    congrats();
    API_ADAPTER.addNote(n).then(function (row) {
      if (!row || !row.id) return;
      var realId = row.id;
      n.id = realId;
      var moved = pendingMoves[tmpId];
      delete pendingMoves[tmpId];
      data.pos[realId] = moved || data.pos[tmpId] || { x: n.x, y: n.y };
      delete data.pos[tmpId];
      var el = $('#eg-wall [data-note="' + tmpId + '"]');
      if (el) el.setAttribute("data-note", realId);
      saveCache(data);
      if (moved) API_ADAPTER.moveNote(realId, moved.x, moved.y).catch(function () {});
    }).catch(function () {});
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
      var px = clampPct(x / wr.width * 100);
      var py = clampPct(y / wr.height * 100);
      note.style.left = px.toFixed(2) + "%";
      note.style.top = py.toFixed(2) + "%";
      note.classList.add("dragging");
      drag.moved = true;
    });
    function end() {
      if (!drag) return;
      var note = drag.note;
      note.classList.remove("dragging");
      if (drag.moved) {
        var nid = note.dataset.note;
        var nx = clampPct(parseFloat(note.style.left));
        var ny = clampPct(parseFloat(note.style.top));
        data.pos[nid] = { x: nx, y: ny };
        saveCache(data);
        if (nid && nid.indexOf("tmp-") === 0) {
          pendingMoves[nid] = { x: nx, y: ny };
        } else if (nid) {
          API_ADAPTER.moveNote(nid, nx, ny).catch(function () {});
        }
      }
      drag = null;
    }
    wall.addEventListener("pointerup", end);
    wall.addEventListener("pointercancel", end);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-stamp],[data-preset],[data-color],[data-pose].eg-pose-chip,#eg-post,#eg-feed,#eg-goto-note");
    if (!t) return;
    if (t.dataset.stamp) {
      var id = t.dataset.stamp;
      data.stamps[id] = (data.stamps[id] || 0) + 1;
      saveCache(data);
      renderStamps();
      API_ADAPTER.incrementCounter(id).then(function (cnt) {
        if (typeof cnt === "number" && cnt >= data.stamps[id]) {
          data.stamps[id] = cnt; saveCache(data); renderStamps();
        }
      }).catch(function () {});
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
    if (t.classList.contains("eg-pose-chip")) { setPose(t.dataset.pose, true); return; }
    if (t.id === "eg-feed") {
      data.feeds += 1;
      saveCache(data);
      renderFeeds();
      API_ADAPTER.incrementCounter("feeds").then(function (cnt) {
        if (typeof cnt === "number" && cnt >= data.feeds) {
          data.feeds = cnt; saveCache(data); renderFeeds();
        }
      }).catch(function () {});
      burst($(".eg-feed-fx"), ["🌿", "⭐", "✨", "💚"]);
      setPose(nextPose(), true);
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
