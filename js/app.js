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

  function allWeeks() {
    return COURSE.weeks || [];
  }
  function weekByNumber(n) {
    n = Number(n);
    var found = allWeeks().find(function (w) { return w.number === n || w.id === "week-" + n; });
    return found || allWeeks()[0];
  }
  function weekById(id) {
    return allWeeks().find(function (w) { return w.id === id; }) || null;
  }
  function findInWeeks(bag, pred) {
    var weeks = allWeeks();
    for (var i = 0; i < weeks.length; i++) {
      var list = weeks[i][bag] || [];
      for (var j = 0; j < list.length; j++) {
        if (pred(list[j], weeks[i])) return { item: list[j], week: weeks[i], index: j };
      }
    }
    return null;
  }
  function topicById(id) {
    var found = findInWeeks("topics", function (t) { return t.id === id; });
    return found ? found.item : null;
  }
  function practiceById(id) {
    var found = findInWeeks("practice", function (q) { return q.id === id; });
    return found ? found.item : null;
  }
  function challengeById(id) {
    var found = findInWeeks("challenges", function (c) { return c.id === id; });
    return found ? found.item : null;
  }
  function officeById(id) {
    var found = findInWeeks("officeHours", function (o) { return o.topicId === id; });
    return found ? found.item : null;
  }
  function weekOfTopic(id) {
    var found = findInWeeks("topics", function (t) { return t.id === id; });
    return found ? found.week : null;
  }
  function weekOfPractice(id) {
    var found = findInWeeks("practice", function (q) { return q.id === id; });
    return found ? found.week : null;
  }
  function weekOfChallenge(id) {
    var found = findInWeeks("challenges", function (c) { return c.id === id; });
    return found ? found.week : null;
  }
  function weekOfOffice(id) {
    var found = findInWeeks("officeHours", function (o) { return o.topicId === id; });
    return found ? found.week : null;
  }
  function hrefWeek(week, tail) {
    if (!week) week = activeWeek();
    var base = "#/week/" + week.number;
    if (!tail) return base;
    return base + "/" + String(tail).replace(/^\/+/, "");
  }
  var activeWeekRef = null;
  function setActiveWeek(w) {
    if (w) {
      activeWeekRef = w;
      state.currentWeekId = w.id;
    }
    return activeWeekRef;
  }
  function activeWeek() {
    if (activeWeekRef) return activeWeekRef;
    if (state.currentWeekId) {
      var w = weekById(state.currentWeekId);
      if (w) return w;
    }
    return allWeeks()[0];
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
    if (id === "regions-az-pairs") {
      return '<div class="diagram" role="img" aria-label="A region with three availability zones, paired with another region more than 300 miles away">' +
        '<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="panel" x="20" y="28" width="280" height="168" rx="14"/>' +
        '<text class="t" x="160" y="54" text-anchor="middle">One region</text>' +
        '<text class="s" x="160" y="74" text-anchor="middle">at least 3 availability zones</text>' +
        '<rect class="box" x="40" y="90" width="72" height="52" rx="8"/><text class="t" x="76" y="120" text-anchor="middle">AZ 1</text>' +
        '<rect class="box" x="124" y="90" width="72" height="52" rx="8"/><text class="t" x="160" y="120" text-anchor="middle">AZ 2</text>' +
        '<rect class="box" x="208" y="90" width="72" height="52" rx="8"/><text class="t" x="244" y="120" text-anchor="middle">AZ 3</text>' +
        '<text class="s" x="160" y="166" text-anchor="middle">own power, cooling, networking</text>' +
        '<text class="s" x="160" y="182" text-anchor="middle">protects a datacenter failure</text>' +
        '<line class="line" x1="300" y1="112" x2="360" y2="112"/>' +
        '<text class="s" x="330" y="100" text-anchor="middle">usually 300+</text>' +
        '<text class="s" x="330" y="128" text-anchor="middle">miles apart</text>' +
        '<rect class="panel" x="360" y="28" width="260" height="168" rx="14"/>' +
        '<text class="t" x="490" y="70" text-anchor="middle">Paired region</text>' +
        '<text class="s" x="490" y="98" text-anchor="middle">the sister city</text>' +
        '<text class="s" x="490" y="122" text-anchor="middle">protects a whole-region</text>' +
        '<text class="s" x="490" y="140" text-anchor="middle">disaster</text>' +
        '<text class="s" x="320" y="224" text-anchor="middle">Zones are not a region disaster plan. A pair does not copy data on its own.</text>' +
        '<text class="s" x="320" y="244" text-anchor="middle">Brazil South is paired one way with South Central US.</text>' +
        '</svg></div>';
    }
    if (id === "resource-group-regions") {
      return '<div class="diagram" role="img" aria-label="A resource group holds resources that can live in different regions">' +
        '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="panel" x="80" y="24" width="480" height="140" rx="16"/>' +
        '<text class="t" x="320" y="52" text-anchor="middle">Resource group</text>' +
        '<text class="s" x="320" y="72" text-anchor="middle">metadata lives in one region, e.g. East US</text>' +
        '<rect class="box" x="130" y="92" width="180" height="48" rx="8"/><text class="t" x="220" y="121" text-anchor="middle">VM · West Europe</text>' +
        '<rect class="box" x="330" y="92" width="200" height="48" rx="8"/><text class="t" x="430" y="121" text-anchor="middle">Storage · another region</text>' +
        '<text class="s" x="320" y="188" text-anchor="middle">Resources can be in different regions from each other and from the group.</text>' +
        '<text class="s" x="320" y="208" text-anchor="middle">Moving a group does not change a resource\'s region.</text>' +
        '</svg></div>';
    }
    if (id === "school-hierarchy") {
      return '<div class="diagram" role="img" aria-label="School-district analogy: district office, schools, classrooms, desks">' +
        '<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="panel" x="190" y="8" width="260" height="42" rx="10"/><text class="t" x="320" y="34" text-anchor="middle">District office · management group</text>' +
        '<line class="line" x1="240" y1="50" x2="150" y2="78"/><line class="line" x1="400" y1="50" x2="490" y2="78"/>' +
        '<rect class="box" x="40" y="78" width="220" height="42" rx="8"/><text class="t" x="150" y="104" text-anchor="middle">School A · subscription</text>' +
        '<rect class="box" x="380" y="78" width="220" height="42" rx="8"/><text class="t" x="490" y="104" text-anchor="middle">School B · subscription</text>' +
        '<line class="line" x1="100" y1="120" x2="70" y2="148"/><line class="line" x1="200" y1="120" x2="230" y2="148"/>' +
        '<line class="line" x1="440" y1="120" x2="410" y2="148"/><line class="line" x1="540" y1="120" x2="570" y2="148"/>' +
        '<rect class="box" x="16" y="148" width="108" height="42" rx="8"/><text class="s" x="70" y="174" text-anchor="middle">Classroom · RG</text>' +
        '<rect class="box" x="176" y="148" width="108" height="42" rx="8"/><text class="s" x="230" y="174" text-anchor="middle">Classroom · RG</text>' +
        '<rect class="box" x="356" y="148" width="108" height="42" rx="8"/><text class="s" x="410" y="174" text-anchor="middle">Classroom · RG</text>' +
        '<rect class="box" x="516" y="148" width="108" height="42" rx="8"/><text class="s" x="570" y="174" text-anchor="middle">Classroom · RG</text>' +
        '<line class="line" x1="70" y1="190" x2="70" y2="214"/><line class="line" x1="230" y1="190" x2="230" y2="214"/>' +
        '<rect class="box" x="16" y="214" width="108" height="42" rx="8"/><text class="s" x="70" y="232" text-anchor="middle">Desks</text><text class="s" x="70" y="246" text-anchor="middle">VM / storage</text>' +
        '<rect class="box" x="176" y="214" width="108" height="42" rx="8"/><text class="s" x="230" y="232" text-anchor="middle">Desks</text><text class="s" x="230" y="246" text-anchor="middle">VM / storage</text>' +
        '</svg></div>';
    }
    if (id === "mg-nesting") {
      return '<div class="diagram" role="img" aria-label="Nested management groups under a tenant root, with subscriptions at the leaves">' +
        '<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="panel" x="200" y="6" width="240" height="36" rx="8"/><text class="t" x="320" y="28" text-anchor="middle">Tenant Root Group</text>' +
        '<line class="line" x1="250" y1="42" x2="150" y2="66"/><line class="line" x1="390" y1="42" x2="500" y2="66"/>' +
        '<rect class="box" x="70" y="66" width="160" height="32" rx="8"/><text class="t" x="150" y="86" text-anchor="middle">Corp</text>' +
        '<rect class="box" x="420" y="66" width="160" height="32" rx="8"/><text class="t" x="500" y="86" text-anchor="middle">Sandbox</text>' +
        '<line class="line" x1="110" y1="98" x2="70" y2="122"/><line class="line" x1="190" y1="98" x2="230" y2="122"/>' +
        '<line class="line" x1="500" y1="98" x2="500" y2="122"/>' +
        '<rect class="box" x="10" y="122" width="120" height="32" rx="8"/><text class="s" x="70" y="142" text-anchor="middle">Production</text>' +
        '<rect class="box" x="170" y="122" width="120" height="32" rx="8"/><text class="s" x="230" y="142" text-anchor="middle">Non-Production</text>' +
        '<rect class="box" x="420" y="122" width="160" height="32" rx="8"/><text class="s" x="500" y="142" text-anchor="middle">Experiments · sub</text>' +
        '<line class="line" x1="50" y1="154" x2="30" y2="178"/><line class="line" x1="90" y1="154" x2="110" y2="178"/>' +
        '<line class="line" x1="230" y1="154" x2="230" y2="178"/>' +
        '<rect class="box" x="0" y="178" width="80" height="40" rx="8"/><text class="s" x="40" y="194" text-anchor="middle">Shop-Prod</text><text class="s" x="40" y="208" text-anchor="middle">sub</text>' +
        '<rect class="box" x="90" y="178" width="80" height="40" rx="8"/><text class="s" x="130" y="194" text-anchor="middle">HR-Prod</text><text class="s" x="130" y="208" text-anchor="middle">sub</text>' +
        '<rect class="box" x="190" y="178" width="80" height="40" rx="8"/><text class="s" x="230" y="194" text-anchor="middle">Shop-Dev</text><text class="s" x="230" y="208" text-anchor="middle">sub</text>' +
        '<text class="s" x="320" y="246" text-anchor="middle">Management groups nest up to six levels below the root.</text>' +
        '<text class="s" x="320" y="266" text-anchor="middle">A rule applied at Corp flows down through Production and Non-Production.</text>' +
        '<text class="s" x="320" y="286" text-anchor="middle">Sandbox is a sibling of Corp, so that rule does not apply there.</text>' +
        '</svg></div>';
    }
    if (id === "authn-authz") {
      return '<div class="diagram" role="img" aria-label="Authentication proves who you are, then authorization decides what you can do">' +
        '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="panel" x="40" y="36" width="240" height="100" rx="14"/>' +
        '<text class="t" x="160" y="72" text-anchor="middle">1. Authentication</text>' +
        '<text class="s" x="160" y="96" text-anchor="middle">AuthN · who you are</text>' +
        '<text class="s" x="160" y="116" text-anchor="middle">password, fingerprint</text>' +
        '<line class="line" x1="280" y1="86" x2="360" y2="86"/>' +
        '<rect class="panel" x="360" y="36" width="240" height="100" rx="14"/>' +
        '<text class="t" x="480" y="72" text-anchor="middle">2. Authorization</text>' +
        '<text class="s" x="480" y="96" text-anchor="middle">AuthZ · what you can do</text>' +
        '<text class="s" x="480" y="116" text-anchor="middle">once you are already in</text>' +
        '<text class="s" x="320" y="168" text-anchor="middle">Entra ID is not the same as Active Directory Domain Services.</text>' +
        '<text class="s" x="320" y="188" text-anchor="middle">It does not use Group Policy the way on-premises AD does.</text>' +
        '</svg></div>';
    }
    if (id === "mfa-factors") {
      return '<div class="diagram" role="img" aria-label="MFA needs factors from at least two of three categories">' +
        '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="box" x="24" y="28" width="184" height="100" rx="12"/><text class="t" x="116" y="64" text-anchor="middle">Something you know</text><text class="s" x="116" y="92" text-anchor="middle">password or PIN</text>' +
        '<rect class="box" x="228" y="28" width="184" height="100" rx="12"/><text class="t" x="320" y="64" text-anchor="middle">Something you have</text><text class="s" x="320" y="88" text-anchor="middle">phone, Authenticator,</text><text class="s" x="320" y="106" text-anchor="middle">or a security key</text>' +
        '<rect class="box" x="432" y="28" width="184" height="100" rx="12"/><text class="t" x="524" y="64" text-anchor="middle">Something you are</text><text class="s" x="524" y="92" text-anchor="middle">fingerprint or face</text>' +
        '<text class="s" x="320" y="160" text-anchor="middle">MFA needs factors from at least two different categories.</text>' +
        '<text class="s" x="320" y="180" text-anchor="middle">A password plus a security question is not MFA — both are something you know.</text>' +
        '<text class="s" x="320" y="200" text-anchor="middle">Passwordless options include Windows Hello, Authenticator, and FIDO2 keys.</text>' +
        '</svg></div>';
    }
    if (id === "conditional-access-flow") {
      return '<div class="diagram" role="img" aria-label="Conditional Access runs after the first authentication step and then decides">' +
        '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">' +
        '<rect class="box" x="16" y="44" width="140" height="80" rx="10"/><text class="t" x="86" y="76" text-anchor="middle">First sign-in</text><text class="s" x="86" y="98" text-anchor="middle">authentication</text>' +
        '<line class="line" x1="156" y1="84" x2="196" y2="84"/>' +
        '<rect class="panel" x="196" y="28" width="220" height="112" rx="12"/><text class="t" x="306" y="58" text-anchor="middle">Conditional Access</text><text class="s" x="306" y="82" text-anchor="middle">if these signals,</text><text class="s" x="306" y="100" text-anchor="middle">then this decision</text><text class="s" x="306" y="122" text-anchor="middle">needs P1 or higher</text>' +
        '<line class="line" x1="416" y1="84" x2="456" y2="84"/>' +
        '<rect class="box" x="456" y="16" width="168" height="152" rx="12"/>' +
        '<text class="t" x="540" y="44" text-anchor="middle">Decision</text>' +
        '<text class="s" x="540" y="70" text-anchor="middle">allow access</text>' +
        '<text class="s" x="540" y="90" text-anchor="middle">require MFA</text>' +
        '<text class="s" x="540" y="110" text-anchor="middle">require a device</text>' +
        '<text class="s" x="540" y="130" text-anchor="middle">or block access</text>' +
        '<text class="s" x="320" y="176" text-anchor="middle">It runs after the first step of authentication, not as a firewall before sign-in.</text>' +
        '<text class="s" x="320" y="196" text-anchor="middle">Start policies in report-only mode and always exclude a break-glass account.</text>' +
        '</svg></div>';
    }
    return "";
  }

  /* more in next parts */
  window.__AZ = { escapeHtml: escapeHtml, inline: inline, md: md, norm: norm, scoreWritten: scoreWritten, loadState: loadState, saveState: saveState, addMissed: addMissed, clearMissed: clearMissed, topicById: topicById, practiceById: practiceById, challengeById: challengeById, officeById: officeById, allWeeks: allWeeks, weekByNumber: weekByNumber, weekById: weekById, weekOfTopic: weekOfTopic, weekOfPractice: weekOfPractice, weekOfChallenge: weekOfChallenge, weekOfOffice: weekOfOffice, hrefWeek: hrefWeek, setActiveWeek: setActiveWeek, activeWeek: activeWeek, parseRoute: parseRoute, go: go, diagramSvg: diagramSvg, getState: function(){return state;}, setState: function(s){state=s;}, STORAGE: STORAGE };
})();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;
  var main = document.getElementById("main");

  function state() { return az.getState(); }
  function md(s) { return az.md(s); }
  function go(p) { az.go(p); }

  function week() { return az.activeWeek(); }
  function wHref(tail) { return az.hrefWeek(week(), tail); }
  function weekCrumb() {
    var w = week();
    return { href: wHref(""), label: "Week " + w.number };
  }
  function courseCrumbs(rest) {
    return [{ href: "#/", label: "Course" }, weekCrumb()].concat(rest || []);
  }
  function topicsOf(w) { return ((w || week()).topics) || []; }
  function practiceOf(w) { return ((w || week()).practice) || []; }
  function challengesOf(w) { return ((w || week()).challenges) || []; }
  function officeOf(w) { return ((w || week()).officeHours) || []; }
  function mdWithDiagrams(src) {
    var html = md(src || "");
    return html.replace(/<p>\s*%%DIAGRAM\s+([\w-]+)\s*%%\s*<\/p>/gi, function (_, id) {
      return az.diagramSvg(id);
    });
  }
  function missedFor(w) {
    var s = state();
    w = w || week();
    var prac = {};
    practiceOf(w).forEach(function (q) { prac[q.id] = true; });
    var chal = {};
    challengesOf(w).forEach(function (c) { chal[c.id] = true; });
    var quizIds = {};
    if (w.quiz) {
      (w.quiz.questions || []).forEach(function (q) { quizIds[q.id] = true; quizIds["quiz-" + q.id] = true; });
      if (w.quiz.bonus) { quizIds[w.quiz.bonus.id] = true; quizIds["quiz-" + w.quiz.bonus.id] = true; }
    }
    return (s.missed || []).filter(function (id) {
      if (prac[id]) return true;
      if (id.indexOf("challenge-") === 0 && chal[id.slice(10)]) return true;
      if (quizIds[id]) return true;
      return false;
    });
  }
  function progressFor(w) {
    var s = state();
    w = w || week();
    var topics = topicsOf(w);
    var practice = practiceOf(w);
    var challenges = challengesOf(w);
    var labSteps = (w.lab && w.lab.steps) || [];
    var quizQs = (w.quiz && w.quiz.questions) || [];
    var seen = topics.filter(function (t) { return s.seen[t.id]; }).length;
    var pracDone = practice.filter(function (q) { return s.practice[q.id] && s.practice[q.id].result && s.practice[q.id].result !== "open"; }).length;
    var chalDone = challenges.filter(function (c) { return s.challenges[c.id] && s.challenges[c.id].result; }).length;
    var labDone = labSteps.filter(function (st) { return s.lab[st.id]; }).length;
    var quizAnswered = quizQs.filter(function (q) { return s.quiz.results[q.id]; }).length;
    return {
      seen: seen, topics: topics.length,
      pracDone: pracDone, prac: practice.length,
      chalDone: chalDone, chal: challenges.length,
      labDone: labDone, lab: labSteps.length,
      quizAnswered: quizAnswered, quiz: quizQs.length,
      missed: missedFor(w).length,
      hasQuiz: !!w.quiz,
      hasLab: !!(w.lab && w.lab.steps && w.lab.steps.length),
      labNote: !!w.labNote
    };
  }
  function syncWeekNav(w) {
    w = w || week();
    if (w) az.setActiveWeek(w);
    document.querySelectorAll("[data-week]").forEach(function (el) {
      el.classList.toggle("is-on", w && Number(el.getAttribute("data-week")) === w.number);
    });
    document.querySelectorAll("[data-nav-href]").forEach(function (el) {
      var tail = el.getAttribute("data-nav-href");
      if (tail === "" || tail === "home") el.setAttribute("href", w ? wHref("") : "#/");
      else el.setAttribute("href", wHref(tail));
    });
  }
  function practiceMeta(p) {
    var parts = [];
    if (p.prac) parts.push(p.prac + (p.prac === 1 ? " check" : " checks"));
    if (p.hasQuiz) parts.push(p.quiz + "-question quiz");
    if (p.missed) return p.missed + " to retry";
    return parts.join(" · ") || "Practice this week";
  }
  function labMeta(p, w) {
    if (p.hasLab) return "Checklist saves on this device";
    return "A short note from the original lesson";
  }
  function learnMeta(w) {
    var n = topicsOf(w).length;
    return n + (n === 1 ? " concept card" : " concept cards");
  }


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

  function progress(w) {
    return progressFor(w || week());
  }

  function topicPills(active) {
    var w = week();
    return '<nav class="topic-pills" aria-label="Week ' + w.number + ' topics">' + topicsOf(w).map(function (t) {
      return '<a href="' + wHref("learn/" + t.id) + '"' + (t.id === active ? ' class="is-on"' : "") + ">0" + t.number + " " + az.escapeHtml(t.title.replace(/\(.*\)/, "").trim()) + "</a>";
    }).join("") + "</nav>";
  }

  function weekProgressLine(p) {
    var bits = [
      '<span class="stat"><strong>' + p.seen + "/" + p.topics + "</strong> topics read</span>",
      '<span class="stat"><strong>' + p.pracDone + "/" + p.prac + "</strong> check questions</span>"
    ];
    if (p.hasQuiz) bits.push('<span class="stat"><strong>' + p.quizAnswered + "/" + p.quiz + "</strong> quiz answered</span>");
    bits.push('<span class="stat"><strong>' + p.chalDone + "/" + p.chal + "</strong> challenges</span>");
    if (p.hasLab) bits.push('<span class="stat"><strong>' + p.labDone + "/" + p.lab + "</strong> lab steps</span>");
    return '<div class="progress-row">' + bits.join("") + "</div>";
  }

  function renderCourseHome() {
    setActiveNav("home");
    crumbs([{ label: "Course" }, { label: "AZ-900 + AZ-104" }]);
    document.querySelectorAll("[data-week]").forEach(function (el) { el.classList.remove("is-on"); });
    var weeks = az.allWeeks();
    var totals = { seen: 0, topics: 0, pracDone: 0, prac: 0, chalDone: 0, chal: 0 };
    weeks.forEach(function (w) {
      var p = progressFor(w);
      totals.seen += p.seen; totals.topics += p.topics;
      totals.pracDone += p.pracDone; totals.prac += p.prac;
      totals.chalDone += p.chalDone; totals.chal += p.chal;
    });
    var cards = weeks.map(function (w) {
      var p = progressFor(w);
      return '<a class="tile" href="#/week/' + w.number + '"><h3>Week ' + w.number + ": " + az.escapeHtml(w.title) + "</h3><p>" + az.escapeHtml(w.blurb || "") + "</p>" +
        weekProgressLine(p) +
        '<div class="meta">' + (p.seen || p.pracDone || p.chalDone ? "Continue" : "Open this week") + "</div></a>";
    }).join("");
    main.innerHTML =
      '<section class="hero">' +
        '<p class="kicker">AZ-900 + AZ-104</p>' +
        '<h1>Azure study, without the wiki slog</h1>' +
        '<p class="lede">Learn the concept cards, try the check questions, then work the exam traps and portal scenarios. Each week keeps its own office-hours chat, separate from the lessons.</p>' +
        '<div class="progress-row">' +
          '<span class="stat"><strong>' + weeks.length + "</strong> study weeks</span>" +
          '<span class="stat"><strong>' + totals.seen + "/" + totals.topics + "</strong> topics read</span>" +
          '<span class="stat"><strong>' + totals.pracDone + "/" + totals.prac + "</strong> check questions</span>" +
          '<span class="stat"><strong>' + totals.chalDone + "/" + totals.chal + "</strong> challenges</span>" +
        "</div>" +
      "</section>" +
      '<h2 class="page-title" style="font-size:1.4rem">Weeks</h2>' +
      '<div class="cards">' + cards + "</div>";
  }

  function renderWeekHome() {
    var w = week();
    setActiveNav("home");
    crumbs(courseCrumbs([{ label: w.title }]));
    var p = progressFor(w);
    var topics = topicsOf(w);
    var first = topics[0];
    var labCopy = p.hasLab
      ? "Create the free account, open the portal, look around — and create no resources yet."
      : "The original site does not include a full lab for this week. A short note from the lesson is here.";
    var practiceCopy = w.quiz
      ? "Check questions and the review quiz. Answers stay hidden until you try."
      : "Check questions from this week's lessons. Answers stay hidden until you try.";
    main.innerHTML =
      '<section class="hero">' +
        '<p class="kicker">AZ-900 + AZ-104 · Week ' + w.number + "</p>" +
        "<h1>" + az.escapeHtml(w.title) + "</h1>" +
        '<p class="lede">' + (w.intro ? md(w.intro).replace(/^<p>/, "").replace(/<\/p>$/, "") : "") + "</p>" +
        weekProgressLine(p) +
      "</section>" +
      '<div class="cards">' +
        '<a class="tile" href="' + (first ? wHref("learn/" + first.id) : wHref("learn")) + '"><h3>Learn</h3><p>Concept cards: definition, analogy, AZ-900 vs AZ-104, and the exam trap.</p><div class="meta">' + learnMeta(w) + "</div></a>" +
        '<a class="tile" href="' + wHref("practice") + '"><h3>Practice</h3><p>' + practiceCopy + '</p><div class="meta">' + practiceMeta(p) + "</div></a>" +
        '<a class="tile" href="' + wHref("challenges") + '"><h3>Challenges</h3><p>Spot the exam trap, then short “what would you do in the portal?” scenarios.</p><div class="meta">' + p.chal + " challenges</div></a>" +
        '<a class="tile" href="' + wHref("lab") + '"><h3>Lab</h3><p>' + labCopy + '</p><div class="meta">' + labMeta(p, w) + "</div></a>" +
        '<a class="tile" href="' + wHref("office") + '"><h3>Office hours</h3><p>The original instructor and learner chat for this week, kept separate from the lessons.</p><div class="meta">Optional archive</div></a>' +
      "</div>";
  }

  function renderHome() {
    renderCourseHome();
  }

  function renderLearn(id) {
    var w = week();
    var topic = az.topicById(id) || topicsOf(w)[0];
    if (!topic) { renderWeekHome(); return; }
    id = topic.id;
    setActiveNav("learn");
    crumbs(courseCrumbs([{ href: wHref("learn/" + id), label: "Learn" }, { label: topic.title }]));
    state().seen[id] = true;
    az.saveState();
    var list = topicsOf(w);
    var idx = list.findIndex(function (t) { return t.id === id; });
    var prev = list[idx - 1];
    var next = list[idx + 1];
    var practiceLinks = (topic.practiceIds || []).map(function (pid) {
      return '<a class="btn primary" href="' + wHref("practice/" + pid) + '">Practice the check question</a>';
    }).join("");
    main.innerHTML =
      topicPills(id) +
      '<p class="kicker">Topic ' + topic.number + " of " + list.length + "</p>" +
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
        (topic.deeper ? '<section class="block card deeper" id="deeper"><div class="label">' + az.escapeHtml(topic.deeperTitle || "Going further") + '</div><div class="body prose">' + mdWithDiagrams(topic.deeper) + "</div></section>" : "") +
        '<section class="block card trap" id="exam-trap"><div class="label">Exam trap</div><div class="body prose"><p><strong>' + az.escapeHtml(topic.examTrap.title) + "</strong></p>" + md(topic.examTrap.text) + "</div></section>" +
      "</div>" +
      '<div class="actions" style="margin-top:18px">' + practiceLinks +
        '<a class="btn" href="' + wHref("office/" + id) + '">Office hours for this topic</a>' +
      "</div>" +
      '<nav class="pager">' +
        (prev ? '<a href="' + wHref("learn/" + prev.id) + '"><span>Previous</span><strong>' + az.escapeHtml(prev.title) + "</strong></a>" : "<span></span>") +
        (next ? '<a class="next" href="' + wHref("learn/" + next.id) + '"><span>Next</span><strong>' + az.escapeHtml(next.title) + "</strong></a>" :
          '<a class="next" href="' + wHref("practice") + '"><span>Theory is done</span><strong>Practice Week ' + w.number + "</strong></a>") +
      "</nav>";
    var hash = location.hash;
    var frag = hash.indexOf("exam-trap") !== -1 ? "exam-trap" : (hash.split("#")[2] || "");
    // hash is like #/learn/id#exam-trap — browsers may drop the second hash.
    // We also support ?focus=exam-trap
  }

  function renderPracticeHub() {
    var w = week();
    setActiveNav("practice");
    crumbs(courseCrumbs([{ label: "Practice" }]));
    var s = state();
    var p = progressFor(w);
    var missed = missedFor(w);
    var list = practiceOf(w).map(function (q) {
      var rec = s.practice[q.id];
      var topic = az.topicById(q.topicId);
      var mark = rec && rec.result ? (rec.result === "open" ? "attempted" : rec.result) : "not tried";
      return '<a class="tile" href="' + wHref("practice/" + q.id) + '"><h3>' + az.escapeHtml(topic ? topic.title : q.title) + "</h3><p>" + az.escapeHtml(q.title) + '</p><div class="meta">' + mark + "</div></a>";
    }).join("");
    var lede = w.quiz
      ? "Each topic has a check question. This week also has a review quiz. Feedback stays hidden until you answer. Missed items can be tried again."
      : "Each topic has a check question. Feedback stays hidden until you answer. Missed items can be tried again.";
    var stats = '<div class="progress-row"><span class="stat"><strong>' + p.pracDone + '/' + p.prac + '</strong> checks</span>';
    if (p.hasQuiz) stats += '<span class="stat"><strong>' + p.quizAnswered + '/' + p.quiz + '</strong> quiz</span>';
    if (p.missed) stats += '<span class="stat"><strong>' + p.missed + "</strong> to retry</span>";
    stats += "</div>";
    var extras = "";
    if (w.quiz) {
      extras += '<a class="tile" href="' + wHref("practice/quiz") + '"><h3>Week ' + w.number + " review quiz</h3><p>" + az.escapeHtml(w.quiz.intro) + '</p><div class="meta">' + (w.quiz.questions || []).length + " questions" + (w.quiz.bonus ? " + bonus" : "") + "</div></a>";
    }
    if (missed.length) {
      extras += '<a class="tile" href="' + wHref("practice/review") + '"><h3>Retry missed items</h3><p>Come back to questions from this week that you missed or only partly got.</p><div class="meta">' + missed.length + " waiting</div></a>";
    }
    main.innerHTML =
      '<p class="kicker">Practice · Week ' + w.number + "</p>" +
      '<h1 class="page-title">Try it before you see the answer</h1>' +
      '<p class="lede">' + lede + "</p>" +
      stats +
      (extras ? '<div class="cards" style="margin-bottom:22px">' + extras + "</div>" : "") +
      "<h2 class=\"page-title\" style=\"font-size:1.4rem\">Check questions</h2>" +
      '<div class="cards">' + list + "</div>";
  }

  window.__AZ.renderHome = renderHome;
  window.__AZ.renderWeekHome = renderWeekHome;
  window.__AZ.renderCourseHome = renderCourseHome;
  window.__AZ.renderLearn = renderLearn;
  window.__AZ.renderPracticeHub = renderPracticeHub;
  window.__AZ.setActiveNav = setActiveNav;
  window.__AZ.crumbs = crumbs;
  window.__AZ.progress = progress;
  window.__AZ.progressFor = progressFor;
  window.__AZ.icon = icon;
  window.__AZ.week = week;
  window.__AZ.wHref = wHref;
  window.__AZ.weekCrumb = weekCrumb;
  window.__AZ.courseCrumbs = courseCrumbs;
  window.__AZ.topicsOf = topicsOf;
  window.__AZ.practiceOf = practiceOf;
  window.__AZ.challengesOf = challengesOf;
  window.__AZ.officeOf = officeOf;
  window.__AZ.mdWithDiagrams = mdWithDiagrams;
  window.__AZ.missedFor = missedFor;
  window.__AZ.syncWeekNav = syncWeekNav;
  })();

