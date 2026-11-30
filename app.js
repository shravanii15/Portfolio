(function () {
  "use strict";

  /* ---------- 0. Evidence map: every marked claim points to its source ---------- */
  var AL = "https://github.com/shravanii15/AlignED";
  var EV = {
    etl:     { n: 1,  kind: "internal", claim: "3 hours to 20 minutes",
               text: "NIC internship, 2024. Automated Python/SQL ETL across 5 source databases and 120K+ records. It ran on an internal government system, so there is no public artifact. I can walk through the design in an interview.", links: [] },
    savings: { n: 2,  kind: "internal", claim: "$31,360 a year",
               text: "Emeritus College analysis, 2026, on private membership data, so the figures cannot be published. The feedback strip near the top of this page is from college leadership.", links: [["See the project write-up", "#work"]] },
    gaps:    { n: 3,  kind: "public", claim: "170 significant skill gaps",
               text: "Two-proportion and Fisher's exact tests with Benjamini-Hochberg correction, across 13 programs and 1,660 postings. A script regenerates every quoted number and fails if one no longer matches.",
               links: [["Evaluation report", AL + "/blob/main/docs/EVALUATION.md"], ["Live app", "https://aligned-shravanikulkarni.streamlit.app"]] },
    f1:      { n: 4,  kind: "public", claim: "Keyword 0.311 vs LLM 0.198 F1",
               text: "50 held-out items labeled before either method ran. Keyword F1 0.311 (95% interval 0.234 to 0.377), LLM 0.198 (0.125 to 0.270). The protocol and frozen code hashes are in the repo.",
               links: [["Evaluation report", AL + "/blob/main/docs/EVALUATION.md"], ["Held-out protocol", AL + "/tree/main/data/heldout"]] },
    tests:   { n: 5,  kind: "public", claim: "300+ automated tests",
               text: "A pytest suite that runs in CI on every push. It collects more than 300 tests (320 as of November 2026).",
               links: [["Tests folder", AL + "/tree/main/tests"], ["CI runs", AL + "/actions"]] },
    checks:  { n: 6,  kind: "public", claim: "13 data-contract checks, 40 of 503 tickers",
               text: "The pipeline runs 13 checks per run. They found 40 of 503 S&P 500 tickers missing from one source's snapshot. On the latest report 2 of the 13 checks fail, because of real issues in the source data.",
               links: [["Repository", "https://github.com/shravanii15/financial-data-etl-pipeline"]] },
    aw:      { n: 7,  kind: "public", claim: "$24.9M revenue, 25.2K orders",
               text: "A Power BI report on Microsoft's AdventureWorks sample dataset (a fictional bike retailer), so these are sample figures, not a real company's.",
               links: [["Repository", "https://github.com/shravanii15/Adventureworks-powerbi-dashboard"]] },
    latency: { n: 8,  kind: "internal", claim: "57% faster queries",
               text: "Median query latency across 15+ production Power BI reports, 4.2s to 1.8s, measured during my NIC internship. Internal system, no public artifact.", links: [] },
    trends:  { n: 9,  kind: "public", claim: "0 of 67 demand trends survived",
               text: "9 of 67 skill trends looked significant on a raw p-value. None survived multiple-comparison correction, so the app labels them early hints.",
               links: [["Evaluation report", AL + "/blob/main/docs/EVALUATION.md"]] },
    rag:     { n: 10, kind: "internal", claim: "RAG assistant (Jigyasa)",
               text: "Co-built at NIC with Llama 3, LlamaIndex and Hugging Face embeddings, served through a Django REST API. Internal system, no public artifact.", links: [] },
    pii:     { n: 11, kind: "internal", claim: "Zero stored PII",
               text: "A client-side analytics app that works on hashed IDs, so it stores no personal data. Built on private Emeritus College data, so it cannot be shown here.", links: [] },
    kpis:    { n: 12, kind: "internal", claim: "One KPI view for 3 departments",
               text: "Conflicting metric logic across 3 NIC departments resolved into one definition set. Internal, described in interviews.", links: [] },
    risk:    { n: 13, kind: "internal", claim: "Deadline-risk score",
               text: "Prioritizes caption and transcript requests by time to due date, media length and vendor history. Built at SAILS on private accommodation data, so it cannot be shown.", links: [] },
    linkage: { n: 14, kind: "public", claim: "Linkage robustness experiment",
               text: "A controlled experiment on synthetic data: 400 identities, 5 trials per corruption level, two linkage strategies. The results file and the code are in the repository.",
               links: [["Repository", "https://github.com/shravanii15/Emeritus-membership-analytics"]] }
  };

  function evBtn(key) {
    if (!EV[key]) return "";
    return '<sup class="evs"><button type="button" class="ev" data-ev="' + key + '" aria-label="Show the source for this claim"></button></sup>';
  }
  function labelMarkers(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll(".ev[data-ev]"), function (b) {
      var e = EV[b.getAttribute("data-ev")];
      if (!e) return;
      b.textContent = e.n;
      b.classList.add(e.kind === "public" ? "ev-pub" : "ev-int");
    });
  }

  /* popover */
  var pop = document.getElementById("evPop");
  var popFor = null;
  function closePop() { if (pop) { pop.hidden = true; } if (popFor) { popFor.setAttribute("aria-expanded", "false"); popFor = null; } }
  function openPop(btn) {
    var key = btn.getAttribute("data-ev"), e = EV[key];
    if (!e || !pop) return;
    if (popFor === btn) { closePop(); return; }
    closePop();
    var links = e.links.map(function (l) {
      var ext = /^https?:/.test(l[1]);
      return '<a href="' + l[1] + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(l[0]) + (ext ? " &rarr;" : "") + "</a>";
    }).join("");
    pop.innerHTML =
      '<p class="ev-pop-top"><span class="ev-pop-n">' + e.n + '</span><span class="ev-badge ' + (e.kind === "public" ? "pub" : "int") + '">' +
      (e.kind === "public" ? "Public: you can check it" : "Internal: private system") + "</span></p>" +
      "<p class=\"ev-pop-claim\">" + esc(e.claim) + "</p><p class=\"ev-pop-text\">" + esc(e.text) + "</p>" +
      (links ? '<p class="ev-pop-links">' + links + "</p>" : "");
    pop.hidden = false;
    var r = btn.getBoundingClientRect(), pw = Math.min(340, window.innerWidth - 24);
    pop.style.width = pw + "px";
    var left = Math.max(12, Math.min(window.scrollX + r.left - 8, window.scrollX + window.innerWidth - pw - 12));
    pop.style.left = left + "px";
    pop.style.top = (window.scrollY + r.bottom + 8) + "px";
    btn.setAttribute("aria-expanded", "true");
    popFor = btn;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".ev") : null;
    if (b) { e.preventDefault(); openPop(b); return; }
    if (pop && !pop.hidden && !(pop.contains(e.target))) closePop();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  /* ---------- 1. Role lens ("View as") ---------- */
  var LENSES = {
    all: null, // default: keep the HTML as written
    data: {
      pitch: "I turn messy data into analysis people can trust, and I report where it stops being trustworthy.",
      proof: [
        ["170 gaps", "Skill gaps tested with z-tests, Fisher's exact test and FDR control (AlignED)", "gaps"],
        ["57% faster", "Median Power BI query latency, 4.2s to 1.8s, across 15+ reports (NIC)", "latency"],
        ["0 of 67", "Demand trends that survived multiple-comparison correction, reported as such (AlignED)", "trends"]
      ],
      start: [["AlignED statistical design", "#work"], ["Financial data pipeline", "#projects"], ["AdventureWorks report", "#projects"]]
    },
    fde: {
      pitch: "I scope ambiguous asks with the people who will use the result, then build and ship the system.",
      proof: [
        ["RAG + API", "Co-built Jigyasa: Llama 3, LlamaIndex, served through a Django REST API (NIC)", "rag"],
        ["Zero PII", "Client-side analytics app for non-technical staff, running on hashed IDs (ASU)", "pii"],
        ["3 departments", "Conflicting KPI logic resolved into one definition set (NIC)", "kpis"]
      ],
      start: [["How I work", "#how"], ["AlignED API and CI", "#work"], ["Emeritus College app", "#work"]]
    },
    ops: {
      pitch: "I turn manual workflows into measured, automated ones that leadership can run on.",
      proof: [
        ["3 h → 20 min", "Manual reporting workflow automated across 5 databases (NIC)", "etl"],
        ["$31,360 / yr", "Policy change quantified for decision makers (ASU)", "savings"],
        ["Risk score", "Deadline-risk prioritization so at-risk accommodation requests escalate early (SAILS)", "risk"]
      ],
      start: [["AlignED product brief", "notes/aligned-product-brief.html"], ["SAILS experience", "#experience"], ["Emeritus College app", "#work"]]
    }
  };

  var pitchEl = document.getElementById("pitch");
  var proofEl = document.getElementById("proof");
  var startEl = document.getElementById("startHere");
  var lensBtns = Array.prototype.slice.call(document.querySelectorAll("[data-lens]"));
  var defaults = pitchEl && proofEl ? { pitch: pitchEl.textContent, proof: proofEl.innerHTML } : null;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function setLens(key, updateUrl) {
    if (!defaults || !(key in LENSES)) key = "all";
    var cfg = LENSES[key];
    pitchEl.textContent = cfg ? cfg.pitch : defaults.pitch;
    proofEl.innerHTML = cfg
      ? cfg.proof.map(function (p) { return "<div><dt>" + esc(p[0]) + (p[2] ? evBtn(p[2]) : "") + "</dt><dd>" + esc(p[1]) + "</dd></div>"; }).join("")
      : defaults.proof;
    if (startEl) {
      if (cfg) {
        startEl.innerHTML = "<span>Start here</span>" + cfg.start.map(function (s) { return '<a href="' + s[1] + '">' + esc(s[0]) + " &rarr;</a>"; }).join("");
        startEl.hidden = false;
      } else { startEl.hidden = true; startEl.innerHTML = ""; }
    }
    labelMarkers(proofEl);
    lensBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lens") === key ? "true" : "false"); });
    if (updateUrl) {
      try {
        var u = new URL(window.location.href);
        if (key === "all") u.searchParams.delete("view"); else u.searchParams.set("view", key);
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    }
  }

  lensBtns.forEach(function (b) {
    b.addEventListener("click", function () { setLens(b.getAttribute("data-lens"), true); });
  });
  try { setLens(new URL(window.location.href).searchParams.get("view") || "all", false); } catch (e) {}

  /* ---------- 2. "The result flipped" chart ---------- */
  var flip = document.getElementById("flip");
  if (flip) {
    var SETS = {
      dev: {
        rows: [["Keyword baseline", 0.364, null], ["LLM + embeddings", 0.426, null]],
        note: "On the 104 items I used while building, the LLM method led (F1 0.426 vs 0.364). Its similarity cutoff was tuned on these same items, so this result is optimistic. No intervals are reported for this set."
      },
      held: {
        rows: [["Keyword baseline", 0.311, [0.234, 0.377]], ["LLM + embeddings", 0.198, [0.125, 0.270]]],
        note: "On 50 fresh items, labeled before either method ran, the order reversed (F1 0.311 vs 0.198). The 95% interval for the difference, -0.177 to -0.046, excludes zero. I shipped the keyword method. Whiskers show 95% intervals."
      }
    };
    var MAX = 0.5;
    var rowsEl = document.getElementById("flipRows");
    var noteEl = document.getElementById("flipNote");
    var segBtns = Array.prototype.slice.call(flip.querySelectorAll("[data-set]"));

    function pct(v) { return (v / MAX * 100).toFixed(2) + "%"; }

    function build() {
      rowsEl.innerHTML = "";
      for (var i = 0; i < 2; i++) {
        var row = document.createElement("div");
        row.className = "bar-row";
        row.innerHTML =
          '<span class="bar-label"></span>' +
          '<div class="track"><div class="fill"></div><div class="ci" hidden></div></div>' +
          '<span class="bar-val"></span>';
        rowsEl.appendChild(row);
      }
    }

    function render(key) {
      var set = SETS[key];
      var winner = set.rows[0][1] > set.rows[1][1] ? 0 : 1;
      Array.prototype.forEach.call(rowsEl.children, function (row, i) {
        var d = set.rows[i];
        row.querySelector(".bar-label").textContent = d[0];
        row.querySelector(".bar-val").textContent = d[1].toFixed(3);
        var fill = row.querySelector(".fill");
        fill.style.width = pct(d[1]);
        fill.classList.toggle("win", i === winner);
        var ci = row.querySelector(".ci");
        if (d[2]) {
          ci.hidden = false;
          ci.style.left = pct(d[2][0]);
          ci.style.width = pct(d[2][1] - d[2][0]);
          ci.setAttribute("title", "95% interval " + d[2][0].toFixed(3) + " to " + d[2][1].toFixed(3));
        } else { ci.hidden = true; }
      });
      noteEl.textContent = set.note;
      segBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-set") === key ? "true" : "false"); });
    }

    build();
    render("dev");
    segBtns.forEach(function (b) { b.addEventListener("click", function () { render(b.getAttribute("data-set")); }); });
  }

  /* ---------- 3. Live pipeline status (GitHub Actions) ---------- */
  var statusEl = document.getElementById("status");
  if (statusEl) {
    var API = "https://api.github.com/repos/shravanii15/AlignED/actions/workflows/";
    var CACHE_KEY = "aligned-status-v1";

    function ago(iso) {
      var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
      if (s < 3600) return Math.max(1, Math.round(s / 60)) + " min ago";
      if (s < 86400) return Math.round(s / 3600) + " h ago";
      var d = Math.round(s / 86400);
      return d + (d === 1 ? " day ago" : " days ago");
    }

    function latest(file) {
      return fetch(API + file + "/runs?per_page=1&status=completed", { headers: { Accept: "application/vnd.github+json" } })
        .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function (j) {
          var run = j.workflow_runs && j.workflow_runs[0];
          if (!run) throw new Error("no runs");
          return { ok: run.conclusion === "success", at: run.updated_at };
        });
    }

    function show(data) {
      var ing = data.ingest, ci = data.tests;
      var stale = (Date.now() - new Date(ing.at).getTime()) > 3 * 86400 * 1000;
      var healthy = ing.ok && ci.ok && !stale;
      statusEl.classList.toggle("warn", !healthy);
      statusEl.querySelector(".status-text").innerHTML =
        "<strong>" + (healthy ? "Pipeline live" : "Pipeline status") + "</strong>" +
        " &middot; daily ingestion " + (ing.ok ? "succeeded " : "last run failed ") + ago(ing.at) +
        " &middot; CI tests " + (ci.ok ? "passing" : "failing");
      statusEl.hidden = false;
    }

    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
    if (cached && Date.now() - cached.t < 10 * 60 * 1000) {
      show(cached.d);
    } else {
      Promise.all([latest("fetch_adzuna.yml"), latest("run_tests.yml")])
        .then(function (r) {
          var d = { ingest: r[0], tests: r[1] };
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
          show(d);
        })
        .catch(function () { /* stay hidden: never show a guess */ });
    }
  }

  /* ---------- 4. Highlight the current section in the nav ---------- */
  if ("IntersectionObserver" in window) {
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll("header nav a[href^='#']"), function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) io.observe(s); });
  }

  /* ---------- 5. Gentle reveal on scroll + count-up (skipped for reduced motion) ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    var targets = document.querySelectorAll(".case,.card,.principle,.job,.note-card,.panel,.proof>div,.contact-card");
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rio.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    Array.prototype.forEach.call(targets, function (el) { el.classList.add("reveal"); rio.observe(el); });

    var counters = document.querySelectorAll("[data-count]");
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, end = parseFloat(el.getAttribute("data-count")), pre = el.getAttribute("data-prefix") || "";
        var t0 = null, dur = 900;
        function step(ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + Math.round(end * e).toLocaleString("en-US");
          if (p < 1) requestAnimationFrame(step); else el.textContent = pre + end.toLocaleString("en-US");
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
  }

  /* ---------- 6. Inline demo player ---------- */
  var dlg = document.getElementById("demoDialog");
  if (dlg && typeof dlg.showModal === "function") {
    var frame = dlg.querySelector("iframe");
    function openDemo(e) { e.preventDefault(); frame.src = frame.getAttribute("data-src"); dlg.showModal(); }
    function closeDemo() { if (dlg.open) dlg.close(); }
    Array.prototype.forEach.call(document.querySelectorAll("[data-demo]"), function (a) { a.addEventListener("click", openDemo); });
    dlg.querySelector(".demo-close").addEventListener("click", closeDemo);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDemo(); });
    dlg.addEventListener("close", function () { frame.removeAttribute("src"); });
  }

  /* ---------- 7. Drag-the-typo-rate slider (data from the linkage experiment) ---------- */
  labelMarkers(document);
  var range = document.getElementById("typoRange");
  if (range) {
    var LEVELS = [0, 5, 10, 15, 20, 30, 40, 50];
    var REC_A = [1.0, 0.4345, 0.187, 0.0775, 0.0205, 0.003, 0.0, 0.0005];
    var REC_B = [1.0, 0.7845, 0.584, 0.4, 0.282, 0.092, 0.024, 0.003];
    var dA = document.getElementById("dotsA"), dB = document.getElementById("dotsB");
    function mkDots(el) { var h = ""; for (var i = 0; i < 100; i++) h += "<i></i>"; el.innerHTML = h; }
    mkDots(dA); mkDots(dB);
    function paint(el, n) {
      var d = el.children;
      for (var i = 0; i < d.length; i++) d[i].className = i < n ? "on" : "";
    }
    function update() {
      var i = parseInt(range.value, 10);
      var a = Math.round(REC_A[i] * 100), b = Math.round(REC_B[i] * 100);
      paint(dA, a); paint(dB, b);
      document.getElementById("numA").textContent = a;
      document.getElementById("numB").textContent = b;
      document.getElementById("typoOut").textContent = LEVELS[i] + "%";
      range.setAttribute("aria-valuetext", LEVELS[i] + "% typo rate: exact match links " + a + " of 100, similarity match links " + b + " of 100");
      dA.setAttribute("aria-label", "Exact matching links " + a + " of 100");
      dB.setAttribute("aria-label", "Similarity matching links " + b + " of 100");
    }
    range.addEventListener("input", update);
    update();
  }
})();
