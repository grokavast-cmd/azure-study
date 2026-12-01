/* Azure Study — Week 1 prototype app (no build step) */
(function () {
  "use strict";

  var COURSE = window.COURSE;
  var STORAGE = "azure-study-w1-v1";
  var main = document.getElementById("main");

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inline(s) {
    s = escapeHtml(s);
    s = s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  }

  function md(src) {
    if (!src) return "";
    return String(src)
      .trim()
      .split(/\n\n+/)
      .map(function (block) {
        var lines = block.split("\n");
        var isUl = lines.every(function (l) { return /^\s*[-*]\s+/.test(l); });
        var isOl = lines.every(function (l) { return /^\s*\d+\.\s+/.test(l); });
        if (isUl) {
          return "<ul>" + lines.map(function (l) {
            return "<li>" + inline(l.replace(/^\s*[-*]\s+/, "")) + "</li>";
          }).join("") + "</ul>";
        }
        if (isOl) {
          return "<ol>" + lines.map(function (l) {
            return "<li>" + inline(l.replace(/^\s*\d+\.\s+/, "")) + "</li>";
          }).join("") + "</ol>";
        }
        return "<p>" + lines.map(inline).join("<br>") + "</p>";
      })
      .join("");
  }

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9+.\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function scoreWritten(answer, rubric) {
    if (!rubric) return "correct";
    var n = norm(answer);
    if (!n) return "empty";
    if (n.indexOf("false") !== -1 && n.indexOf("true") !== -1) {
      // Prefer the explicit "false" when both words appear (true/false questions).
    } else if (rubric.failIf && rubric.failIf.some(function (f) { return n.indexOf(f) !== -1; })) {
      return "wrong";
    }
    var hits = 0;
    (rubric.groups || []).forEach(function (group) {
      if (group.some(function (k) { return n.indexOf(k) !== -1; })) hits += 1;
    });
    if (hits >= (rubric.correctAt || (rubric.groups || []).length)) return "correct";
    if (hits >= (rubric.partialAt || 99)) return "partial";
    return "wrong";
  }

  function defaultState() {
    return {
      theme: document.documentElement.getAttribute("data-theme") || "light",
      seen: {},
      practice: {},
      quiz: { answers: {}, results: {}, bonusAnswer: "", bonusResult: null, mode: "choices" },
      challenges: {},
      lab: {},
      missed: []
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      var d = defaultState();
      return {
        theme: s.theme || d.theme,
        seen: s.seen || {},
        practice: s.practice || {},
        quiz: Object.assign(d.quiz, s.quiz || {}),
        challenges: s.challenges || {},
        lab: s.lab || {},
        missed: Array.isArray(s.missed) ? s.missed : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try { localStorage.setItem(STORAGE, JSON.stringify(state)); } catch (e) {}
  }

  function addMissed(id) {
    if (state.missed.indexOf(id) === -1) state.missed.push(id);
    saveState();
  }
  function clearMissed(id) {
    state.missed = state.missed.filter(function (x) { return x !== id; });
    saveState();
  }

  function topicById(id) {
    return COURSE.topics.find(function (t) { return t.id === id; });
  }
  function practiceById(id) {
    return COURSE.practice.find(function (p) { return p.id === id; });
  }
  function challengeById(id) {
    return COURSE.challenges.find(function (c) { return c.id === id; });
  }
  function officeById(id) {
    return COURSE.officeHours.find(function (o) { return o.topicId === id; });
  }

  function parseRoute() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    var qi = raw.indexOf("?");
    var path = qi === -1 ? raw : raw.slice(0, qi);
    var query = qi === -1 ? "" : raw.slice(qi + 1);
    var parts = path.split("/").filter(Boolean);
    return { parts: parts, params: new URLSearchParams(query), path: "/" + parts.join("/") };
  }

  function go(path) {
    if (path.charAt(0) !== "#") path = "#" + path;
    location.hash = path;
  }

  /* ---------- diagrams ---------- */
  function diagramSvg(id) {
    if (id === "shared-responsibility") {
      return '<div class="diagram card"><h2>Who does what</h2><svg viewBox="0 0 640 320" width="640" height="320" role="img" aria-label="Shared responsibility across IaaS, PaaS, and SaaS">' +
        '<style>.t{font:600 13px Source Sans 3, sans-serif;fill:currentColor}.s{font:12px Source Sans 3, sans-serif;fill:currentColor}.h{font:700 14px Source Sans 3, sans-serif;fill:currentColor}</style>' +
        '<text class="h" x="40" y="24">Always you</text>' +
        '<rect x="20" y="36" width="180" height="54" rx="10" fill="var(--az104-soft)" stroke="var(--az104)"/>' +
        '<rect x="230" y="36" width="180" height="54" rx="10" fill="var(--az104-soft)" stroke="var(--az104)"/>' +
        '<rect x="440" y="36" width="180" height="54" rx="10" fill="var(--az104-soft)" stroke="var(--az104)"/>' +
        '<text class="s" x="110" y="58" text-anchor="middle">Data, devices,</text>' +
        '<text class="s" x="110" y="76" text-anchor="middle">accounts — you</text>' +
        '<text class="s" x="320" y="58" text-anchor="middle">Data, devices,</text>' +
        '<text class="s" x="320" y="76" text-anchor="middle">accounts — you</text>' +
        '<text class="s" x="530" y="58" text-anchor="middle">Data, devices,</text>' +
        '<text class="s" x="530" y="76" text-anchor="middle">accounts — you</text>' +
        '<text class="h" x="40" y="118">Shifts by model</text>' +
        '<rect x="20" y="130" width="180" height="70" rx="10" fill="var(--trap-soft)" stroke="var(--trap)"/>' +
        '<text class="s" x="110" y="158" text-anchor="middle">OS, network controls,</text>' +
        '<text class="s" x="110" y="176" text-anchor="middle">apps — you patch the OS</text>' +
        '<rect x="230" y="130" width="180" height="70" rx="10" fill="var(--accent-soft)" stroke="var(--accent)"/>' +
        '<text class="s" x="320" y="158" text-anchor="middle">OS, network, runtime</text>' +
        '<text class="s" x="320" y="176" text-anchor="middle">— Microsoft patches OS</text>' +
        '<rect x="440" y="130" width="180" height="70" rx="10" fill="var(--accent-soft)" stroke="var(--accent)"/>' +
        '<text class="s" x="530" y="158" text-anchor="middle">Microsoft runs</text>' +
        '<text class="s" x="530" y="176" text-anchor="middle">nearly everything</text>' +
        '<text class="h" x="40" y="226">Always Microsoft</text>' +
        '<rect x="20" y="238" width="180" height="54" rx="10" fill="var(--az900-soft)" stroke="var(--az900)"/>' +
        '<rect x="230" y="238" width="180" height="54" rx="10" fill="var(--az900-soft)" stroke="var(--az900)"/>' +
        '<rect x="440" y="238" width="180" height="54" rx="10" fill="var(--az900-soft)" stroke="var(--az900)"/>' +
        '<text class="s" x="110" y="270" text-anchor="middle">Datacenter, network, hosts</text>' +
        '<text class="s" x="320" y="270" text-anchor="middle">Datacenter, network, hosts</text>' +
        '<text class="s" x="530" y="270" text-anchor="middle">Datacenter, network, hosts</text>' +
        '<text class="t" x="110" y="312" text-anchor="middle">IaaS</text>' +
        '<text class="t" x="320" y="312" text-anchor="middle">PaaS</text>' +
        '<text class="t" x="530" y="312" text-anchor="middle">SaaS</text>' +
        '</svg><p class="cap">Your data, devices, and accounts stay yours in every model — including Microsoft 365.</p></div>';
    }
    if (id === "deployment-models") {
      return '<div class="diagram card"><h2>Where the hardware lives</h2><svg viewBox="0 0 640 210" width="640" height="210" role="img" aria-label="Public, private, hybrid, and multi-cloud">' +
        '<style>.t{font:700 14px Source Sans 3, sans-serif;fill:currentColor}.s{font:12px Source Sans 3, sans-serif;fill:currentColor}</style>' +
        '<rect x="12" y="12" width="146" height="150" rx="16" fill="var(--accent-soft)" stroke="var(--line)"/>' +
        '<text class="t" x="85" y="44" text-anchor="middle">Public</text>' +
        '<text class="s" x="85" y="70" text-anchor="middle">Azure owns the</text>' +
        '<text class="s" x="85" y="88" text-anchor="middle">hardware. Many</text>' +
        '<text class="s" x="85" y="106" text-anchor="middle">customers share it.</text>' +
        '<text class="s" x="85" y="128" text-anchor="middle">No upfront cost.</text>' +
        '<text class="s" x="85" y="146" text-anchor="middle">Data stays isolated.</text>' +
        '<rect x="168" y="12" width="146" height="150" rx="16" fill="var(--az104-soft)" stroke="var(--line)"/>' +
        '<text class="t" x="241" y="44" text-anchor="middle">Private</text>' +
        '<text class="s" x="241" y="70" text-anchor="middle">One organization,</text>' +
        '<text class="s" x="241" y="88" text-anchor="middle">usually its own</text>' +
        '<text class="s" x="241" y="106" text-anchor="middle">datacenter. Most</text>' +
        '<text class="s" x="241" y="128" text-anchor="middle">control, you pay</text>' +
        '<text class="s" x="241" y="146" text-anchor="middle">CapEx + upkeep.</text>' +
        '<rect x="324" y="12" width="146" height="150" rx="16" fill="var(--trap-soft)" stroke="var(--line)"/>' +
        '<text class="t" x="397" y="44" text-anchor="middle">Hybrid</text>' +
        '<text class="s" x="397" y="70" text-anchor="middle">Public + private</text>' +
        '<text class="s" x="397" y="88" text-anchor="middle">connected. Workloads</text>' +
        '<text class="s" x="397" y="106" text-anchor="middle">can move. Common</text>' +
        '<text class="s" x="397" y="128" text-anchor="middle">when some data</text>' +
        '<text class="s" x="397" y="146" text-anchor="middle">must stay on-site.</text>' +
        '<rect x="480" y="12" width="148" height="150" rx="16" fill="var(--az900-soft)" stroke="var(--line)"/>' +
        '<text class="t" x="554" y="44" text-anchor="middle">Multi-cloud</text>' +
        '<text class="s" x="554" y="70" text-anchor="middle">More than one</text>' +
        '<text class="s" x="554" y="88" text-anchor="middle">public provider,</text>' +
        '<text class="s" x="554" y="106" text-anchor="middle">for example</text>' +
        '<text class="s" x="554" y="128" text-anchor="middle">Azure plus AWS.</text>' +
        '<text class="s" x="554" y="146" text-anchor="middle">Not the same as hybrid.</text>' +
        '</svg><p class="cap">Hybrid is public and private together. Multi-cloud is two public clouds.</p></div>';
    }
    if (id === "service-models") {
      return '<div class="diagram card"><h2>How much of the stack you manage</h2><svg viewBox="0 0 640 250" width="640" height="250" role="img" aria-label="IaaS, PaaS, and SaaS stack">' +
        '<style>.t{font:700 14px Source Sans 3, sans-serif;fill:currentColor}.s{font:12px Source Sans 3, sans-serif;fill:currentColor}.c{font:11px Source Sans 3, sans-serif;fill:currentColor}</style>' +
        '<text class="t" x="110" y="24" text-anchor="middle">IaaS</text>' +
        '<text class="t" x="320" y="24" text-anchor="middle">PaaS</text>' +
        '<text class="t" x="530" y="24" text-anchor="middle">SaaS</text>' +
        '<rect x="20" y="36" width="180" height="36" rx="8" fill="var(--az104-soft)" stroke="var(--az104)"/><text class="s" x="110" y="59" text-anchor="middle">You: OS and above</text>' +
        '<rect x="20" y="80" width="180" height="36" rx="8" fill="var(--az104-soft)" stroke="var(--az104)"/><text class="s" x="110" y="103" text-anchor="middle">You: apps &amp; data</text>' +
        '<rect x="20" y="124" width="180" height="44" rx="8" fill="var(--az900-soft)" stroke="var(--az900)"/><text class="s" x="110" y="142" text-anchor="middle">Microsoft: VMs,</text><text class="s" x="110" y="158" text-anchor="middle">storage, networks</text>' +
        '<text class="c" x="110" y="188" text-anchor="middle">Example: Azure VMs</text>' +
        '<text class="c" x="110" y="206" text-anchor="middle">Lift-and-shift</text>' +
        '<rect x="230" y="36" width="180" height="36" rx="8" fill="var(--az104-soft)" stroke="var(--az104)"/><text class="s" x="320" y="59" text-anchor="middle">You: code &amp; data</text>' +
        '<rect x="230" y="80" width="180" height="88" rx="8" fill="var(--az900-soft)" stroke="var(--az900)"/><text class="s" x="320" y="112" text-anchor="middle">Microsoft: OS,</text><text class="s" x="320" y="130" text-anchor="middle">patching, runtime</text>' +
        '<text class="c" x="320" y="188" text-anchor="middle">App Service,</text>' +
        '<text class="c" x="320" y="206" text-anchor="middle">Azure SQL Database</text>' +
        '<rect x="440" y="36" width="180" height="132" rx="8" fill="var(--az900-soft)" stroke="var(--az900)"/><text class="s" x="530" y="92" text-anchor="middle">Microsoft runs</text><text class="s" x="530" y="110" text-anchor="middle">the finished software</text><text class="s" x="530" y="128" text-anchor="middle">You just use it</text>' +
        '<text class="c" x="530" y="188" text-anchor="middle">Microsoft 365,</text>' +
        '<text class="c" x="530" y="206" text-anchor="middle">Outlook, Dynamics 365</text>' +
        '<text class="c" x="320" y="236" text-anchor="middle">Rule of thumb: if you can remote into the machine, it\'s IaaS.</text>' +
        '</svg></div>';
    }
    if (id === "scale-ha") {
      return '<div class="diagram card"><h2>Scale up vs scale out</h2><svg viewBox="0 0 640 230" width="640" height="230" role="img" aria-label="One large VM versus several VMs behind a load balancer">' +
        '<style>.t{font:700 14px Source Sans 3, sans-serif;fill:currentColor}.s{font:12px Source Sans 3, sans-serif;fill:currentColor}</style>' +
        '<text class="t" x="150" y="22" text-anchor="middle">Scale up (vertical)</text>' +
        '<rect x="80" y="40" width="140" height="90" rx="14" fill="var(--trap-soft)" stroke="var(--trap)"/>' +
        '<text class="s" x="150" y="80" text-anchor="middle">One very big VM</text>' +
        '<text class="s" x="150" y="100" text-anchor="middle">more CPU and RAM</text>' +
        '<text class="s" x="150" y="154" text-anchor="middle">Hardware fails → site down</text>' +
        '<text class="s" x="150" y="174" text-anchor="middle">Single point of failure</text>' +
        '<text class="t" x="460" y="22" text-anchor="middle">Scale out (horizontal)</text>' +
        '<rect x="370" y="36" width="180" height="28" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>' +
        '<text class="s" x="460" y="55" text-anchor="middle">Load balancer</text>' +
        '<rect x="352" y="80" width="50" height="40" rx="8" fill="var(--bad-soft)" stroke="var(--bad)"/><text class="s" x="377" y="104" text-anchor="middle">X</text>' +
        '<rect x="412" y="80" width="50" height="40" rx="8" fill="var(--ok-soft)" stroke="var(--ok)"/>' +
        '<rect x="472" y="80" width="50" height="40" rx="8" fill="var(--ok-soft)" stroke="var(--ok)"/>' +
        '<rect x="532" y="80" width="50" height="40" rx="8" fill="var(--ok-soft)" stroke="var(--ok)"/>' +
        '<text class="s" x="460" y="142" text-anchor="middle">Four VMs — copies, not a chain</text>' +
        '<text class="s" x="460" y="162" text-anchor="middle">One fails, the site stays up</text>' +
        '<text class="s" x="320" y="200" text-anchor="middle">SLA: 99.9% ≈ 43 minutes downtime a month · 99.99% ≈ 4 minutes · credits, not cash</text>' +
        '<text class="s" x="320" y="220" text-anchor="middle">Chained services multiply SLAs (99.9% × 99.9% ≈ 99.8%). Copies behind a load balancer do not.</text>' +
        '</svg></div>';
    }
    return "";
  }

  /* more in next parts */
  window.__AZ = { escapeHtml: escapeHtml, inline: inline, md: md, norm: norm, scoreWritten: scoreWritten, loadState: loadState, saveState: saveState, addMissed: addMissed, clearMissed: clearMissed, topicById: topicById, practiceById: practiceById, challengeById: challengeById, officeById: officeById, parseRoute: parseRoute, go: go, diagramSvg: diagramSvg, getState: function(){return state;}, setState: function(s){state=s;}, STORAGE: STORAGE };
})();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;
  var main = document.getElementById("main");

  function state() { return az.getState(); }
  function md(s) { return az.md(s); }
  function go(p) { az.go(p); }

  function icon(name) {
    var paths = {
      learn: '<path d="M4 19V5m0 14h16M8 7h8M8 11h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      practice: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12l2.5 2.5L16 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      challenges: '<path d="M8 4h8l2 5-6 9-6-9 2-5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
      lab: '<path d="M9 3h6v2l4 12a4 4 0 01-4 4H9a4 4 0 01-4-4L9 5V3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 13h8" stroke="currentColor" stroke-width="2"/>',
      office: '<path d="M5 19V8l7-4 7 4v11H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 19v-6h4v6" fill="none" stroke="currentColor" stroke-width="2"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || "") + "</svg>";
  }

  function setActiveNav(mode) {
    document.querySelectorAll("[data-nav]").forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-nav") === mode);
    });
    document.body.classList.remove("nav-open");
    var scrim = document.getElementById("scrim");
    if (scrim) scrim.hidden = true;
    var btn = document.getElementById("menu-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function crumbs(items) {
    var el = document.getElementById("crumbs");
    if (!el) return;
    el.innerHTML = items.map(function (c, i) {
      if (c.href && i < items.length - 1) return '<a href="' + c.href + '">' + az.escapeHtml(c.label) + "</a>";
      return "<span>" + az.escapeHtml(c.label) + "</span>";
    }).join(" <span aria-hidden=\"true\">/</span> ");
  }

  function progress() {
    var s = state();
    var seen = COURSE.topics.filter(function (t) { return s.seen[t.id]; }).length;
    var pracDone = COURSE.practice.filter(function (p) { return s.practice[p.id] && s.practice[p.id].result; }).length;
    var chalDone = COURSE.challenges.filter(function (c) { return s.challenges[c.id] && s.challenges[c.id].result; }).length;
    var labDone = COURSE.lab.steps.filter(function (st) { return s.lab[st.id]; }).length;
    var quizAnswered = COURSE.quiz.questions.filter(function (q) { return s.quiz.results[q.id]; }).length;
    return {
      seen: seen, topics: COURSE.topics.length,
      pracDone: pracDone, prac: COURSE.practice.length,
      chalDone: chalDone, chal: COURSE.challenges.length,
      labDone: labDone, lab: COURSE.lab.steps.length,
      quizAnswered: quizAnswered, quiz: COURSE.quiz.questions.length,
      missed: s.missed.length
    };
  }

  function topicPills(active) {
    return '<nav class="topic-pills" aria-label="Week 1 topics">' + COURSE.topics.map(function (t) {
      return '<a href="#/learn/' + t.id + '"' + (t.id === active ? ' class="is-on"' : "") + ">0" + t.number + " " + az.escapeHtml(t.title.replace(/\(.*\)/, "").trim()) + "</a>";
    }).join("") + "</nav>";
  }

  function renderHome() {
    setActiveNav("home");
    crumbs([{ label: "Week 1" }, { label: "Cloud concepts" }]);
    var p = progress();
    main.innerHTML =
      '<section class="hero">' +
        '<p class="kicker">AZ-900 + AZ-104 · Week 1 prototype</p>' +
        '<h1>Cloud concepts, without the wiki slog</h1>' +
        '<p class="lede">' + md(COURSE.week.intro).replace(/^<p>/, "").replace(/<\/p>$/, "") + "</p>" +
        '<div class="progress-row">' +
          '<span class="stat"><strong>' + p.seen + "/" + p.topics + "</strong> topics read</span>" +
          '<span class="stat"><strong>' + p.pracDone + "/" + p.prac + "</strong> check questions</span>" +
          '<span class="stat"><strong>' + p.quizAnswered + "/" + p.quiz + "</strong> quiz answered</span>" +
          '<span class="stat"><strong>' + p.chalDone + "/" + p.chal + "</strong> challenges</span>" +
          '<span class="stat"><strong>' + p.labDone + "/" + p.lab + "</strong> lab steps</span>" +
        "</div>" +
      "</section>" +
      '<div class="cards">' +
        '<a class="tile" href="#/learn/' + COURSE.topics[0].id + '"><h3>Learn</h3><p>Six concept cards: definition, analogy, AZ-900 vs AZ-104, and the exam trap.</p><div class="meta">Start with topic 1</div></a>' +
        '<a class="tile" href="#/practice"><h3>Practice</h3><p>Check questions and the Week 1 review quiz. Answers stay hidden until you try.</p><div class="meta">' + (p.missed ? p.missed + " to retry" : "8 checks · 10-question quiz") + "</div></a>" +
        '<a class="tile" href="#/challenges"><h3>Challenges</h3><p>Spot the exam trap, then short “what would you do in the portal?” scenarios.</p><div class="meta">' + p.chal + " challenges</div></a>" +
        '<a class="tile" href="#/lab"><h3>Lab</h3><p>Create the free account, open the portal, look around — and create no resources yet.</p><div class="meta">Checklist saves on this device</div></a>' +
      "</div>" +
      '<section class="upcoming">' +
        "<h2 class=\"page-title\" style=\"font-size:1.4rem\">This course, later</h2>" +
        '<p class="lede">Week 1 is the prototype. Weeks 2 and 3 will use the same Learn / Practice / Challenges / Lab layout, not another chat wiki.</p>' +
        '<div class="cards">' +
          COURSE.upcoming.map(function (w) {
            return '<div class="tile"><h3>Week ' + w.number + ": " + az.escapeHtml(w.title) + '</h3><p>' + az.escapeHtml(w.blurb) + '</p><div class="meta lock">Coming next</div></div>';
          }).join("") +
          '<a class="tile" href="#/office"><h3>Office hours</h3><p>The original instructor and learner chat, kept separate from the lessons.</p><div class="meta">Optional archive</div></a>' +
        "</div>" +
      "</section>";
  }

  function renderLearn(id) {
    var topic = az.topicById(id) || COURSE.topics[0];
    id = topic.id;
    setActiveNav("learn");
    crumbs([{ href: "#/", label: "Week 1" }, { href: "#/learn/" + id, label: "Learn" }, { label: topic.title }]);
    state().seen[id] = true;
    az.saveState();
    var idx = COURSE.topics.findIndex(function (t) { return t.id === id; });
    var prev = COURSE.topics[idx - 1];
    var next = COURSE.topics[idx + 1];
    var practiceLinks = (topic.practiceIds || []).map(function (pid) {
      return '<a class="btn primary" href="#/practice/' + pid + '">Practice the check question</a>';
    }).join("");
    main.innerHTML =
      topicPills(id) +
      '<p class="kicker">Topic ' + topic.number + " of 6</p>" +
      '<h1 class="page-title">' + az.escapeHtml(topic.title) + "</h1>" +
      '<p class="lede">' + az.escapeHtml(topic.short) + "</p>" +
      '<div class="concept">' +
        '<section class="block card definition" id="definition"><div class="label">Definition</div><div class="body prose">' + md(topic.definition) + "</div></section>" +
        '<section class="block card analogy" id="analogy"><div class="label">Analogy</div><div class="body prose">' + md(topic.analogy) + "</div></section>" +
        '<div class="levels">' +
          '<section class="block card az900" id="az-900"><div class="label">AZ-900 level</div><div class="body prose">' + md(topic.az900) + "</div></section>" +
          '<section class="block card az104" id="az-104"><div class="label">AZ-104 level</div><div class="body prose">' + md(topic.az104) + "</div></section>" +
        "</div>" +
        (topic.diagram ? az.diagramSvg(topic.diagram) : "") +
        (topic.deeper ? '<section class="block card deeper" id="deeper"><div class="label">' + az.escapeHtml(topic.deeperTitle || "Going further") + '</div><div class="body prose">' + md(topic.deeper) + "</div></section>" : "") +
        '<section class="block card trap" id="exam-trap"><div class="label">Exam trap</div><div class="body prose"><p><strong>' + az.escapeHtml(topic.examTrap.title) + "</strong></p>" + md(topic.examTrap.text) + "</div></section>" +
      "</div>" +
      '<div class="actions" style="margin-top:18px">' + practiceLinks +
        '<a class="btn" href="#/office/' + id + '">Office hours for this topic</a>' +
      "</div>" +
      '<nav class="pager">' +
        (prev ? '<a href="#/learn/' + prev.id + '"><span>Previous</span><strong>' + az.escapeHtml(prev.title) + "</strong></a>" : "<span></span>") +
        (next ? '<a class="next" href="#/learn/' + next.id + '"><span>Next</span><strong>' + az.escapeHtml(next.title) + "</strong></a>" :
          '<a class="next" href="#/practice"><span>Theory is done</span><strong>Practice Week 1</strong></a>') +
      "</nav>";
    var hash = location.hash;
    var frag = hash.indexOf("exam-trap") !== -1 ? "exam-trap" : (hash.split("#")[2] || "");
    // hash is like #/learn/id#exam-trap — browsers may drop the second hash.
    // We also support ?focus=exam-trap
  }

  function renderPracticeHub() {
    setActiveNav("practice");
    crumbs([{ href: "#/", label: "Week 1" }, { label: "Practice" }]);
    var s = state();
    var p = progress();
    var list = COURSE.practice.map(function (q) {
      var rec = s.practice[q.id];
      var topic = az.topicById(q.topicId);
      var mark = rec && rec.result ? rec.result : "not tried";
      return '<a class="tile" href="#/practice/' + q.id + '"><h3>' + az.escapeHtml(topic ? topic.title : q.title) + "</h3><p>" + az.escapeHtml(q.title) + '</p><div class="meta">' + mark + "</div></a>";
    }).join("");
    main.innerHTML =
      '<p class="kicker">Practice</p>' +
      '<h1 class="page-title">Try it before you see the answer</h1>' +
      '<p class="lede">Each topic has a check question. The Week 1 review quiz is 10 questions plus a bonus. Feedback stays hidden until you answer. Missed items can be tried again.</p>' +
      '<div class="progress-row"><span class="stat"><strong>' + p.pracDone + '/' + p.prac + '</strong> checks</span><span class="stat"><strong>' + p.quizAnswered + '/' + p.quiz + '</strong> quiz</span>' +
      (p.missed ? '<span class="stat"><strong>' + p.missed + "</strong> to retry</span>" : "") + "</div>" +
      '<div class="cards" style="margin-bottom:22px">' +
        '<a class="tile" href="#/practice/quiz"><h3>Week 1 review quiz</h3><p>' + COURSE.quiz.intro + '</p><div class="meta">10 questions + bonus</div></a>' +
        (s.missed.length ? '<a class="tile" href="#/practice/review"><h3>Retry missed items</h3><p>Come back to questions you missed or only partly got.</p><div class="meta">' + s.missed.length + " waiting</div></a>" : "") +
      "</div>" +
      "<h2 class=\"page-title\" style=\"font-size:1.4rem\">Check questions</h2>" +
      '<div class="cards">' + list + "</div>";
  }

  window.__AZ.renderHome = renderHome;
  window.__AZ.renderLearn = renderLearn;
  window.__AZ.renderPracticeHub = renderPracticeHub;
  window.__AZ.setActiveNav = setActiveNav;
  window.__AZ.crumbs = crumbs;
  window.__AZ.progress = progress;
  window.__AZ.icon = icon;
  })();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;
  var main = document.getElementById("main");

  function resultLabel(r) {
    if (r === "correct") return "Looks right";
    if (r === "partial") return "Close — have another look";
    if (r === "wrong") return "Not quite";
    return "Have a go";
  }
  function resultClass(r) {
    if (r === "correct") return "correct";
    if (r === "partial") return "partial";
    return "wrong";
  }

  function feedbackBox(result, feedback, lookingFor) {
    return '<div class="feedback ' + resultClass(result) + '">' +
      '<span class="tag">' + resultLabel(result) + "</span>" +
      '<div class="prose">' + az.md(feedback) + "</div>" +
      (lookingFor ? '<div class="looking prose"><strong>What this was looking for:</strong> ' + az.md(lookingFor) + "</div>" : "") +
      "</div>";
  }

  function renderCheck(id) {
    var q = az.practiceById(id);
    if (!q) { az.renderPracticeHub(); return; }
    var topic = az.topicById(q.topicId);
    az.setActiveNav("practice");
    az.crumbs([{ href: "#/", label: "Week 1" }, { href: "#/practice", label: "Practice" }, { label: topic ? topic.title : q.title }]);
    var rec = az.getState().practice[q.id];
    var idx = COURSE.practice.findIndex(function (x) { return x.id === q.id; });
    var next = COURSE.practice[idx + 1];
    var answered = rec && rec.result;
    var body =
      '<p class="kicker">' + az.escapeHtml(q.title) + (topic ? " · Topic " + topic.number : "") + "</p>" +
      '<h1 class="page-title">' + az.escapeHtml(topic ? topic.title : "Check question") + "</h1>" +
      '<div class="q-card card">' +
        '<div class="prose">' + az.md(q.prompt) + "</div>" +
        '<form id="check-form" data-id="' + q.id + '">' +
          '<label class="sr-only" for="answer">Your answer</label>' +
          '<textarea id="answer" name="answer" required placeholder="Answer in your own words">' + az.escapeHtml(rec && rec.answer || "") + "</textarea>" +
          '<div class="actions" style="margin-top:12px">' +
            (answered ? '<button class="btn" type="submit">Check again</button>' : '<button class="btn primary" type="submit">Check my answer</button>') +
            (topic ? '<a class="btn ghost" href="#/learn/' + topic.id + '">Review the concept</a>' : "") +
          "</div>" +
        "</form>" +
        (answered ? feedbackBox(rec.result, q.feedback, q.lookingFor) : "") +
      "</div>" +
      '<nav class="pager">' +
        '<a href="#/practice"><span>All practice</span><strong>Check questions &amp; quiz</strong></a>' +
        (next ? '<a class="next" href="#/practice/' + next.id + '"><span>Next</span><strong>' + az.escapeHtml((az.topicById(next.topicId) || {}).title || next.title) + "</strong></a>" :
          '<a class="next" href="#/practice/quiz"><span>Next</span><strong>Week 1 review quiz</strong></a>') +
      "</nav>";
    main.innerHTML = body;
    var form = document.getElementById("check-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var answer = document.getElementById("answer").value;
      var result = az.scoreWritten(answer, q.rubric);
      if (result === "empty") return;
      var s = az.getState();
      s.practice[q.id] = { result: result, answer: answer, at: Date.now() };
      if (result === "correct") az.clearMissed(q.id);
      else az.addMissed(q.id);
      az.saveState();
      renderCheck(q.id);
    });
  }

  function quizQuestionResult(q, answerObj) {
    if (!answerObj) return null;
    if (answerObj.mode === "written") return az.scoreWritten(answerObj.text, q.written);
    if (q.multi) {
      var selected = answerObj.ids || [];
      var correctIds = q.choices.filter(function (c) { return c.correct; }).map(function (c) { return c.id; });
      var ok = correctIds.every(function (id) { return selected.indexOf(id) !== -1; }) &&
               selected.every(function (id) { return correctIds.indexOf(id) !== -1; });
      if (ok) return "correct";
      var overlap = selected.filter(function (id) { return correctIds.indexOf(id) !== -1; }).length;
      if (overlap > 0) return "partial";
      return "wrong";
    }
    var ch = q.choices.find(function (c) { return c.id === answerObj.id; });
    if (!ch) return null;
    return ch.correct ? "correct" : "wrong";
  }

  function renderQuiz() {
    var s = az.getState();
    az.setActiveNav("practice");
    az.crumbs([{ href: "#/", label: "Week 1" }, { href: "#/practice", label: "Practice" }, { label: "Review quiz" }]);
    var mode = s.quiz.mode || "choices";
    var questions = COURSE.quiz.questions;
    var html = '<p class="kicker">Week 1</p><h1 class="page-title">Review quiz</h1><p class="lede">' + az.escapeHtml(COURSE.quiz.intro) + "</p>";
    html += '<div class="mode-toggle" role="group" aria-label="How to answer">' +
      '<button type="button" data-mode="choices"' + (mode === "choices" ? ' class="is-on"' : "") + ">Marked choices</button>" +
      '<button type="button" data-mode="written"' + (mode === "written" ? ' class="is-on"' : "") + ">Write short answers</button>" +
      "</div>";

    var correctCount = 0, answeredCount = 0, partialCount = 0;
    questions.forEach(function (q, i) {
      var ans = s.quiz.answers[q.id];
      var res = s.quiz.results[q.id];
      if (res) {
        answeredCount += 1;
        if (res === "correct") correctCount += 1;
        if (res === "partial") partialCount += 1;
      }
      html += '<section class="q-card card" id="' + q.id + '" style="margin-bottom:14px">';
      html += '<p class="kicker">Question ' + (i + 1) + " of 10</p>";
      html += '<div class="prose">' + az.md(q.prompt) + "</div>";
      if (mode === "written") {
        html += '<textarea data-quiz="' + q.id + '" placeholder="Short answer">' + az.escapeHtml(ans && ans.text || "") + "</textarea>";
      } else if (q.multi) {
        var selected = (ans && ans.ids) || [];
        html += '<div class="choices">';
        q.choices.forEach(function (c) {
          var on = selected.indexOf(c.id) !== -1;
          var cls = "choice" + (on ? " is-on" : "");
          if (res) {
            if (c.correct) cls += " is-right";
            else if (on) cls += " is-wrong";
          }
          html += '<button type="button" class="' + cls + '" data-multi="' + q.id + '" data-choice="' + c.id + '"' + (res ? " disabled" : "") + ">" + az.escapeHtml(c.text) + "</button>";
        });
        html += "</div>";
      } else {
        html += '<div class="choices">';
        q.choices.forEach(function (c) {
          var on = ans && ans.id === c.id;
          var cls = "choice" + (on ? " is-on" : "");
          if (res) {
            if (c.correct && on) cls += " is-right";
            else if (on) cls += " is-wrong";
            else if (c.correct) cls += " is-missed";
          }
          html += '<button type="button" class="' + cls + '" data-single="' + q.id + '" data-choice="' + c.id + '"' + (res ? " disabled" : "") + ">" + az.escapeHtml(c.text) + "</button>";
        });
        html += "</div>";
      }
      if (!res) {
        html += '<div class="actions"><button class="btn primary" type="button" data-check="' + q.id + '">Check this one</button></div>';
      } else {
        var fb = res === "correct" ? q.feedbackCorrect : q.feedbackWrong;
        html += feedbackBox(res, fb, "Official answer: " + q.official);
        html += '<div class="actions"><button class="btn" type="button" data-retry="' + q.id + '">Try this one again</button></div>';
      }
      html += "</section>";
    });

    // bonus
    var b = COURSE.quiz.bonus;
    var bans = s.quiz.answers[b.id];
    var bres = s.quiz.results[b.id];
    html += '<section class="q-card card" id="' + b.id + '" style="margin-bottom:14px">';
    html += '<p class="kicker">Bonus</p><div class="prose">' + az.md(b.prompt) + "</div>";
    if (mode === "written") {
      html += '<textarea data-quiz="' + b.id + '" placeholder="Short answer">' + az.escapeHtml(bans && bans.text || "") + "</textarea>";
    } else {
      html += '<div class="choices">';
      b.choices.forEach(function (c) {
        var on = bans && bans.id === c.id;
        var cls = "choice" + (on ? " is-on" : "");
        if (bres) {
          if (c.correct && on) cls += " is-right";
          else if (on) cls += " is-wrong";
          else if (c.correct) cls += " is-missed";
        }
        html += '<button type="button" class="' + cls + '" data-single="' + b.id + '" data-choice="' + c.id + '"' + (bres ? " disabled" : "") + ">" + az.escapeHtml(c.text) + "</button>";
      });
      html += "</div>";
    }
    if (!bres) {
      html += '<div class="actions"><button class="btn primary" type="button" data-check="' + b.id + '">Check the bonus</button></div>';
    } else {
      html += feedbackBox(bres, bres === "correct" ? b.feedbackCorrect : b.feedbackWrong, "Official answer: " + b.official);
      html += '<div class="actions"><button class="btn" type="button" data-retry="' + b.id + '">Try the bonus again</button></div>';
    }
    html += "</section>";

    if (answeredCount) {
      html = '<div class="score-banner card"><h2>Your score so far: ' + correctCount + " / " + answeredCount +
        (partialCount ? " (plus " + partialCount + " close)" : "") +
        "</h2><p>This is your attempt, not the 8.5/10 from the original lesson transcript. The bonus is scored separately.</p></div>" + html;
    }

    main.innerHTML = html;

    main.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        az.getState().quiz.mode = btn.getAttribute("data-mode");
        az.saveState();
        renderQuiz();
      });
    });
    main.querySelectorAll("[data-single]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-single");
        var cid = btn.getAttribute("data-choice");
        az.getState().quiz.answers[qid] = { mode: "choices", id: cid };
        az.saveState();
        renderQuiz();
        document.getElementById(qid).scrollIntoView({ block: "center" });
      });
    });
    main.querySelectorAll("[data-multi]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-multi");
        var cid = btn.getAttribute("data-choice");
        var cur = az.getState().quiz.answers[qid] || { mode: "choices", ids: [] };
        cur.mode = "choices";
        cur.ids = cur.ids ? cur.ids.slice() : [];
        var i = cur.ids.indexOf(cid);
        if (i === -1) cur.ids.push(cid); else cur.ids.splice(i, 1);
        az.getState().quiz.answers[qid] = cur;
        az.saveState();
        renderQuiz();
        document.getElementById(qid).scrollIntoView({ block: "center" });
      });
    });
    main.querySelectorAll("[data-check]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-check");
        var q = COURSE.quiz.questions.find(function (x) { return x.id === qid; }) || (COURSE.quiz.bonus.id === qid ? COURSE.quiz.bonus : null);
        if (!q) return;
        var modeNow = az.getState().quiz.mode || "choices";
        var answerObj = az.getState().quiz.answers[qid] || {};
        if (modeNow === "written") {
          var ta = main.querySelector('textarea[data-quiz="' + qid + '"]');
          answerObj = { mode: "written", text: ta ? ta.value : "" };
          az.getState().quiz.answers[qid] = answerObj;
        }
        var result = q.choices && modeNow !== "written"
          ? quizQuestionResult(q, answerObj)
          : az.scoreWritten(answerObj.text, q.written);
        if (!result || result === "empty") return;
        az.getState().quiz.results[qid] = result;
        if (result === "correct") az.clearMissed("quiz-" + qid);
        else az.addMissed("quiz-" + qid);
        az.saveState();
        renderQuiz();
        document.getElementById(qid).scrollIntoView({ block: "center" });
      });
    });
    main.querySelectorAll("[data-retry]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-retry");
        delete az.getState().quiz.results[qid];
        az.saveState();
        renderQuiz();
        document.getElementById(qid).scrollIntoView({ block: "center" });
      });
    });
  }

  window.__AZ.renderCheck = renderCheck;
  window.__AZ.renderQuiz = renderQuiz;
  window.__AZ.quizQuestionResult = quizQuestionResult;
})();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;
  var main = document.getElementById("main");

  function renderReview() {
    az.setActiveNav("practice");
    az.crumbs([{ href: "#/", label: "Week 1" }, { href: "#/practice", label: "Practice" }, { label: "Retry missed" }]);
    var missed = az.getState().missed.slice();
    if (!missed.length) {
      main.innerHTML = '<h1 class="page-title">Nothing to retry</h1><p class="lede">When you miss a check question or quiz item, it will show up here.</p><p><a class="btn" href="#/practice">Back to practice</a></p>';
      return;
    }
    var items = missed.map(function (id) {
      if (id.indexOf("quiz-") === 0) {
        var qid = id.slice(5);
        var q = COURSE.quiz.questions.find(function (x) { return x.id === qid; }) || (COURSE.quiz.bonus.id === qid ? COURSE.quiz.bonus : null);
        return '<a class="tile" href="#/practice/quiz"><h3>Quiz: ' + az.escapeHtml(qid) + "</h3><p>" + (q ? az.escapeHtml(q.prompt).slice(0, 140) : "") + '</p><div class="meta">Opens the quiz</div></a>';
      }
      if (id.indexOf("challenge-") === 0) {
        var cid = id.slice(10);
        var c = az.challengeById(cid);
        return '<a class="tile" href="#/challenges/' + cid + '"><h3>' + az.escapeHtml(c ? c.hook : cid) + "</h3><p>Challenge to retry</p></a>";
      }
      var p = az.practiceById(id);
      var topic = p ? az.topicById(p.topicId) : null;
      return '<a class="tile" href="#/practice/' + id + '"><h3>' + az.escapeHtml(topic ? topic.title : id) + "</h3><p>Check question to retry</p></a>";
    }).join("");
    main.innerHTML = '<p class="kicker">Practice</p><h1 class="page-title">Retry missed items</h1><p class="lede">These are questions you missed or only partly got. After a correct retry, they drop off this list.</p><div class="cards">' + items + "</div>";
  }

  function renderChallengesHub() {
    az.setActiveNav("challenges");
    az.crumbs([{ href: "#/", label: "Week 1" }, { label: "Challenges" }]);
    var s = az.getState();
    var traps = COURSE.challenges.filter(function (c) { return c.kind === "trap"; });
    var portals = COURSE.challenges.filter(function (c) { return c.kind === "portal"; });
    function tile(c) {
      var done = s.challenges[c.id] && s.challenges[c.id].result;
      return '<a class="tile" href="#/challenges/' + c.id + '"><span class="kind kind-' + c.kind + '">' + az.escapeHtml(c.title) + "</span><h3>" + az.escapeHtml(c.hook) + "</h3>" +
        (done ? '<div class="meta done-flag">' + (done === "correct" ? "Cleared" : "Try again") + "</div>" : '<div class="meta">Not tried yet</div>') + "</a>";
    }
    main.innerHTML =
      '<p class="kicker">Challenges</p>' +
      '<h1 class="page-title">Spot the trap. Then think like you\'re in the portal.</h1>' +
      '<p class="lede">Every card is grounded in Week 1 lesson text — no extra Azure facts invented for the game.</p>' +
      "<h2 class=\"page-title\" style=\"font-size:1.35rem\">Exam traps</h2>" +
      '<div class="challenge-grid">' + traps.map(tile).join("") + "</div>" +
      "<h2 class=\"page-title\" style=\"font-size:1.35rem;margin-top:28px\">What would you do in the portal?</h2>" +
      '<div class="challenge-grid">' + portals.map(tile).join("") + "</div>";
  }

  function renderChallenge(id) {
    var c = az.challengeById(id);
    if (!c) { renderChallengesHub(); return; }
    az.setActiveNav("challenges");
    az.crumbs([{ href: "#/", label: "Week 1" }, { href: "#/challenges", label: "Challenges" }, { label: c.hook }]);
    var rec = az.getState().challenges[c.id];
    var idx = COURSE.challenges.findIndex(function (x) { return x.id === id; });
    var next = COURSE.challenges[idx + 1];
    var html = '<p class="kicker kind-' + c.kind + '">' + az.escapeHtml(c.title) + "</p>";
    html += '<h1 class="page-title">' + az.escapeHtml(c.hook) + "</h1>";
    html += '<div class="q-card card"><div class="prose">' + az.md(c.body) + "</div>";

    if (c.pairs) {
      html += c.pairs.map(function (pair, i) {
        var picked = rec && rec.picks && rec.picks[i];
        var disabled = rec && rec.result ? " disabled" : "";
        var opts = c.options.map(function (o) {
          return '<option value="' + az.escapeHtml(o) + '"' + (picked === o ? " selected" : "") + ">" + az.escapeHtml(o) + "</option>";
        }).join("");
        return '<div class="pair-row"><span>' + az.escapeHtml(pair.item) + '</span><select data-pair="' + i + '"' + disabled + '><option value="">Choose…</option>' + opts + "</select></div>";
      }).join("");
    } else if (c.claims) {
      html += c.claims.map(function (claim, i) {
        var picked = rec && rec.picks && rec.picks[i];
        var disabled = rec && rec.result ? " disabled" : "";
        return '<div style="margin:12px 0"><div class="prose"><p>' + az.escapeHtml(claim.text) + '</p></div>' +
          '<div class="choices">' +
          '<button type="button" class="choice' + (picked === true ? " is-on" : "") + '" data-claim="' + i + '" data-val="true"' + disabled + ">True</button>" +
          '<button type="button" class="choice' + (picked === false ? " is-on" : "") + '" data-claim="' + i + '" data-val="false"' + disabled + ">False</button>" +
          "</div></div>";
      }).join("");
    } else {
      html += '<div class="choices">';
      (c.choices || []).forEach(function (ch) {
        var on = rec && rec.choice === ch.id;
        var cls = "choice" + (on ? " is-on" : "");
        if (rec && rec.result) {
          if (ch.correct && on) cls += " is-right";
          else if (on) cls += " is-wrong";
          else if (ch.correct) cls += " is-missed";
        }
        html += '<button type="button" class="' + cls + '" data-choice="' + ch.id + '"' + (rec && rec.result ? " disabled" : "") + ">" + az.escapeHtml(ch.text) + "</button>";
      });
      html += "</div>";
    }

    if (!rec || !rec.result) {
      html += '<div class="actions"><button class="btn primary" type="button" id="challenge-check">Check</button></div>';
    } else {
      var fbClass = rec.result === "correct" ? "correct" : "wrong";
      var tag = rec.result === "correct" ? "Cleared" : "Not quite";
      html += '<div class="feedback ' + fbClass + '"><span class="tag">' + tag + '</span><div class="prose">' + az.md(c.reveal) + "</div></div>";
      html += '<div class="actions"><button class="btn" type="button" id="challenge-retry">Try again</button>' +
        (az.topicById(c.topicId) ? '<a class="btn ghost" href="#/learn/' + c.topicId + '#exam-trap">Review the concept</a>' : "") + "</div>";
    }
    html += "</div>";
    html += '<nav class="pager"><a href="#/challenges"><span>All challenges</span><strong>Traps &amp; portal scenarios</strong></a>' +
      (next ? '<a class="next" href="#/challenges/' + next.id + '"><span>Next</span><strong>' + az.escapeHtml(next.hook) + "</strong></a>" : "") + "</nav>";
    main.innerHTML = html;

    function currentPicks() {
      if (c.pairs) {
        return Array.prototype.map.call(main.querySelectorAll("select[data-pair]"), function (sel) { return sel.value; });
      }
      if (c.claims) {
        var rec0 = az.getState().challenges[c.id] || { picks: [] };
        return rec0.picks || [];
      }
      return null;
    }

    main.querySelectorAll("[data-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        az.getState().challenges[c.id] = Object.assign({}, az.getState().challenges[c.id], { choice: btn.getAttribute("data-choice") });
        az.saveState();
        renderChallenge(c.id);
      });
    });
    main.querySelectorAll("[data-claim]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.getAttribute("data-claim"));
        var val = btn.getAttribute("data-val") === "true";
        var cur = az.getState().challenges[c.id] || { picks: [] };
        cur.picks = (cur.picks || []).slice();
        cur.picks[i] = val;
        az.getState().challenges[c.id] = cur;
        az.saveState();
        renderChallenge(c.id);
      });
    });
    var check = document.getElementById("challenge-check");
    if (check) {
      check.addEventListener("click", function () {
        var result = "wrong";
        var recNew = az.getState().challenges[c.id] || {};
        if (c.pairs) {
          var picks = currentPicks();
          if (picks.some(function (x) { return !x; })) return;
          result = picks.every(function (val, i) { return val === c.pairs[i].answer; }) ? "correct" : "wrong";
          recNew.picks = picks;
        } else if (c.claims) {
          var picks2 = recNew.picks || [];
          if (picks2.length < c.claims.length || picks2.some(function (x) { return x !== true && x !== false; })) return;
          result = picks2.every(function (val, i) { return val === c.claims[i].answer; }) ? "correct" : "wrong";
        } else {
          if (!recNew.choice) return;
          var ch = c.choices.find(function (x) { return x.id === recNew.choice; });
          result = ch && ch.correct ? "correct" : "wrong";
        }
        recNew.result = result;
        az.getState().challenges[c.id] = recNew;
        if (result === "correct") az.clearMissed("challenge-" + c.id);
        else az.addMissed("challenge-" + c.id);
        az.saveState();
        renderChallenge(c.id);
      });
    }
    var retry = document.getElementById("challenge-retry");
    if (retry) {
      retry.addEventListener("click", function () {
        az.getState().challenges[c.id] = {};
        az.saveState();
        renderChallenge(c.id);
      });
    }
  }

  function renderLab() {
    az.setActiveNav("lab");
    az.crumbs([{ href: "#/", label: "Week 1" }, { label: "Lab" }]);
    var s = az.getState();
    var done = COURSE.lab.steps.filter(function (st) { return s.lab[st.id]; }).length;
    var steps = COURSE.lab.steps.map(function (st, i) {
      var on = !!s.lab[st.id];
      return '<label class="check-item card' + (on ? " is-done" : "") + '">' +
        '<input type="checkbox" data-lab="' + st.id + '"' + (on ? " checked" : "") + ">" +
        "<div><h3>" + (i + 1) + ". " + az.escapeHtml(st.title) + "</h3><p>" + az.escapeHtml(st.detail) + "</p>" +
        (st.href ? '<p><a href="' + st.href + '" target="_blank" rel="noopener noreferrer">' + az.escapeHtml(st.hrefLabel) + "</a></p>" : "") +
        "</div></label>";
    }).join("");
    var stuck = COURSE.lab.stuck.map(function (item) {
      return "<details><summary>" + az.escapeHtml(item.title) + "</summary><div class=\"prose\" style=\"margin-top:10px\">" + az.md(item.text) + "</div></details>";
    }).join("");
    main.innerHTML =
      '<p class="kicker">Hands-on</p>' +
      '<h1 class="page-title">' + az.escapeHtml(COURSE.lab.title) + "</h1>" +
      '<div class="prose lede">' + az.md(COURSE.lab.intro) + "</div>" +
      '<p class="stat" style="display:inline-block;margin-bottom:16px"><strong>' + done + "/" + COURSE.lab.steps.length + "</strong> steps ticked · " + az.escapeHtml(COURSE.lab.timeNote) + "</p>" +
      '<div class="checklist">' + steps + "</div>" +
      '<section class="stuck"><h2 class="page-title" style="font-size:1.35rem">' + az.escapeHtml(COURSE.lab.stuckTitle) + "</h2>" +
      "<p class=\"lede\">Signup problems stay here, off the main path.</p>" + stuck + "</section>" +
      '<p style="margin-top:20px"><a class="btn" href="#/office/lab">See the original lab conversation</a></p>';
    main.querySelectorAll("[data-lab]").forEach(function (box) {
      box.addEventListener("change", function () {
        az.getState().lab[box.getAttribute("data-lab")] = box.checked;
        az.saveState();
        renderLab();
      });
    });
  }

  function renderOffice(id) {
    az.setActiveNav("office");
    var thread = id ? az.officeById(id) : null;
    az.crumbs([{ href: "#/", label: "Week 1" }, { href: "#/office", label: "Office hours" }, { label: thread ? thread.title : "All threads" }]);
    if (!thread) {
      var cards = COURSE.officeHours.map(function (o) {
        return '<a class="tile" href="#/office/' + o.topicId + '"><h3>' + az.escapeHtml(o.title) + "</h3><p>" + o.messages.length + " messages in the original chat</p></a>";
      }).join("");
      main.innerHTML = '<p class="kicker">Optional archive</p><h1 class="page-title">Office hours</h1>' +
        '<div class="office-note">This is the verbatim instructor and learner conversation. It is not the lesson. Use Learn and Practice as the default path — including the original quiz mark of 8.5/10, which is someone else\'s score.</div>' +
        '<div class="cards">' + cards + "</div>";
      return;
    }
    var turns = thread.messages.map(function (m) {
      return '<section class="turn card ' + m.role + '"><div class="who">' + (m.role === "learner" ? "Learner" : "Instructor") + "</div>" +
        '<div class="when">' + az.escapeHtml(m.time) + "</div><div class=\"prose\">" + az.md(m.markdown) + "</div></section>";
    }).join("");
    main.innerHTML = '<p class="kicker">Office hours</p><h1 class="page-title">' + az.escapeHtml(thread.title) + "</h1>" +
      '<div class="office-note">Original chat, word for word. Answers are visible here on purpose — this is the archive, not Practice.</div>' +
      '<div class="thread">' + turns + "</div>" +
      '<p style="margin-top:18px"><a class="btn" href="#/office">All office hours threads</a></p>';
  }

  window.__AZ.renderReview = renderReview;
  window.__AZ.renderChallengesHub = renderChallengesHub;
  window.__AZ.renderChallenge = renderChallenge;
  window.__AZ.renderLab = renderLab;
  window.__AZ.renderOffice = renderOffice;
})();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;

  function buildIndex() {
    var items = [];
    function add(title, kind, href, text, topicId) {
      items.push({
        title: title,
        kind: kind,
        href: href,
        topicId: topicId || "",
        hay: (title + " " + kind + " " + (text || "")).toLowerCase()
      });
    }
    COURSE.topics.forEach(function (t) {
      add(t.title, "Concept", "#/learn/" + t.id, [t.short, t.definition, t.analogy, t.az900, t.az104, t.deeper].join(" "), t.id);
      add("Exam trap: " + t.examTrap.title, "Exam trap", "#/learn/" + t.id + "?focus=exam-trap", t.examTrap.text, t.id);
    });
    COURSE.practice.forEach(function (q) {
      var topic = az.topicById(q.topicId);
      add((topic ? topic.title + " — " : "") + q.title, "Practice", "#/practice/" + q.id, q.prompt, q.topicId);
    });
    COURSE.quiz.questions.forEach(function (q, i) {
      add("Quiz question " + (i + 1), "Quiz", "#/practice/quiz", q.prompt + " " + q.official);
    });
    add("Quiz bonus", "Quiz", "#/practice/quiz", COURSE.quiz.bonus.prompt + " " + COURSE.quiz.bonus.official);
    COURSE.challenges.forEach(function (c) {
      add(c.hook, c.kind === "portal" ? "Portal scenario" : "Exam trap", "#/challenges/" + c.id, c.body + " " + c.reveal, c.topicId);
    });
    add(COURSE.lab.title, "Lab", "#/lab", COURSE.lab.intro + " " + COURSE.lab.steps.map(function (s) { return s.title + " " + s.detail; }).join(" "));
    COURSE.lab.stuck.forEach(function (s) {
      add("Lab help: " + s.title, "Lab", "#/lab", s.text);
    });
    return items;
  }

  var INDEX = buildIndex();

  function search(q) {
    var words = az.norm(q).split(" ").filter(function (w) { return w.length > 1; });
    if (!words.length) return [];
    return INDEX.map(function (item) {
      var score = 0;
      words.forEach(function (w) {
        if (item.hay.indexOf(w) !== -1) score += 2;
        if (item.title.toLowerCase().indexOf(w) !== -1) score += 3;
      });
      return { item: item, score: score };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || a.item.title.localeCompare(b.item.title); })
      .slice(0, 12)
      .map(function (x) { return x.item; });
  }

  function openSearch(prefill) {
    var modal = document.getElementById("search-modal");
    var input = document.getElementById("search-input");
    var results = document.getElementById("search-results");
    var status = document.getElementById("search-status");
    modal.hidden = false;
    input.value = prefill || "";
    function run() {
      var q = input.value;
      var hits = search(q);
      status.textContent = q ? (hits.length ? hits.length + " results" : "No matches") : "Type to search Week 1";
      results.innerHTML = hits.map(function (h) {
        return '<li><a href="' + h.href + '"><span class="kind-tag">' + az.escapeHtml(h.kind) + "</span><strong>" + az.escapeHtml(h.title) + "</strong></a></li>";
      }).join("");
    }
    run();
    input.focus();
    input.select();
    input.oninput = run;
  }

  function closeSearch() {
    var modal = document.getElementById("search-modal");
    if (modal) modal.hidden = true;
  }

  function applyFocus() {
    var route = az.parseRoute();
    var focus = route.params.get("focus");
    if (focus) {
      var el = document.getElementById(focus);
      if (el) el.scrollIntoView({ block: "start" });
    }
  }

  function route() {
    var r = az.parseRoute();
    var p = r.parts;
    var mode = p[0] || "home";
    if (!p.length) az.renderHome();
    else if (mode === "search") {
      az.renderHome();
      setTimeout(function () { openSearch(r.params.get("q") || ""); }, 0);
    }
    else if (mode === "learn") az.renderLearn(p[1] || COURSE.topics[0].id);
    else if (mode === "practice" && p[1] === "quiz") az.renderQuiz();
    else if (mode === "practice" && p[1] === "review") az.renderReview();
    else if (mode === "practice" && p[1]) az.renderCheck(p[1]);
    else if (mode === "practice") az.renderPracticeHub();
    else if (mode === "challenges" && p[1]) az.renderChallenge(p[1]);
    else if (mode === "challenges") az.renderChallengesHub();
    else if (mode === "lab") az.renderLab();
    else if (mode === "office") az.renderOffice(p[1]);
    else az.renderHome();
    applyFocus();
  }

  function setTheme(next) {
    document.documentElement.setAttribute("data-theme", next);
    az.getState().theme = next;
    az.saveState();
    var btn = document.getElementById("theme-btn");
    if (btn) btn.setAttribute("aria-label", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  function init() {
    var saved = az.getState().theme;
    if (saved) setTheme(saved);

    document.getElementById("theme-btn").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      setTheme(cur === "dark" ? "light" : "dark");
    });
    document.getElementById("search-open").addEventListener("click", function () { openSearch(); });
    document.getElementById("search-modal").addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close-search") || e.target.classList.contains("search-backdrop")) closeSearch();
    });
    document.getElementById("search-results").addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (a) closeSearch();
    });
    document.querySelectorAll("[data-query]").forEach(function (btn) {
      btn.addEventListener("click", function () { openSearch(btn.getAttribute("data-query")); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && !e.target.isContentEditable) {
          e.preventDefault();
          openSearch();
        }
      }
      if (e.key === "Escape") closeSearch();
    });
    var menu = document.getElementById("menu-btn");
    var scrim = document.getElementById("scrim");
    menu.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      scrim.hidden = !open;
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    scrim.addEventListener("click", function () {
      document.body.classList.remove("nav-open");
      scrim.hidden = true;
      menu.setAttribute("aria-expanded", "false");
    });
    window.addEventListener("hashchange", route);
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__AZ.search = search;
  window.__AZ.openSearch = openSearch;
  window.__AZ.route = route;
})();
