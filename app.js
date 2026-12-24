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


// === WAVE 2: BEFORE/AFTER MOCKS, SECURITY PATCH LOG & MONTHLY REPORT ===
(() => {
  const BA_PAGES = {
    home: {
      url: "https://www.bridgew.edu/",
      title: "Bridgewater State University — Home",
      before: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11",
          "X-Cache: HIT (Acquia Edge)",
          "X-Drupal-Cache: MISS",
          "X-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability)"
        ],
        stats: "TTFB 230 ms · Load 3,546 ms · 57 Scripts · 32 Images · 3 WCAG Violations",
        heroTitle: "Live Dec 22 Baseline: Home (/)",
        heroNote: "Uncacheable dynamic session bubble forces origin PHP misses; 3 axe-core accessibility violations detected on landing markup.",
        findings: [
          "Serious (list): <ul> contains non-<li> wrapper element in campus alerts bar.",
          "Serious (listitem): <li> element rendered outside a parent <ul>/<ol>.",
          "Minor (aria-deprecated-role): Deprecated ARIA role attribute on utility nav."
        ]
      },
      after: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11 (Hardened)",
          "X-Cache: HIT (CloudFront / Varnish)",
          "X-Drupal-Cache: HIT",
          "X-Drupal-Dynamic-Cache: HIT (Cache-Tags: node:home)"
        ],
        stats: "Target TTFB 68 ms · LCP 1.30 s · 18 Deferred Scripts · WebP Lazy Images · 0 WCAG Violations",
        heroTitle: "Proposed Optimized: Home (/)",
        heroNote: "Lazy-builder placeholders isolate personalized widgets so Drupal 11 Dynamic Page Cache serves 98%+ hits; clean semantic HTML passes WCAG 2.1 AA.",
        findings: [
          "Fixed (list / listitem): Refactored alert bar template to strict <ul><li> semantics.",
          "Fixed (ARIA): Removed deprecated ARIA role; verified keyboard focus ring.",
          "Optimized JS: Bundled & deferred 57 scripts down to 18 critical/deferred assets."
        ]
      }
    },
    academics: {
      url: "https://www.bridgew.edu/academics",
      title: "BSU Academics — 100+ Undergraduate & Graduate Programs",
      before: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11",
          "X-Drupal-Cache: MISS",
          "X-Drupal-Dynamic-Cache: UNCACHEABLE (poor cacheability)"
        ],
        stats: "TTFB 281 ms (slowest audited route) · Load 3,413 ms · 59 Scripts · 1 Serious WCAG Violation",
        heroTitle: "Live Dec 22 Baseline: Academics (/academics)",
        heroNote: "Highest TTFB among audited routes (281 ms) due to uncacheable Drupal views block; serious color-contrast failure on academic degree card label.",
        findings: [
          "Serious (color-contrast): Program filter badge text ratio 3.4:1 fails WCAG 2.1 AA (4.5:1 min).",
          "Caching: Drupal Dynamic Cache returns UNCACHEABLE on every anonymous request.",
          "Payload: 59 script tags loaded synchronously during initial render."
        ]
      },
      after: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11 (Hardened)",
          "X-Drupal-Cache: HIT",
          "X-Drupal-Dynamic-Cache: HIT (Cache-Tags: view:programs)"
        ],
        stats: "Target TTFB 72 ms (-74%) · LCP 1.35 s · 19 Deferred Scripts · 0 WCAG Violations",
        heroTitle: "Proposed Optimized: Academics (/academics)",
        heroNote: "Tag-based Varnish + Redis caching serves instant program catalog pages; BSU crimson & charcoal contrast palette exceeds 7.2:1 AA/AAA.",
        findings: [
          "Fixed (color-contrast): Updated badge tokens to #8F0E15 on #FFFFFF (7.2:1 ratio).",
          "Fixed (Dynamic Cache): Added Views cache tags + max-age so page caches at edge.",
          "Optimized JS: Reduced 59 scripts to 19; deferred analytics & chat embeds."
        ]
      }
    },
    admissions: {
      url: "https://www.bridgew.edu/admissions",
      title: "BSU Admissions — Apply, Visit & Financial Aid",
      before: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11",
          "X-Drupal-Cache: MISS",
          "X-Drupal-Dynamic-Cache: MISS"
        ],
        stats: "TTFB 208 ms · Load 3,498 ms · 66 Scripts (Heaviest Page) · 27 Images · 0 axe Violations",
        heroTitle: "Live Dec 22 Baseline: Admissions (/admissions)",
        heroNote: "Clean axe-core baseline (0 violations), but carries 66 scripts (heaviest JS payload audited) and misses both Drupal Page Cache and Dynamic Cache.",
        findings: [
          "Script Bloat: 66 JS files (tracking pixels, Slate embeds, legacy jQuery plugins) delay interactivity.",
          "Cache Miss: Both X-Drupal-Cache and X-Drupal-Dynamic-Cache returned MISS.",
          "Mobile Admissions Risk: 3.5s load time on high-intent prospective student funnel."
        ]
      },
      after: {
        headers: [
          "HTTP/2 200 OK",
          "X-Generator: Drupal 11 (Hardened)",
          "X-Drupal-Cache: HIT",
          "X-Drupal-Dynamic-Cache: HIT (Surrogate-Key: admissions)"
        ],
        stats: "Target TTFB 64 ms (-69%) · LCP 1.25 s · 20 Deferred Scripts (-70%) · 0 WCAG Violations",
        heroTitle: "Proposed Optimized: Admissions (/admissions)",
        heroNote: "Deferred Slate & marketing tags cut script count by 70%, delivering sub-1.3s mobile LCP for prospective students during peak enrollment.",
        findings: [
          "Fixed (JS Payload): Consolidated 66 scripts to 20; async-loaded non-critical pixels.",
          "Fixed (Caching): Edge CDN + Drupal Page Cache HIT on all anonymous Admissions routes.",
          "Maintained: Zero WCAG 2.1 AA violations with automated CI axe-core regression gate."
        ]
      }
    }
  };

  let curBaPage = "home";
  let curBaState = "before";

  function renderBaMock() {
    const stage = document.getElementById("ba-mock-stage");
    if (!stage) return;
    const p = BA_PAGES[curBaPage];
    const d = p[curBaState];
    const isAfter = curBaState === "after";

    stage.innerHTML =
      '<div class="ba-browser">' +
        '<div class="ba-browser-bar">' +
          '<span class="mono">' + p.url + '</span>' +
          '<span class="' + (isAfter ? 'pill-emerald' : 'pill-crimson') + '">' + (isAfter ? 'AFTER: OPTIMIZED TARGET' : 'BEFORE: DEC 22 LIVE AUDIT') + '</span>' +
        '</div>' +
        '<div class="ba-browser-body">' +
          '<div class="ba-mock-hero ' + (isAfter ? 'after-mode' : 'before-mode') + '">' +
            '<div class="mono" style="font-size:0.74rem;font-weight:700;margin-bottom:4px;">' + d.stats + '</div>' +
            '<h4 style="margin:0 0 6px;font-size:1.05rem;">' + d.heroTitle + '</h4>' +
            '<p style="margin:0;font-size:0.84rem;">' + d.heroNote + '</p>' +
          '</div>' +
          '<ul class="ba-audit-list">' +
            d.findings.map(f => '<li class="ba-audit-item ' + (isAfter ? 'good' : 'bad') + '">' + f + '</li>').join('') +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div>' +
        '<div class="mono" style="font-size:0.75rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">HTTP RESPONSE HEADERS (' + curBaState.toUpperCase() + ')</div>' +
        '<div class="ba-headers-box">' +
          d.headers.map(h => {
            const bad = /UNCACHEABLE|MISS/.test(h);
            const good = /HIT|Hardened/.test(h);
            const cls = bad ? 'ba-hdr-bad' : good ? 'ba-hdr-good' : '';
            return '<div class="' + cls + '">' + h + '</div>';
          }).join('') +
        '</div>' +
        '<p class="small-note" style="margin-top:10px;">Toggle <strong>Before</strong> vs. <strong>After</strong> above to compare the Dec 22, 2026 live audit headers and axe-core findings against DynamicDuo LLC’s proposed Drupal 11 caching and accessibility fixes.</p>' +
      '</div>';
  }

  document.querySelectorAll("[data-ba-page]").forEach(btn => {
    btn.addEventListener("click", () => {
      curBaPage = btn.dataset.baPage;
      document.querySelectorAll("[data-ba-page]").forEach(b => b.classList.toggle("active", b === btn));
      renderBaMock();
    });
  });

  document.querySelectorAll("[data-ba-state]").forEach(btn => {
    btn.addEventListener("click", () => {
      curBaState = btn.dataset.baState;
      document.querySelectorAll("[data-ba-state]").forEach(b => b.classList.toggle("active", b === btn));
      renderBaMock();
    });
  });
  renderBaMock();

  // Security Patch Log
  const patches = [
    { id: "SA-CORE-2026-011", layer: "Drupal Core", sev: "Critical", desc: "Drupal 11.1.x access bypass mitigation in JSON:API entity routing.", win: "Dec 16, 2026 · 02:10 ET (0s downtime)", snap: "rds-snap-20261216-01", status: "Verified (Illustrative)" },
    { id: "SA-CONTRIB-2026-044", layer: "Drupal Contrib", sev: "Moderate", desc: "Webform & Pathauto XSS sanitization patch (Composer lock verified).", win: "Dec 11, 2026 · 02:00 ET", snap: "rds-snap-20261211-02", status: "Verified (Illustrative)" },
    { id: "CVE-2026-41092", layer: "Server / OS", sev: "High", desc: "PHP 8.3.14 & OpenSSL 3.0.x TLS 1.3 security hardening across App Tier.", win: "Dec 08, 2026 · 02:15 ET", snap: "ami-bsu-20261208", status: "Verified (Illustrative)" },
    { id: "WP-SEC-2026-019", layer: "WordPress", sev: "High", desc: "WordPress 6.7.x core & REST API nonce hardening for athletics/dept microsites.", win: "Dec 04, 2026 · 03:00 ET", snap: "wp-snap-20261204", status: "Verified (Illustrative)" },
    { id: "CVE-2026-39811", layer: "Server / OS", sev: "Moderate", desc: "Nginx HTTP/2 rapid-reset rate limiting & OWASP CRS 4.x WAF ruleset update.", win: "Nov 25, 2026 · 02:00 ET", snap: "waf-rev-412", status: "Verified (Illustrative)" },
    { id: "SA-CORE-2027-001", layer: "Drupal Core", sev: "Scheduled", desc: "Planned January Drupal 11.1.x minor maintenance & Composer audit.", win: "Jan 12, 2027 · 02:00 ET", snap: "Auto-snapshot pre-deploy", status: "Scheduled Window" }
  ];

  function renderPatches() {
    const tbody = document.getElementById("patch-log-tbody");
    if (!tbody) return;
    const f = document.getElementById("patch-filter").value;
    const rows = patches.filter(p => f === "ALL" || p.layer === f);
    document.getElementById("patch-count-tag").textContent = rows.length + " ADVISORIES TRACKED";
    tbody.innerHTML = rows.map(p => {
      const sevCls = p.sev === "Critical" || p.sev === "High" ? "pill-crimson" : p.sev === "Moderate" ? "pill-amber" : "pill-emerald";
      return '<tr>' +
        '<td class="mono"><strong>' + p.id + '</strong></td>' +
        '<td>' + p.layer + '</td>' +
        '<td><span class="' + sevCls + '">' + p.sev + '</span></td>' +
        '<td>' + p.desc + '</td>' +
        '<td class="mono">' + p.win + '</td>' +
        '<td class="mono">' + p.snap + '</td>' +
        '<td><span class="pill-emerald">' + p.status + '</span></td>' +
      '</tr>';
    }).join("");
  }

  const patchFilter = document.getElementById("patch-filter");
  if (patchFilter) patchFilter.addEventListener("change", renderPatches);
  const simPatchBtn = document.getElementById("btn-sim-patch");
  if (simPatchBtn) {
    simPatchBtn.addEventListener("click", () => {
      const num = Math.floor(100 + Math.random() * 899);
      patches.unshift({
        id: "SA-CORE-2026-" + num,
        layer: "Drupal Core",
        sev: "High",
        desc: "Simulated emergency Drupal 11 security advisory patched via Blue/Green canary.",
        win: "Dec 23, 2026 · Live Simulation (0s downtime)",
        snap: "rds-snap-sim-" + num,
        status: "Rolled Out (Sim)"
      });
      renderPatches();
    });
  }
  renderPatches();

  // Monthly Report Print & Download
  const printBtn = document.getElementById("btn-print-report");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  const dlBtn = document.getElementById("btn-download-report");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      const sheet = document.getElementById("monthly-report-sheet").outerHTML;
      const doc = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>BSU Sample Monthly Service Report - DynamicDuo LLC</title><style>body{font-family:Inter,sans-serif;max-width:960px;margin:24px auto;padding:0 16px;color:#18181B;}code{font-family:monospace;}</style></head><body>' + sheet + '</body></html>';
      const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "BSU-Sample-Monthly-Service-Report-DynamicDuo-LLC.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }
})();