(function () {
  "use strict";
  var COURSE = window.COURSE;
  var az = window.__AZ;
  var main = document.getElementById("main");
  function week() { return az.week(); }
  function wHref(tail) { return az.wHref(tail); }
  function courseCrumbs(rest) { return az.courseCrumbs(rest); }
  function practiceOf(w) { return az.practiceOf(w); }

  function resultLabel(r) {
    if (r === "correct") return "Looks right";
    if (r === "partial") return "Close — have another look";
    if (r === "wrong") return "Not quite";
    if (r === "open") return "Attempt saved";
    return "Have a go";
  }
  function resultClass(r) {
    if (r === "correct") return "correct";
    if (r === "partial") return "partial";
    if (r === "open") return "open";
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
    var w = week();
    az.setActiveNav("practice");
    az.crumbs(courseCrumbs([{ href: wHref("practice"), label: "Practice" }, { label: topic ? topic.title : q.title }]));
    var rec = az.getState().practice[q.id];
    var list = practiceOf(w);
    var idx = list.findIndex(function (x) { return x.id === q.id; });
    var next = list[idx + 1];
    var answered = rec && rec.result;
    var nextLink = next
      ? '<a class="next" href="' + wHref("practice/" + next.id) + '"><span>Next</span><strong>' + az.escapeHtml((az.topicById(next.topicId) || {}).title || next.title) + "</strong></a>"
      : (w.quiz
          ? '<a class="next" href="' + wHref("practice/quiz") + '"><span>Next</span><strong>Week ' + w.number + " review quiz</strong></a>"
          : "");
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
            (topic ? '<a class="btn ghost" href="' + wHref("learn/" + topic.id) + '">Review the concept</a>' : "") +
          "</div>" +
        "</form>" +
        (answered ? feedbackBox(rec.result, q.feedback, q.lookingFor) : "") +
      "</div>" +
      '<nav class="pager">' +
        '<a href="' + wHref("practice") + '"><span>All practice</span><strong>Check questions' + (w.quiz ? " &amp; quiz" : "") + "</strong></a>" +
        nextLink +
      "</nav>";
    main.innerHTML = body;
    var form = document.getElementById("check-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var answer = document.getElementById("answer").value;
      var result;
      if (q.noOfficialAnswer) {
        if (!String(answer || "").trim()) return;
        result = "open";
      } else {
        result = az.scoreWritten(answer, q.rubric);
        if (result === "empty") return;
      }
      var s = az.getState();
      s.practice[q.id] = { result: result, answer: answer, at: Date.now() };
      if (q.noOfficialAnswer) {
        /* no official mark to score against */
      } else if (result === "correct") az.clearMissed(q.id);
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
    var w = week();
    if (!w.quiz) { az.renderPracticeHub(); return; }
    var s = az.getState();
    az.setActiveNav("practice");
    az.crumbs(courseCrumbs([{ href: wHref("practice"), label: "Practice" }, { label: "Review quiz" }]));
    var mode = s.quiz.mode || "choices";
    var questions = w.quiz.questions;
    var html = '<p class="kicker">Week ' + w.number + '</p><h1 class="page-title">Review quiz</h1><p class="lede">' + az.escapeHtml(w.quiz.intro) + "</p>";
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
      html += '<p class="kicker">Question ' + (i + 1) + " of " + questions.length + "</p>";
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
    var b = w.quiz.bonus;
    if (b) {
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
    }

    if (answeredCount) {
      var scoreNote = w.number === 1
        ? "This is your attempt, not the 8.5/10 from the original lesson transcript. The bonus is scored separately."
        : (w.quiz.bonus ? "The bonus is scored separately." : "This is your attempt on this week's review quiz.");
      html = '<div class="score-banner card"><h2>Your score so far: ' + correctCount + " / " + answeredCount +
        (partialCount ? " (plus " + partialCount + " close)" : "") +
        "</h2><p>" + scoreNote + "</p></div>" + html;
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
        var q = questions.find(function (x) { return x.id === qid; }) || (w.quiz.bonus && w.quiz.bonus.id === qid ? w.quiz.bonus : null);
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
  function week() { return az.week(); }
  function wHref(tail) { return az.wHref(tail); }
  function courseCrumbs(rest) { return az.courseCrumbs(rest); }
  function challengesOf(w) { return az.challengesOf(w); }
  function officeOf(w) { return az.officeOf(w); }

  function renderReview() {
    var w = week();
    az.setActiveNav("practice");
    az.crumbs(courseCrumbs([{ href: wHref("practice"), label: "Practice" }, { label: "Retry missed" }]));
    var missed = az.missedFor(w);
    if (!missed.length) {
      main.innerHTML = '<h1 class="page-title">Nothing to retry</h1><p class="lede">When you miss a check question or quiz item from this week, it will show up here.</p><p><a class="btn" href="' + wHref("practice") + '">Back to practice</a></p>';
      return;
    }
    var items = missed.map(function (id) {
      if (id.indexOf("quiz-") === 0) {
        var qid = id.slice(5);
        var quiz = w.quiz || {};
        var q = (quiz.questions || []).find(function (x) { return x.id === qid; }) || (quiz.bonus && quiz.bonus.id === qid ? quiz.bonus : null);
        return '<a class="tile" href="' + wHref("practice/quiz") + '"><h3>Quiz: ' + az.escapeHtml(qid) + "</h3><p>" + (q ? az.escapeHtml(q.prompt).slice(0, 140) : "") + '</p><div class="meta">Opens the quiz</div></a>';
      }
      if (id.indexOf("challenge-") === 0) {
        var cid = id.slice(10);
        var c = az.challengeById(cid);
        return '<a class="tile" href="' + wHref("challenges/" + cid) + '"><h3>' + az.escapeHtml(c ? c.hook : cid) + "</h3><p>Challenge to retry</p></a>";
      }
      var pr = az.practiceById(id);
      var topic = pr ? az.topicById(pr.topicId) : null;
      return '<a class="tile" href="' + wHref("practice/" + id) + '"><h3>' + az.escapeHtml(topic ? topic.title : id) + "</h3><p>Check question to retry</p></a>";
    }).join("");
    main.innerHTML = '<p class="kicker">Practice · Week ' + w.number + '</p><h1 class="page-title">Retry missed items</h1><p class="lede">These are questions from this week that you missed or only partly got. After a correct retry, they drop off this list.</p><div class="cards">' + items + "</div>";
  }

  function renderChallengesHub() {
    var w = week();
    az.setActiveNav("challenges");
    az.crumbs(courseCrumbs([{ label: "Challenges" }]));
    var s = az.getState();
    var list = challengesOf(w);
    var traps = list.filter(function (c) { return c.kind === "trap"; });
    var portals = list.filter(function (c) { return c.kind === "portal"; });
    function tile(c) {
      var done = s.challenges[c.id] && s.challenges[c.id].result;
      return '<a class="tile" href="' + wHref("challenges/" + c.id) + '"><span class="kind kind-' + c.kind + '">' + az.escapeHtml(c.title) + "</span><h3>" + az.escapeHtml(c.hook) + "</h3>" +
        (done ? '<div class="meta done-flag">' + (done === "correct" ? "Cleared" : "Try again") + "</div>" : '<div class="meta">Not tried yet</div>') + "</a>";
    }
    main.innerHTML =
      '<p class="kicker">Challenges · Week ' + w.number + "</p>" +
      '<h1 class="page-title">Spot the trap. Then think like you\'re in the portal.</h1>' +
      '<p class="lede">Every card is grounded in Week ' + w.number + " lesson text — no extra Azure facts invented for the game.</p>" +
      "<h2 class=\"page-title\" style=\"font-size:1.35rem\">Exam traps</h2>" +
      '<div class="challenge-grid">' + traps.map(tile).join("") + "</div>" +
      "<h2 class=\"page-title\" style=\"font-size:1.35rem;margin-top:28px\">What would you do in the portal?</h2>" +
      '<div class="challenge-grid">' + portals.map(tile).join("") + "</div>";
  }

  function renderChallenge(id) {
    var c = az.challengeById(id);
    if (!c) { renderChallengesHub(); return; }
    az.setActiveNav("challenges");
    az.crumbs(courseCrumbs([{ href: wHref("challenges"), label: "Challenges" }, { label: c.hook }]));
    var rec = az.getState().challenges[c.id];
    var list = challengesOf(week());
    var idx = list.findIndex(function (x) { return x.id === id; });
    var next = list[idx + 1];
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
        (az.topicById(c.topicId) ? '<a class="btn ghost" href="' + wHref("learn/" + c.topicId) + '?focus=exam-trap">Review the concept</a>' : "") + "</div>";
    }
    html += "</div>";
    html += '<nav class="pager"><a href="' + wHref("challenges") + '"><span>All challenges</span><strong>Traps &amp; portal scenarios</strong></a>' +
      (next ? '<a class="next" href="' + wHref("challenges/" + next.id) + '"><span>Next</span><strong>' + az.escapeHtml(next.hook) + "</strong></a>" : "") + "</nav>";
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
    var w = week();
    az.setActiveNav("lab");
    az.crumbs(courseCrumbs([{ label: "Lab" }]));
    if (w.lab && w.lab.steps && w.lab.steps.length) {
      var s = az.getState();
      var done = w.lab.steps.filter(function (st) { return s.lab[st.id]; }).length;
      var steps = w.lab.steps.map(function (st, i) {
        var on = !!s.lab[st.id];
        return '<label class="check-item card' + (on ? " is-done" : "") + '">' +
          '<input type="checkbox" data-lab="' + st.id + '"' + (on ? " checked" : "") + ">" +
          "<div><h3>" + (i + 1) + ". " + az.escapeHtml(st.title) + "</h3><p>" + az.escapeHtml(st.detail) + "</p>" +
          (st.href ? '<p><a href="' + st.href + '" target="_blank" rel="noopener noreferrer">' + az.escapeHtml(st.hrefLabel) + "</a></p>" : "") +
          "</div></label>";
      }).join("");
      var stuck = (w.lab.stuck || []).map(function (item) {
        return "<details><summary>" + az.escapeHtml(item.title) + "</summary><div class=\"prose\" style=\"margin-top:10px\">" + az.md(item.text) + "</div></details>";
      }).join("");
      main.innerHTML =
        '<p class="kicker">Hands-on · Week ' + w.number + "</p>" +
        '<h1 class="page-title">' + az.escapeHtml(w.lab.title) + "</h1>" +
        '<div class="prose lede">' + az.md(w.lab.intro) + "</div>" +
        '<p class="stat" style="display:inline-block;margin-bottom:16px"><strong>' + done + "/" + w.lab.steps.length + "</strong> steps ticked · " + az.escapeHtml(w.lab.timeNote || "") + "</p>" +
        '<div class="checklist">' + steps + "</div>" +
        (stuck ? '<section class="stuck"><h2 class="page-title" style="font-size:1.35rem">' + az.escapeHtml(w.lab.stuckTitle || "If you get stuck") + "</h2>" +
        "<p class=\"lede\">Signup problems stay here, off the main path.</p>" + stuck + "</section>" : "") +
        (az.officeById("lab") && az.weekOfOffice("lab") === w ? '<p style="margin-top:20px"><a class="btn" href="' + wHref("office/lab") + '">See the original lab conversation</a></p>' : "");
      main.querySelectorAll("[data-lab]").forEach(function (box) {
        box.addEventListener("change", function () {
          az.getState().lab[box.getAttribute("data-lab")] = box.checked;
          az.saveState();
          renderLab();
        });
      });
      return;
    }
    var note = w.labNote || {};
    main.innerHTML =
      '<p class="kicker">Hands-on · Week ' + w.number + "</p>" +
      '<h1 class="page-title">' + az.escapeHtml(note.title || ("Week " + w.number + " lab")) + "</h1>" +
      '<div class="prose lede">' + az.md(note.intro || "The original course site does not include a lab page for this week.") + "</div>" +
      (note.text ? '<section class="block card deeper"><div class="label">From the lesson</div><div class="body prose">' + az.md(note.text) + "</div></section>" : "") +
      '<p class="lede" style="margin-top:16px">There is no full lab checklist here, because the original lesson did not publish one.</p>';
  }

  function renderOffice(id) {
    var w = week();
    az.setActiveNav("office");
    var thread = id ? az.officeById(id) : null;
    if (thread && az.weekOfOffice(id) && az.weekOfOffice(id).id !== w.id) {
      az.setActiveWeek(az.weekOfOffice(id));
      w = week();
    }
    az.crumbs(courseCrumbs([{ href: wHref("office"), label: "Office hours" }, { label: thread ? thread.title : "All threads" }]));
    if (!thread) {
      var cards = officeOf(w).map(function (o) {
        return '<a class="tile" href="' + wHref("office/" + o.topicId) + '"><h3>' + az.escapeHtml(o.title) + "</h3><p>" + o.messages.length + " messages in the original chat</p></a>";
      }).join("");
      var note = w.number === 1
        ? "This is the verbatim instructor and learner conversation. It is not the lesson. Use Learn and Practice as the default path — including the original quiz mark of 8.5/10, which is someone else's score."
        : "This is the verbatim instructor and learner conversation for Week " + w.number + ". It is not the lesson. Use Learn and Practice as the default path.";
      main.innerHTML = '<p class="kicker">Optional archive · Week ' + w.number + '</p><h1 class="page-title">Office hours</h1>' +
        '<div class="office-note">' + az.escapeHtml(note) + "</div>" +
        '<div class="cards">' + cards + "</div>";
      return;
    }
    var turns = thread.messages.map(function (m) {
      return '<section class="turn card ' + m.role + '"><div class="who">' + (m.role === "learner" ? "Learner" : "Instructor") + "</div>" +
        '<div class="when">' + az.escapeHtml(m.time) + "</div><div class=\"prose\">" + az.md(m.markdown) + "</div></section>";
    }).join("");
    main.innerHTML = '<p class="kicker">Office hours · Week ' + w.number + '</p><h1 class="page-title">' + az.escapeHtml(thread.title) + "</h1>" +
      '<div class="office-note">Original chat, word for word. Answers are visible here on purpose — this is the archive, not Practice.</div>' +
      '<div class="thread">' + turns + "</div>" +
      '<p style="margin-top:18px"><a class="btn" href="' + wHref("office") + '">All office hours threads</a></p>';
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
    function add(title, kind, href, text, topicId, week) {
      items.push({
        title: title,
        kind: kind,
        href: href,
        topicId: topicId || "",
        week: week ? ("Week " + week.number) : "",
        hay: (title + " " + kind + " " + (week ? ("week " + week.number + " " + week.title + " ") : "") + (text || "")).toLowerCase()
      });
    }
    (az.allWeeks() || []).forEach(function (w) {
      var base = "#/week/" + w.number + "/";
      (w.topics || []).forEach(function (topic) {
        add(topic.title, "Concept", base + "learn/" + topic.id, [topic.short, topic.definition, topic.analogy, topic.az900, topic.az104, topic.deeper].join(" "), topic.id, w);
        if (topic.examTrap) add("Exam trap: " + topic.examTrap.title, "Exam trap", base + "learn/" + topic.id + "?focus=exam-trap", topic.examTrap.text, topic.id, w);
      });
      (w.practice || []).forEach(function (q) {
        var topic = az.topicById(q.topicId);
        add((topic ? topic.title + " — " : "") + q.title, "Practice", base + "practice/" + q.id, q.prompt + " " + (q.lookingFor || "") + " " + (q.feedback || ""), q.topicId, w);
      });
      if (w.quiz) {
        (w.quiz.questions || []).forEach(function (q, i) {
          add("Week " + w.number + " quiz question " + (i + 1), "Quiz", base + "practice/quiz", q.prompt + " " + (q.official || ""), "", w);
        });
        if (w.quiz.bonus) add("Week " + w.number + " quiz bonus", "Quiz", base + "practice/quiz", w.quiz.bonus.prompt + " " + w.quiz.bonus.official, "", w);
      }
      (w.challenges || []).forEach(function (c) {
        add(c.hook, c.kind === "portal" ? "Portal scenario" : "Exam trap", base + "challenges/" + c.id, c.body + " " + (c.reveal || ""), c.topicId, w);
      });
      if (w.lab && w.lab.steps) {
        add(w.lab.title, "Lab", base + "lab", w.lab.intro + " " + w.lab.steps.map(function (s) { return s.title + " " + s.detail; }).join(" "), "", w);
        (w.lab.stuck || []).forEach(function (s) {
          add("Lab help: " + s.title, "Lab", base + "lab", s.text, "", w);
        });
      }
      if (w.labNote) {
        add(w.labNote.title || ("Week " + w.number + " lab"), "Lab", base + "lab", (w.labNote.intro || "") + " " + (w.labNote.text || ""), "", w);
      }
      (w.officeHours || []).forEach(function (o) {
        var text = o.messages.map(function (m) { return m.markdown; }).join(" ");
        add(o.title, "Office hours", base + "office/" + o.topicId, text, o.topicId, w);
      });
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
      .slice(0, 16)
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
      status.textContent = q ? (hits.length ? hits.length + " results" : "No matches") : "Type to search all weeks";
      results.innerHTML = hits.map(function (h) {
        return '<li><a href="' + h.href + '"><span class="kind-tag">' + az.escapeHtml((h.week ? h.week + " · " : "") + h.kind) + "</span><strong>" + az.escapeHtml(h.title) + "</strong></a></li>";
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
    var weekNum = null;
    var rest = p.slice();
    if (p[0] === "week" && p[1]) {
      weekNum = Number(p[1]);
      rest = p.slice(2);
    }
    var mode = rest[0] || (weekNum ? "week-home" : "home");
    if (!weekNum) {
      if (mode === "learn" && rest[1] && az.weekOfTopic(rest[1])) weekNum = az.weekOfTopic(rest[1]).number;
      else if (mode === "practice" && rest[1] && rest[1] !== "quiz" && rest[1] !== "review" && az.weekOfPractice(rest[1])) weekNum = az.weekOfPractice(rest[1]).number;
      else if (mode === "challenges" && rest[1] && az.weekOfChallenge(rest[1])) weekNum = az.weekOfChallenge(rest[1]).number;
      else if (mode === "office" && rest[1] && az.weekOfOffice(rest[1])) weekNum = az.weekOfOffice(rest[1]).number;
      else if (mode === "learn" || mode === "practice" || mode === "challenges" || mode === "lab" || mode === "office") weekNum = 1;
    }
    var w = weekNum ? az.weekByNumber(weekNum) : (az.activeWeek() || az.weekByNumber(1));
    if (w) {
      az.setActiveWeek(w);
      if (az.syncWeekNav) az.syncWeekNav(w);
    }
    if (mode === "home" && !p.length) {
      if (az.syncWeekNav) az.syncWeekNav(az.activeWeek() || az.weekByNumber(1));
      document.querySelectorAll("[data-week]").forEach(function (el) { el.classList.remove("is-on"); });
      document.querySelectorAll("[data-nav-href]").forEach(function (el) {
        var tail = el.getAttribute("data-nav-href");
        if (tail === "" || tail === "home") el.setAttribute("href", "#/");
      });
      az.renderHome();
    }
    else if (mode === "search") {
      az.renderHome();
      setTimeout(function () { openSearch(r.params.get("q") || ""); }, 0);
    }
    else if (mode === "week-home") az.renderWeekHome();
    else if (mode === "learn") az.renderLearn(rest[1] || ((w.topics || [])[0] || {}).id);
    else if (mode === "practice" && rest[1] === "quiz") az.renderQuiz();
    else if (mode === "practice" && rest[1] === "review") az.renderReview();
    else if (mode === "practice" && rest[1]) az.renderCheck(rest[1]);
    else if (mode === "practice") az.renderPracticeHub();
    else if (mode === "challenges" && rest[1]) az.renderChallenge(rest[1]);
    else if (mode === "challenges") az.renderChallengesHub();
    else if (mode === "lab") az.renderLab();
    else if (mode === "office") az.renderOffice(rest[1]);
    else az.renderHome();
    if (mode === "home" && !p.length) document.title = "Azure Study · AZ-900 + AZ-104";
    else if (w) document.title = "Week " + w.number + " · " + w.title + " · Azure Study";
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
