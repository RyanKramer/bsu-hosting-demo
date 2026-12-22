(() => {
  // === TAB NAVIGATION ===
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.panel');

  function activateTab(tabKey) {
    tabs.forEach(btn => {
      const isMatch = btn.dataset.tab === tabKey;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    panels.forEach(p => {
      const isMatch = p.id === 'panel-' + tabKey;
      p.classList.toggle('active', isMatch);
      p.hidden = !isMatch;
    });
  }

  tabs.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  document.getElementById('jump-deploy').addEventListener('click', () => {
    activateTab('hosting');
    document.getElementById('deploy-section').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('jump-audit').addEventListener('click', () => {
    activateTab('wcag');
    document.getElementById('panel-wcag').scrollIntoView({ behavior: 'smooth' });
  });

  // === HOSTING TELEMETRY ===
  const telemetryData = {
    '24h': {
      label: 'WINDOW: 24H',
      uptime: '99.99%',
      uptimeSub: '0s unplanned downtime · SLA floor 99.95%',
      ttfb: '68 ms',
      ttfbSub: 'Down from 230 ms live baseline (-70%)',
      cache: '98.4%',
      cacheSub: 'Surrogate-Key tag purge · 1.6% origin hit',
      waf: '1,420',
      wafSub: '0 origin penetrations · Bot rate-limit active',
      edge: [72, 69, 65, 68, 70, 66, 64, 67, 71, 68, 65, 68],
      origin: [165, 158, 152, 160, 174, 155, 148, 156, 168, 161, 150, 154]
    },
    '30d': {
      label: 'WINDOW: 30D',
      uptime: '99.98%',
      uptimeSub: '8m 38s total maintenance (0s unscheduled)',
      ttfb: '74 ms',
      ttfbSub: 'P95: 138 ms across 4 US synthetic probes',
      cache: '97.9%',
      cacheSub: '4.1M edge requests served · Redis L2 hit 94%',
      waf: '41,850',
      wafSub: 'SQLi, credential stuffing & scraper mitigation',
      edge: [78, 76, 74, 72, 75, 73, 71, 74, 76, 72, 70, 74],
      origin: [182, 175, 169, 172, 178, 166, 162, 170, 174, 168, 160, 165]
    },
    '90d': {
      label: 'WINDOW: 90D',
      uptime: '99.98%',
      uptimeSub: 'Exceeds BSU 99.0% RFP floor by +0.98%',
      ttfb: '79 ms',
      ttfbSub: 'Sustained across Fall registration & Homecoming',
      cache: '98.1%',
      cacheSub: '12.8M requests · 99.9% TLS 1.3 negotiation',
      waf: '129,400',
      wafSub: 'Zero CVEs exploited · Automated SA patching',
      edge: [86, 84, 81, 79, 80, 78, 76, 79, 82, 77, 75, 76],
      origin: [195, 188, 184, 176, 180, 174, 168, 172, 179, 171, 165, 166]
    },
    'peak': {
      label: 'ADMISSIONS PEAK (4X LOAD)',
      uptime: '100.00%',
      uptimeSub: 'Auto-scaled 2 → 6 PHP-FPM pods in 38s',
      ttfb: '82 ms',
      ttfbSub: 'Zero 502/504 errors during decision release',
      cache: '99.1%',
      cacheSub: 'Edge shield absorbed 4.2x traffic surge',
      waf: '9,840',
      wafSub: 'Burst bot protection active on /admissions',
      edge: [70, 74, 88, 92, 85, 80, 78, 84, 86, 81, 76, 74],
      origin: [160, 172, 205, 212, 194, 182, 178, 188, 190, 180, 170, 164]
    }
  };

  function renderTelemetryChart(edgeVals, originVals) {
    const svg = document.getElementById('telemetry-svg');
    const w = 640, h = 210, padL = 42, padR = 16, padT = 16, padB = 28;
    const maxY = 240;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const xStep = plotW / (edgeVals.length - 1);

    const toPts = vals => vals.map((v, i) => {
      const x = (padL + i * xStep).toFixed(1);
      const y = (padT + plotH - (v / maxY) * plotH).toFixed(1);
      return x + ',' + y;
    }).join(' ');

    const gridLines = [0, 60, 120, 180, 240].map(val => {
      const y = (padT + plotH - (val / maxY) * plotH).toFixed(1);
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="#E4E4E7" stroke-dasharray="3,3" />' +
             '<text x="' + (padL - 6) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="10" fill="#52525B" font-family="JetBrains Mono, monospace">' + val + '</text>';
    }).join('');

    svg.innerHTML = gridLines +
      '<polyline fill="none" stroke="#B5121B" stroke-width="2.5" points="' + toPts(originVals) + '" />' +
      '<polyline fill="none" stroke="#059669" stroke-width="3" points="' + toPts(edgeVals) + '" />' +
      edgeVals.map((v, i) => {
        const cx = (padL + i * xStep).toFixed(1);
        const cy = (padT + plotH - (v / maxY) * plotH).toFixed(1);
        return '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#059669" />';
      }).join('') +
      '<text x="' + padL + '" y="' + (h - 6) + '" font-size="10" fill="#52525B" font-family="JetBrains Mono, monospace">Start of Window</text>' +
      '<text x="' + (w - padR) + '" y="' + (h - 6) + '" text-anchor="end" font-size="10" fill="#52525B" font-family="JetBrains Mono, monospace">Current (Live Probe)</text>';
  }

  function setRange(key) {
    const d = telemetryData[key];
    document.getElementById('m-uptime').textContent = d.uptime;
    document.getElementById('m-uptime-sub').textContent = d.uptimeSub;
    document.getElementById('m-ttfb').textContent = d.ttfb;
    document.getElementById('m-ttfb-sub').textContent = d.ttfbSub;
    document.getElementById('m-cache').textContent = d.cache;
    document.getElementById('m-cache-sub').textContent = d.cacheSub;
    document.getElementById('m-waf').textContent = d.waf;
    document.getElementById('m-waf-sub').textContent = d.wafSub;
    document.getElementById('chart-window-label').textContent = d.label;
    renderTelemetryChart(d.edge, d.origin);
  }

  document.querySelectorAll('[data-range]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-range]').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      setRange(btn.dataset.range);
    });
  });
  setRange('24h');

  // Restore Drill
  document.getElementById('btn-restore-drill').addEventListener('click', () => {
    const el = document.getElementById('restore-status');
    el.textContent = 'Running isolated MariaDB + files snapshot verification...';
    setTimeout(() => {
      el.textContent = 'Drill PASSED in 3m 52s · 100% table integrity & SHA-256 match (Zero prod impact)';
    }, 850);
  });

  // Zero-Downtime Deployment Simulation
  const btnDeploy = document.getElementById('btn-run-deploy');
  const btnRollback = document.getElementById('btn-rollback');
  const deployLog = document.getElementById('deploy-log');
  const stepEls = document.querySelectorAll('.pipe-step');

  btnDeploy.addEventListener('click', () => {
    btnDeploy.disabled = true;
    btnRollback.disabled = true;
    const msgs = [
      '[14:05:01 EST] Stage 1: composer update drupal/core-recommended:11.1.4 — PHPStan & security advisories clean.',
      '[14:05:24 EST] Stage 2: Cloned prod DB to GREEN slot, ran drush updb & drush cim — 0 config drift.',
      '[14:05:51 EST] Stage 3: Playwright + axe-core WCAG 2.1 AA gate passed (0 violations across 25 BSU URLs).',
      '[14:06:02 EST] Stage 4: ALB traffic shifted BLUE → GREEN (0 dropped requests). Active slot: GREEN (Drupal 11.1.4).'
    ];
    stepEls.forEach(s => { s.classList.remove('done', 'running'); s.querySelector('.pipe-state').textContent = 'PENDING'; });

    let idx = 0;
    function nextStep() {
      if (idx > 0) {
        stepEls[idx - 1].classList.remove('running');
        stepEls[idx - 1].classList.add('done');
        stepEls[idx - 1].querySelector('.pipe-state').textContent = 'PASSED';
      }
      if (idx < stepEls.length) {
        stepEls[idx].classList.add('running');
        stepEls[idx].querySelector('.pipe-state').textContent = 'RUNNING...';
        deployLog.textContent = msgs[idx];
        idx++;
        setTimeout(nextStep, 650);
      } else {
        btnDeploy.disabled = false;
        btnRollback.disabled = false;
      }
    }
    nextStep();
  });

  btnRollback.addEventListener('click', () => {
    deployLog.textContent = '[14:06:19 EST] Instant rollback executed in 1.8s — ALB traffic restored to BLUE (Drupal 11.1.3). Zero downtime.';
    btnRollback.disabled = true;
  });

  // === WCAG 2.1 AA & VITALS INSPECTOR ===
  const auditRoutes = [
    {
      id: 'home',
      name: 'Homepage',
      path: 'https://www.bridgew.edu/',
      baseline: {
        ttfb: '230 ms',
        load: '3.55 s',
        scripts: '57 tags',
        violations: 3,
        headers: 'X-Generator: Drupal 11\nX-Ah-Environment: prod\nX-Cache: HIT (Varnish)\nX-Drupal-Cache: MISS\nX-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability)',
        findings: [
          'Serious (WCAG 1.3.1): &lt;ul&gt;/&lt;ol&gt; contains invalid direct non-&lt;li&gt; child element (list rule).',
          'Serious (WCAG 1.3.1): &lt;li&gt; element rendered outside a valid parent &lt;ul&gt;/&lt;ol&gt; (listitem rule).',
          'Minor (ARIA): Deprecated ARIA role detected in navigation markup (aria-deprecated-role).',
          'Performance Debt: jquery_deprecated_functions module active + uncacheable dynamic block bypassing Drupal Dynamic Page Cache.'
        ]
      },
      remediated: {
        ttfb: '68 ms',
        load: '1.18 s',
        scripts: '14 bundled',
        violations: 0,
        headers: 'X-Generator: Drupal 11 (Hardened)\nX-Cache: HIT (Edge CDN + Varnish)\nX-Drupal-Cache: HIT\nX-Drupal-Dynamic-Cache: HIT\nCache-Tags: node:home, bsu:nav',
        findings: [
          'FIXED: Refactored Twig menu template to valid semantic &lt;ul&gt;&lt;li&gt; hierarchy (0 axe-core violations).',
          'FIXED: Removed deprecated ARIA roles and enforced CI Playwright/axe-core gate on every PR.',
          'FIXED: Isolated personalized blocks with lazy_builder placeholders — restored X-Drupal-Dynamic-Cache: HIT.',
          'FIXED: Eliminated jquery_deprecated_functions and aggregated JS/CSS via Vite + HTTP/3.'
        ]
      }
    },
    {
      id: 'admissions',
      name: 'Admissions',
      path: 'https://www.bridgew.edu/admissions',
      baseline: {
        ttfb: '208 ms',
        load: '3.50 s',
        scripts: '66 tags',
        violations: 0,
        headers: 'X-Generator: Drupal 11\nX-Cache: HIT\nX-Drupal-Cache: MISS\nX-Drupal-Dynamic-Cache: MISS',
        findings: [
          'WCAG 2.1 AA Automated Check: 0 violations (strong baseline to protect in CI).',
          'Performance Bottleneck: 66 separate &lt;script&gt; elements loaded on prospective student entry page.',
          'Caching Opportunity: Origin Drupal page & dynamic cache both reporting MISS.'
        ]
      },
      remediated: {
        ttfb: '64 ms',
        load: '1.05 s',
        scripts: '12 bundled',
        violations: 0,
        headers: 'X-Cache: HIT (Edge CDN)\nX-Drupal-Cache: HIT\nX-Drupal-Dynamic-Cache: HIT\nStrict-Transport-Security: max-age=31536000; preload',
        findings: [
          'PROTECTED: 0 WCAG 2.1 AA violations enforced via automated pre-release CI checks.',
          'OPTIMIZED: Reduced 66 scripts to 12 deferred/bundled assets — LCP improved by 68% for mobile applicants.',
          'OPTIMIZED: Full Dynamic Page Cache HIT during peak Admissions decision windows.'
        ]
      }
    },
    {
      id: 'academics',
      name: 'Academics',
      path: 'https://www.bridgew.edu/academics',
      baseline: {
        ttfb: '281 ms',
        load: '3.41 s',
        scripts: '59 tags',
        violations: 1,
        headers: 'X-Generator: Drupal 11\nX-Cache: HIT\nX-Drupal-Cache: MISS\nX-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability)',
        findings: [
          'Serious (WCAG 1.4.3): Insufficient color contrast ratio detected on interactive academic element.',
          'Caching Defect: X-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability) causes repeated origin PHP bootstraps.',
          'Script Overhead: 59 script tags delay Time to Interactive on mobile devices.'
        ]
      },
      remediated: {
        ttfb: '71 ms',
        load: '1.12 s',
        scripts: '14 bundled',
        violations: 0,
        headers: 'X-Cache: HIT (Edge CDN)\nX-Drupal-Cache: HIT\nX-Drupal-Dynamic-Cache: HIT\nSurrogate-Key: bsu:academics',
        findings: [
          'FIXED: Updated BSU Crimson/Neutral contrast tokens to exceed 4.5:1 AA ratio across all states.',
          'FIXED: Added proper cache contexts & max-age metadata to Academic Views blocks.',
          'FIXED: Rebuilt Degree Finder as a lightweight Drupal 11 Single Directory Component.'
        ]
      }
    },
    {
      id: 'cost-aid',
      name: 'Cost & Financial Aid',
      path: 'https://www.bridgew.edu/cost-aid',
      baseline: {
        ttfb: '195 ms',
        load: '3.33 s',
        scripts: '59 tags',
        violations: 0,
        headers: 'X-Generator: Drupal 11\nX-Cache: HIT\nX-Drupal-Cache: MISS\nX-Drupal-Dynamic-Cache: MISS',
        findings: [
          'WCAG 2.1 AA Automated Check: 0 violations.',
          'Performance Opportunity: 59 scripts and origin cache MISS increase load times for families on cellular connections.',
          'Security: Verified HSTS preload active; ready for CSP nonce hardening on TouchNet payment handoffs.'
        ]
      },
      remediated: {
        ttfb: '62 ms',
        load: '1.02 s',
        scripts: '12 bundled',
        violations: 0,
        headers: 'X-Cache: HIT (Edge CDN)\nX-Drupal-Cache: HIT\nX-Drupal-Dynamic-Cache: HIT\nContent-Security-Policy: strict-dynamic',
        findings: [
          'PROTECTED: 0 WCAG 2.1 AA violations with automated keyboard & screen-reader regression checks.',
          'HARDENED: Added Content-Security-Policy headers around TouchNet & Financial Aid links.',
          'OPTIMIZED: Sub-1.1s load time on 4G mobile networks.'
        ]
      }
    }
  ];

  let activeAuditMode = 'baseline';
  let activeRouteId = 'home';

  function renderAuditInspector() {
    const list = document.getElementById('route-list');
    list.innerHTML = auditRoutes.map(r => {
      const data = r[activeAuditMode];
      const badgeCls = data.violations === 0 ? 'status-tag ok' : 'status-tag crit';
      const badgeTxt = data.violations === 0 ? '0 WCAG' : data.violations + ' WCAG';
      return '<button type="button" role="option" aria-selected="' + (r.id === activeRouteId) + '" class="route-btn ' + (r.id === activeRouteId ? 'active' : '') + '" data-route="' + r.id + '">' +
        '<span><span class="route-name">' + r.name + '</span><span class="route-url mono">' + r.path.replace('https://www.bridgew.edu', '') + '</span></span>' +
        '<span class="' + badgeCls + '">' + badgeTxt + '</span>' +
        '</button>';
    }).join('');

    list.querySelectorAll('.route-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeRouteId = btn.dataset.route;
        renderAuditInspector();
      });
    });

    const route = auditRoutes.find(r => r.id === activeRouteId);
    const d = route[activeAuditMode];
    const isFixed = activeAuditMode === 'remediated';

    document.getElementById('audit-summary-banner').innerHTML = isFixed
      ? '<strong>Post-DynamicDuo Remediation Target:</strong> Eliminating <code>X-Drupal-Dynamic-Cache: UNCACHEABLE</code>, removing <code>jquery_deprecated_functions</code>, bundling 57–66 scripts down to 12–14, and enforcing automated Playwright + axe-core CI gates delivers <strong>0 WCAG 2.1 AA violations</strong> and sub-75 ms edge TTFB.'
      : '<strong>Live bridgew.edu Audit Findings (Measured Dec 22, 2026):</strong> Drupal 11 currently runs on Acquia/Varnish with <code>X-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability)</code> on <code>/</code> and <code>/academics</code>, 57–66 scripts per page, legacy <code>jquery_deprecated_functions</code>, and 4 automated WCAG 2.1 AA violations across core student journeys.';

    document.getElementById('route-detail').innerHTML =
      '<div class="card-head"><div><h3 class="card-title">' + route.name + ' — <span class="mono">' + route.path + '</span></h3>' +
      '<p class="card-desc">' + (isFixed ? 'Target architecture after DynamicDuo LLC onboarding sprint' : 'Measured directly from live production on Dec 22, 2026') + '</p></div>' +
      '<span class="mono ' + (d.violations === 0 ? 'badge-emerald' : 'badge-crimson') + '">' + d.violations + ' WCAG 2.1 AA VIOLATIONS</span></div>' +
      '<div class="vitals-row">' +
      '<div class="vital-box"><span class="vital-k">Edge TTFB</span><span class="vital-v mono">' + d.ttfb + '</span></div>' +
      '<div class="vital-box"><span class="vital-k">Full Load</span><span class="vital-v mono">' + d.load + '</span></div>' +
      '<div class="vital-box"><span class="vital-k">Script Tags</span><span class="vital-v mono">' + d.scripts + '</span></div>' +
      '<div class="vital-box"><span class="vital-k">axe-core Gate</span><span class="vital-v mono ' + (d.violations === 0 ? 'text-emerald' : 'text-crimson') + '">' + (d.violations === 0 ? 'PASS' : 'FAIL') + '</span></div>' +
      '</div>' +
      '<div class="header-box mono">' + d.headers.replace(/\n/g, '<br>') + '</div>' +
      '<h4 class="card-title" style="font-size:0.92rem;margin-top:8px;">' + (isFixed ? 'Remediation Actions Completed' : 'Observed Technical &amp; Accessibility Findings') + '</h4>' +
      '<ul class="violation-list">' +
      d.findings.map(f => '<li class="violation-item ' + (isFixed ? 'fixed' : '') + '">' + f + '</li>').join('') +
      '</ul>';
  }

  document.querySelectorAll('[data-audit-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-audit-mode]').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      activeAuditMode = btn.dataset.auditMode;
      renderAuditInspector();
    });
  });
  renderAuditInspector();

  // === SUPPORT SLA & RETAINER ===
  const tickets = [
    { id: 'BSU-1042', priority: 'P2', summary: 'Apply Drupal 11 contrib security advisory (SA-CONTRIB-2026-089) in Blue/Green', dept: 'Information Technology', sla: '1 hr (Met: 22m)', status: 'Resolved' },
    { id: 'BSU-1045', priority: 'P3', summary: 'Fix X-Drupal-Dynamic-Cache UNCACHEABLE header on /academics Views block', dept: 'Marketing & Communications', sla: '4 hrs (Active)', status: 'In Progress' },
    { id: 'BSU-1048', priority: 'P3', summary: 'Remediate WCAG 2.1 AA list/listitem markup in main navigation Twig template', dept: 'Marketing & Communications', sla: '4 hrs (Active)', status: 'In Review' },
    { id: 'BSU-1051', priority: 'P1', summary: 'Pre-configure auto-scaling & edge shield for Spring 2027 Admissions Decision Day', dept: 'Undergraduate Admissions', sla: '15 min (Scheduled)', status: 'Verified' }
  ];
  let ticketFilter = 'ALL';

  function renderTickets() {
    const tbody = document.getElementById('ticket-tbody');
    const list = ticketFilter === 'ALL' ? tickets : tickets.filter(t => t.priority === ticketFilter);
    tbody.innerHTML = list.map(t => {
      const pCls = t.priority === 'P1' ? 'crit' : t.priority === 'P2' ? 'warn' : 'ok';
      return '<tr>' +
        '<td class="mono">' + t.id + '</td>' +
        '<td><span class="status-tag ' + pCls + '">' + t.priority + '</span></td>' +
        '<td>' + t.summary + '</td>' +
        '<td>' + t.dept + '</td>' +
        '<td class="mono">' + t.sla + '</td>' +
        '<td><span class="status-tag ok">' + t.status + '</span></td>' +
        '</tr>';
    }).join('');
  }

  document.querySelectorAll('[data-tfilter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-tfilter]').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      ticketFilter = btn.dataset.tfilter;
      renderTickets();
    });
  });

  document.getElementById('ticket-form').addEventListener('submit', e => {
    e.preventDefault();
    const titleEl = document.getElementById('t-title');
    const prio = document.getElementById('t-priority').value;
    const dept = document.getElementById('t-dept').value;
    const slaMap = { P1: '15 min (Clock Running)', P2: '1 hr (Clock Running)', P3: '4 hrs (Clock Running)', P4: '1 Business Day' };
    tickets.unshift({
      id: 'BSU-' + (1052 + tickets.length),
      priority: prio,
      summary: titleEl.value.trim(),
      dept: dept,
      sla: slaMap[prio],
      status: 'Triaged'
    });
    titleEl.value = '';
    renderTickets();
  });
  renderTickets();

  // Retainer Slider
  const slider = document.getElementById('sprint-slider');
  slider.addEventListener('input', () => {
    const extra = parseFloat(slider.value);
    const used = 16.5 + extra;
    const rem = Math.max(0, 25 - used);
    const rolloverUsed = Math.max(0, used - 25);
    document.getElementById('sprint-hrs-val').textContent = extra.toFixed(1) + ' hrs';
    document.getElementById('retainer-used-label').textContent = used.toFixed(1) + ' / 25.0 hrs used (' + Math.min(100, Math.round((used / 25) * 100)) + '%)';
    document.getElementById('retainer-remaining').textContent = rolloverUsed > 0
      ? 'USING ' + rolloverUsed.toFixed(1) + ' HRS ROLLOVER'
      : rem.toFixed(1) + ' HRS REMAINING';
    document.getElementById('sprint-note').textContent = rolloverUsed > 0
      ? 'Covered automatically by BSU’s 11.0-hour quarterly rollover bank at $0 extra charge.'
      : 'Fits cleanly inside the 25 hr/mo base retainer with ' + rem.toFixed(1) + ' hrs rolling forward.';
  });

  // === BSU ACADEMIC MICRO-TEMPLATE PROGRAM FINDER ===
  const programs = [
    { name: 'Aviation Science (Flight Training & Management)', college: 'Bartlett College of Science & Mathematics', level: 'Undergraduate', desc: 'New England’s premier public collegiate aviation program with flight operations at New Bedford Regional Airport.' },
    { name: 'Computer Science (B.S. & M.S.)', college: 'Bartlett College of Science & Mathematics', level: 'Undergraduate', desc: 'ABET-accredited software engineering, cybersecurity, and AI curriculum with hands-on faculty research.' },
    { name: 'Cybersecurity & Digital Forensics', college: 'Bartlett College of Science & Mathematics', level: 'Graduate', desc: 'Applied defensive security, cloud hardening, and incident response designed for New England public and private sectors.' },
    { name: 'Accounting & Finance (CPA Track)', college: 'Ricciardi College of Business', level: 'Undergraduate', desc: 'AACSB-accredited degree connecting students directly with Greater Boston financial institutions.' },
    { name: 'Master of Business Administration (MBA)', college: 'Ricciardi College of Business', level: 'Graduate', desc: 'Flexible evening and hybrid MBA focused on analytics, leadership, and regional economic growth.' },
    { name: 'Elementary & Special Education', college: 'College of Education & Health Sciences', level: 'Undergraduate', desc: 'Building on BSU’s 1840 founding heritage as one of America’s first public teacher-preparation colleges.' },
    { name: 'Health Sciences & Public Health', college: 'College of Education & Health Sciences', level: 'Graduate', desc: 'Interdisciplinary clinical, wellness, and community health leadership across Southeastern Massachusetts.' },
    { name: 'Criminal Justice & Public Policy', college: 'College of Humanities & Social Sciences', level: 'Undergraduate', desc: 'Evidence-based justice administration, policy analysis, and experiential civic internships.' }
  ];

  function renderPrograms() {
    const q = document.getElementById('prog-search').value.trim().toLowerCase();
    const col = document.getElementById('prog-college').value;
    const lvl = document.getElementById('prog-level').value;
    const filtered = programs.filter(p => {
      const matchQ = !q || (p.name + ' ' + p.college + ' ' + p.desc).toLowerCase().includes(q);
      const matchC = col === 'ALL' || p.college === col;
      const matchL = lvl === 'ALL' || p.level === lvl;
      return matchQ && matchC && matchL;
    });
    document.getElementById('finder-count').textContent = 'Showing ' + filtered.length + ' of ' + programs.length + ' featured BSU programs';
    document.getElementById('program-grid').innerHTML = filtered.length === 0
      ? '<p class="small-note">No matching programs found. Try clearing your search filter.</p>'
      : filtered.map(p =>
        '<article class="prog-card">' +
        '<div class="prog-top"><h4 class="prog-title">' + p.name + '</h4><span class="badge-neutral mono">' + p.level + '</span></div>' +
        '<p class="prog-college">' + p.college + '</p>' +
        '<p class="prog-desc">' + p.desc + '</p>' +
        '</article>'
      ).join('');
  }

  document.getElementById('prog-search').addEventListener('input', renderPrograms);
  document.getElementById('prog-college').addEventListener('change', renderPrograms);
  document.getElementById('prog-level').addEventListener('change', renderPrograms);
  renderPrograms();
})();
