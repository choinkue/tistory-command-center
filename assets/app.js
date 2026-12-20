/* ==========================================================================
   티스토리 2블로그 수익화 전략 대시보드 — app.js
   모든 수치는 dashboard_data.json 하나에서 읽는다. (데이터 분리 구조)
   클로드 코드가 JSON만 덮어쓰면 대시보드가 자동 최신화된다.
   ========================================================================== */
(() => {
  'use strict';

  const state = {
    data: null,
    account: 'health',
    screen: 'funnel',
    focus: { health: null, invest: null },
    accentRgb: '46,230,197'
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (n) => (typeof n === 'number' ? (Number.isInteger(n) ? n.toLocaleString('ko-KR') : n.toLocaleString('ko-KR', { maximumFractionDigits: 2 })) : n);
  const STAGE_STATUS = { ok: '양호', warn: '주의', bad: '위험' };
  const DAY = 86400000;

  /* ---------------------------------------------------------------- boot */
  async function boot() {
    try {
      const res = await fetch('dashboard_data.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' — dashboard_data.json');
      state.data = await res.json();
      $('#loading').hidden = true;
      $('#app').hidden = false;
      init();
    } catch (err) {
      $('#loading').hidden = true;
      $('#error').hidden = false;
      $('#error-detail').textContent = String((err && err.message) || err);
    }
  }

  function init() {
    applyMeta();
    bindEvents();
    initCanvas();
    renderAll();
    updateCountdown();
    setInterval(updateCountdown, 60000);
    window.addEventListener('resize', syncTabsIndicator);
    // first screen bars
    requestAnimationFrame(() => animateBars($('#screen-funnel')));
  }

  /* ---------------------------------------------------------------- meta */
  function applyMeta() {
    const m = state.data.meta;
    document.title = m.title + ' — 3D Command Center';
    $('#page-title').textContent = m.title;
    $('#data-date').textContent = '데이터 ' + m.dataAsOf + ' · 갱신 ' + m.updatedAt.slice(5, 16).replace('T', ' ');
    $('#version-chip').textContent = 'v' + m.version;
    $('#repo-link').href = m.repo;
    $('#footer-repo').href = m.repo;
    $('#footer-pages').href = m.pagesUrl;
    $('#footer-updated').textContent = '마지막 갱신 ' + m.updatedAt.replace('T', ' ').slice(0, 16) + ' KST · 작성 ' + m.author;
    $('#footer-principle').textContent = m.principle;
    $('#source-list').innerHTML = m.sources.map((s) => `<li><b>${esc(s.label)}</b><code>${esc(s.path)}</code>${esc(s.note)}</li>`).join('');
  }

  /* ---------------------------------------------------------------- events */
  function bindEvents() {
    $$('.account-card').forEach((card) => {
      card.addEventListener('click', () => setAccount(card.dataset.account));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAccount(card.dataset.account); }
      });
    });

    // 3D tilt on the active account card (desktop only)
    const stage = $('#account-stage');
    stage.addEventListener('pointermove', (e) => {
      if (window.innerWidth <= 860) return;
      const card = $('.account-card.is-active');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (Math.abs(px) > 0.72 || Math.abs(py) > 0.72) return;
      card.style.transform = `rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translateZ(60px) scale(1.01)`;
      card.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
    stage.addEventListener('pointerleave', () => {
      const card = $('.account-card.is-active');
      if (card) { card.style.transform = ''; card.style.removeProperty('--mx'); card.style.removeProperty('--my'); }
    });

    // tabs
    $$('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => activateScreen(btn.dataset.screen));
    });

    // funnel delegates
    $('#funnel-list').addEventListener('click', (e) => {
      const item = e.target.closest('.funnel-item');
      if (item) focusStage(Number(item.dataset.n));
    });
    $('#funnel-3d').addEventListener('click', (e) => {
      const ring = e.target.closest('.ring');
      if (ring) focusStage(Number(ring.dataset.n));
    });

    // copy buttons (delegated)
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.copy-btn');
      if (!btn) return;
      const text = btn.dataset.copy || '';
      const done = () => { const old = btn.textContent; btn.textContent = '복사됨 ✓'; setTimeout(() => (btn.textContent = old), 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      else fallbackCopy(text, done);
    });
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (_) { /* noop */ }
    document.body.removeChild(ta);
  }

  /* ---------------------------------------------------------------- state changes */
  function setAccount(key) {
    if (!state.data || !state.data.accounts[key] || state.account === key) return;
    state.account = key;
    renderAll();
  }

  function activateScreen(name) {
    if (state.screen === name) return;
    state.screen = name;
    document.body.dataset.screen = name;
    $$('.tab-btn').forEach((t) => {
      const on = t.dataset.screen === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.dataset.screen === name));
    syncTabsIndicator();
    requestAnimationFrame(() => animateBars($('#screen-' + name)));
  }

  function syncTabsIndicator() {
    const btn = $('.tab-btn.is-active');
    const ind = $('#tab-indicator');
    if (!btn || !ind) return;
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
  }

  function animateBars(root) {
    if (!root) return;
    requestAnimationFrame(() => {
      $$('[data-w]', root).forEach((el) => { el.style.width = el.dataset.w + '%'; });
      $$('[data-h]', root).forEach((el) => { el.style.height = el.dataset.h + 'px'; });
    });
  }

  /* ---------------------------------------------------------------- render all */
  function renderAll() {
    if (!state.data) return;
    state.accentRgb = state.account === 'invest' ? '255,184,77' : '46,230,197';
    document.body.dataset.account = state.account;
    const acc = state.data.accounts[state.account];
    if (!state.focus[state.account]) {
      const bn = acc.funnel.find((s) => s.bottleneck) || acc.funnel[0];
      state.focus[state.account] = bn.n;
    }
    renderCards();
    renderHero(acc);
    renderKPI(acc);
    renderFunnel(acc);
    renderApproval(acc);
    renderSilo();
    renderPatterns();
    renderBenchmark();
    renderFeed();
    syncTabsIndicator();
    animateBars($('#screen-' + state.screen));
  }

  /* ---------------------------------------------------------------- hero / cards */
  function renderCards() {
    const order = state.data.accountOrder;
    order.forEach((key) => {
      const acc = state.data.accounts[key];
      const card = $('#card-' + key);
      if (!card) return;
      const on = key === state.account;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-pressed', String(on));
      card.style.transform = '';
      $('#card-' + key + '-badge').textContent = key === 'health' ? '🩺' : '🪙';
      $('#card-' + key + '-state').textContent = key === 'health' ? '거절 유지 · 재신청 대기' : '애드센스 준비됨 · 공격 수익화';
      $('#card-' + key + '-stats').innerHTML = acc.heroStats.map((h) => `
        <div class="card-stat">
          <div class="cs-label">${esc(h.label)}</div>
          <div class="cs-value">${esc(h.value)}<span class="cs-unit">${esc(h.unit)}</span></div>
        </div>`).join('');
      $('#card-' + key + '-status').textContent = acc.statusLine;
    });
  }

  function renderHero(acc) {
    $('#hero-verdict').innerHTML = `<b class="grad-text">${esc(acc.name)}</b> · ${esc(acc.verdict)} — <span style="color:var(--faint)">${esc(acc.url.replace('https://', ''))}</span>`;
  }

  function updateCountdown() {
    if (!state.data) return;
    const kd = state.data.keyDates.find((k) => k.label.includes('점검')) || state.data.keyDates[0];
    const target = new Date(kd.date).getTime();
    const now = Date.now();
    const days = Math.max(0, Math.ceil((target - now) / DAY));
    $('#cd-days').textContent = days > 0 ? 'D-' + days : 'D-DAY';
    $('#cd-label').textContent = kd.date.slice(0, 10) + ' ' + kd.label.replace('애드센스 재심사 ', '') + ' · ' + kd.note;
    const start = new Date('2026-12-11T22:04:00+09:00').getTime();
    const pct = Math.min(100, Math.max(2, ((now - start) / (target - start)) * 100));
    $('#cd-fill').style.width = pct.toFixed(1) + '%';
  }

  /* ---------------------------------------------------------------- KPI */
  function renderKPI(acc) {
    $('#kpi-strip').innerHTML = acc.kpis.map((k, i) => `
      <div class="kpi" data-status="${esc(k.status)}" style="--i:${i}">
        <div class="kpi-top"><span class="kpi-label">${esc(k.label)}</span><span class="kpi-dot"></span></div>
        <div class="kpi-value">${esc(nf(k.value))}<span class="kpi-unit">${esc(k.unit)}</span></div>
        <div class="kpi-delta">${esc(k.delta)}</div>
      </div>`).join('');
  }

  /* ---------------------------------------------------------------- funnel */
  function renderFunnel(acc) {
    // 3D rings
    const widths = [430, 365, 302, 246, 192, 140, 94];
    $('#funnel-stage').innerHTML = acc.funnel.map((s, i) => {
      const z = 168 - i * 56;
      return `<div class="ring" data-n="${s.n}" data-status="${esc(s.status)}" style="--w:${widths[i] || 90}px;--z:${z}px;--n:${i + 1};--i:${i}"></div>`;
    }).join('');
    $('#funnel-stage').style.setProperty('--accent-rgb', state.accentRgb);

    // list
    $('#funnel-list').innerHTML = acc.funnel.map((s, i) => `
      <button class="funnel-item" type="button" data-n="${s.n}" data-status="${esc(s.status)}" style="--i:${i}">
        <span class="fi-no">${s.icon ? s.icon + ' ' : ''}${s.n}</span>
        <span class="fi-main">
          <span class="fi-name">${esc(s.name)}</span>
          <span class="fi-sub">${esc(s.sub)}</span>
          <span class="fi-bar"><span data-w="${Math.max(0, Math.min(100, s.pct))}"></span></span>
        </span>
        <span class="fi-val">
          <b>${esc(s.value)}</b>
          <small>${esc(s.unit)}</small>
          ${s.bottleneck ? '<span class="fi-bottle">BOTTLENECK</span>' : ''}
        </span>
      </button>`).join('');

    // bottlenecks
    const bns = acc.funnel.filter((s) => s.bottleneck);
    $('#bottleneck-row').innerHTML = bns.map((s) => `
      <div class="bottleneck">
        <div class="bn-label">Bottleneck · Stage 0${s.n} ${esc(s.name)}</div>
        <div class="bn-title">${esc(s.value)} ${esc(s.unit)}</div>
        <div class="bn-note">${esc(s.note)}</div>
      </div>`).join('');

    // notices (account-specific operating notes: 비코인 일 2발행 현황 등)
    const noticeEl = $('#notice-row');
    if (noticeEl) {
      noticeEl.innerHTML = (acc.notices || []).map((n) => `
        <div class="notice">
          <span class="notice-label">${esc(n.label)}</span>
          <span class="notice-text">${esc(n.text)}</span>
        </div>`).join('');
    }

    // focus / drill
    focusStage(state.focus[state.account], true);
  }

  function focusStage(n, silent) {
    const acc = state.data.accounts[state.account];
    const stage = acc.funnel.find((s) => s.n === n);
    if (!stage) return;
    state.focus[state.account] = n;
    $$('.ring').forEach((r) => {
      const on = Number(r.dataset.n) === n;
      r.classList.toggle('is-focus', on);
      r.classList.toggle('is-dim', !on);
    });
    $$('.funnel-item').forEach((it) => it.classList.toggle('is-focus', Number(it.dataset.n) === n));

    const focusIndex = acc.funnel.findIndex((s) => s.n === n);
    $('#funnel-title').textContent = `수익 퍼널 — ${acc.name}`;
    $('#funnel-desc').textContent = `${acc.tagline}. 발행 ${acc.metrics.posts}편 → 색인 ${acc.metrics.index.indexed} → 7일 노출 ${acc.metrics.gsc7.impressions} → 7일 클릭 ${acc.metrics.gsc7.clicks}. 7단계 중 병목은 빨간 표시.`;
    // funnel in 3D: tilt tilt a little towards focus ring
    const st = $('#funnel-stage');
    st.style.transform = `rotateX(${62 + focusIndex * 0.6}deg) rotateZ(${-24 + focusIndex * 0.5}deg)`;

    $('#drill-title').textContent = `0${stage.n} ${stage.name} — 선택한 단계`;
    $('#drill-body').innerHTML = `
      <div>
        <div class="drill-big" style="color:${stage.status === 'bad' ? '#ff9db0' : stage.status === 'warn' ? '#ffe1a8' : 'var(--accent)'}">${esc(stage.value)}</div>
        <div class="drill-unit">${esc(stage.unit)}</div>
      </div>
      <div>
        <div class="drill-title-row">
          <strong>${esc(stage.name)}</strong>
          <span class="drill-chip">${esc(STAGE_STATUS[stage.status] || stage.status)}</span>
          ${stage.bottleneck ? '<span class="fi-bottle" style="margin-top:0">BOTTLENECK</span>' : ''}
          <span class="drill-chip">진행률 ${stage.pct}%</span>
        </div>
        <p class="drill-note">${esc(stage.sub)}</p>
        <p class="drill-note" style="color:var(--text)">${esc(stage.note)}</p>
      </div>`;
    if (!silent) animateBars($('#screen-funnel'));
  }

  /* ---------------------------------------------------------------- approval / E-E-A-T */
  function renderApproval(acc) {
    const isHealth = state.account === 'health';
    $('#approval-title').textContent = isHealth ? '애드센스 승인 게이지 & YMYL·E-E-A-T' : '광고 Active View 게이지 & YMYL·E-E-A-T';

    let gaugeHtml = '';
    let checklist = [];
    if (acc.adSenseApproval) {
      const a = acc.adSenseApproval;
      const pct = Math.round((a.done / a.total) * 100);
      gaugeHtml = `
        <div class="gauge-ring" style="--p:${pct}"><div class="gauge-content"><b>${pct}%</b><small>세팅 ${a.done}/${a.total}</small></div></div>
        <div class="gauge-info">
          <h5>세팅 체크리스트 ${a.done}/${a.total} 완료</h5>
          <p>${esc(acc.statusLine)}</p>
          <div class="gauge-meta">
            <span class="drill-chip">점검 ${esc(a.nextCheck)}</span>
            <span class="drill-chip">재신청 ${esc(a.reapply)}</span>
            <span class="eeat-chip">E-E-A-T ${acc.eeat.score}/${acc.eeat.max} · ${esc(acc.eeat.ymyl)}</span>
          </div>
        </div>`;
      checklist = a.checklist;
    } else {
      const ad = acc.adPerformance;
      const pct = Math.min(100, Math.round((ad.activeView / ad.activeViewTarget) * 100));
      gaugeHtml = `
        <div class="gauge-ring" style="--p:${pct}"><div class="gauge-content"><b>${ad.activeView}%</b><small>목표 ${ad.activeViewTarget}%</small></div></div>
        <div class="gauge-info">
          <h5>Active View ${ad.activeView}% → 목표 ${ad.activeViewTarget}%+</h5>
          <p>${esc(ad.note)}</p>
          <div class="gauge-meta">
            <span class="eeat-chip">페이지당 노출 ${ad.impressionsPerPv} ✓ (목표 ≥ ${ad.targetImpressionsPerPv})</span>
            <span class="drill-chip">직전 7일 ${ad.activeViewPrev}%</span>
            <span class="drill-chip">30일 ${ad.activeView30d}%</span>
          </div>
        </div>`;
      checklist = ad.checklist || [];
    }
    $('#approval-gauge').innerHTML = gaugeHtml;

    $('#approval-checklist').innerHTML = checklist.map((c) => `
      <li data-state="${esc(c.state)}">
        <span class="ck">${c.state === 'done' ? '✓' : '…'}</span>
        <span class="ck-main"><span class="ck-label">${esc(c.label)}</span><br><span class="ck-detail">${esc(c.detail)}</span></span>
        <span class="ck-date">${esc(c.date)}</span>
      </li>`).join('');

    const e = acc.eeat;
    $('#eeat-meter').innerHTML = `
      <div class="eeat-top"><b>${nf(e.score)}<small> / ${e.max}</small></b><span>${e.pct}% · ${esc(e.source ? '' : '')}${esc(e.ymyl)}</span></div>
      <div class="eeat-bar"><span data-w="${e.pct}"></span></div>
      <div class="eeat-meta">
        <span class="eeat-chip">YMYL: ${esc(e.ymyl)}</span>
        <span class="eeat-chip asof">AdSenseReady ${acc.adsenseready.score} · SEOmator ${acc.adsenseready.seomator} · ${esc(acc.adsenseready.asOf)}</span>
      </div>
      <p class="note" style="margin-top:8px">${esc(e.source)}</p>
      <p class="note">${esc(e.note)}</p>`;

    $('#pillars').innerHTML = acc.adsenseready.pillars.map((p) => {
      const w = Math.round((p.score / p.max) * 100);
      return `<div class="pillar">
        <span class="pl-name" title="${esc(p.name)}">${esc(p.label)}</span>
        <span class="pl-bar"><span data-w="${w}"></span></span>
        <span class="pl-score">${nf(p.score)}<small>/${p.max}</small></span>
      </div>`;
    }).join('');

    animateBars($('#approval-panel'));
  }

  /* ---------------------------------------------------------------- silo */
  function renderSilo() {
    const s = state.data.screens.silo;
    const acc = s[state.account];
    let svg = '';
    let nodes = '';

    const sat = acc.satellites || [];
    const n = sat.length;
    const satR = 228;
    sat.forEach((it, i) => {
      const angle = (200 + (n === 1 ? 70 : i * (140 / (n - 1)))) * (Math.PI / 180);
      const x = 300 + satR * Math.cos(angle);
      const y = 300 + satR * Math.sin(angle);
      svg += `<line x1="300" y1="300" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"></line>`;
      nodes += `<div class="orb-node orb-sat" style="left:${(x / 600 * 100).toFixed(2)}%;top:${(y / 600 * 100).toFixed(2)}%;--i:${i}">
        <span class="os-name">${esc(it.name)}</span>
        ${it.count != null ? `<span class="os-count">${it.count}편</span>` : ''}
      </div>`;
    });

    const wid = acc.widgets || [];
    const wn = wid.length;
    wid.forEach((w, i) => {
      const xPct = wn === 1 ? 50 : wn === 2 ? (i === 0 ? 30 : 70) : 20 + i * 30;
      const yPct = 88;
      const x = (xPct / 100) * 600;
      const y = (yPct / 100) * 600;
      svg += `<line class="is-widget" x1="300" y1="300" x2="${x}" y2="${y}"></line>`;
      nodes += `<div class="orb-node orb-widget" style="left:${xPct}%;top:${yPct}%;--i:${i + n}">
        <span class="ow-name">${esc(w.name)}</span>
        <span class="ow-target">${esc(w.target)}</span>
      </div>`;
    });

    nodes += `<div class="orb-node orb-hub" style="left:50%;top:50%">
      <b>${acc.hub.short}</b>
      <small>${esc(acc.hub.status)}</small>
    </div>`;

    $('#orbit-svg').innerHTML = svg;
    $('#orbit-nodes').innerHTML = nodes;

    $('#silo-title').textContent = s.title;
    $('#silo-desc').textContent = s.desc;

    const hubIsReserved = /예약/.test(acc.hub.status);
    $('#silo-hub-label').textContent = acc.hub.label + (hubIsReserved ? ' · 예약' : '');
    $('#silo-hub-list').innerHTML = acc.hub.items.map((it) => `
      <li>
        <span class="hl-no">${it.order}</span>
        <span>
          <span class="hl-title">${esc(it.title)}</span><br>
          <span class="hl-when">${esc(it.when)}</span>
        </span>
      </li>`).join('') + (acc.hub.url ? `<li style="background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.08)"><span class="hl-no">↗</span><span><a href="${esc(acc.hub.url)}" target="_blank" rel="noopener">${esc(acc.hub.url)}</a></span></li>` : '');

    $('#silo-widget-list').innerHTML = acc.widgets.map((w) => `
      <li>
        <span class="wl-name"><span>${esc(w.name)}</span><a href="${esc(w.url)}" target="_blank" rel="noopener">열기 ↗</a></span>
        <span class="wl-target">${esc(w.target)} · ${nf(w.bytes)}B</span>
      </li>`).join('');

    const g = acc.linkGraph;
    $('#silo-graph').innerHTML = `
      <div class="gs"><b>${g.edges}</b><span>본문 내부링크 엣지</span></div>
      <div class="gs" data-alert="${g.inZero > 20}"><b>${g.inZero}</b><span>in=0 (유입 링크 없음)</span></div>
      <div class="gs" data-alert="${g.outZero > 20}"><b>${g.outZero}</b><span>out=0 (나가는 링크 없음)</span></div>
      <div class="gs" data-alert="${g.orphan > 20}"><b>${g.orphan}</b><span>완전 고아</span></div>
      <p class="silo-graph-note">${esc(g.note)}</p>`;
  }

  /* ---------------------------------------------------------------- patterns */
  function renderPatterns() {
    const p = state.data.screens.patterns;
    const acc = p[state.account];
    $('#patterns-rule').textContent = p.rule;

    $('#code-row').innerHTML = p.codes.map((c, i) => `
      <div class="code-card" style="--i:${i}">
        <div class="cc-top"><span class="cc-letter">${esc(c.code)}</span><span class="cc-name">${esc(c.name)}</span></div>
        <div class="cc-desc">${esc(c.desc)}</div>
        <div class="cc-tpl">${esc(c.template[state.account])}</div>
      </div>`).join('');

    const bars = (arr, maxVal) => arr.map((d) => {
      const w = maxVal > 0 ? Math.round((d.value / maxVal) * 100) : 0;
      return `<div class="bar-row">
        <span class="br-label">${esc(d.label)}</span>
        <span class="br-track"><span class="br-fill" data-w="${w}"></span></span>
        <span class="br-val">${d.value}</span>
      </div>`;
    }).join('');
    $('#firstblock-chart').innerHTML = bars(acc.firstBlockDist, 5);
    $('#h2-chart').innerHTML = bars(acc.h2Dist, 5);

    const labels = ['2↔1', '3↔1', '3↔2', '4↔1', '4↔2', '4↔3', '5↔2', '5↔3', '5↔4'];
    $('#sim-chart').innerHTML = acc.pairs.map((v, i) => {
      const h = Math.round((v / 100) * 118);
      return `<div class="sim-col" data-warn="${v >= 70}">
        <span class="sim-val">${v}%</span>
        <span class="sim-bar" data-h="${h}" style="height:0"></span>
        <span class="sim-idx">${labels[i]}</span>
      </div>`;
    }).join('') + `<div class="sim-threshold">임계 70% 이상 = WARN(구조 중복) · 70% 미만 ✅</div>`;

    $('#pattern-summary').innerHTML = `
      <div class="ps" data-alert="${acc.warnPairs >= 5}"><b>${acc.warnPairs} / ${acc.totalPairs}</b><span>WARN 쌍 (유사도 70%↑)</span></div>
      <div class="ps" data-alert="${acc.highSimilarPosts >= 3}"><b>${acc.highSimilarPosts} / 5</b><span>70%↑ 겹치는 글</span></div>
      <div class="ps" data-alert="${acc.maxSim >= 70}"><b>${acc.maxSim}%</b><span>최고 유사도 · ${esc(acc.maxPair)}</span></div>
      <div class="ps" data-alert="true"><b style="font-size:.95rem">${esc(acc.verdict)}</b><span>판정 · ${esc(acc.label)}</span></div>`;
    $('#pattern-note').textContent = p.note;
  }

  /* ---------------------------------------------------------------- benchmark */
  function renderBenchmark() {
    const b = state.data.screens.benchmark;
    $('#bench-title').textContent = b.title;
    $('#bench-desc').textContent = b.desc;

    $('#bench-grid').innerHTML = b.blogs.map((x, i) => `
      <div class="bench-card" style="--i:${i}">
        <div class="bench-top">
          <div><div class="bench-name">${esc(x.name)}</div><div class="bench-handle">${esc(x.handle)}.tistory.com</div></div>
          <span class="bench-rank">${esc(x.rank)}</span>
        </div>
        <div class="bench-field">${esc(x.field)} · 목차 앵커 ${x.anchors}개 · 내부링크 ${x.internal} · 태그 ${x.tags} · 광고 ${x.ads}</div>
        <div class="bench-chars"><span data-w="${Math.min(100, Math.round((x.chars / 5000) * 100))}"></span></div>
        <div class="bench-metrics">
          <div class="bm"><b>${nf(x.chars)}</b><span>본문 자수</span></div>
          <div class="bm"><b>${x.images}</b><span>이미지</span></div>
          <div class="bm"><b>${x.tables}</b><span>표</span></div>
          <div class="bm"><b>${esc(x.h2)}</b><span>H2/H3</span></div>
        </div>
        <p class="bench-note">${esc(x.note)}</p>
      </div>`).join('');

    $('#comp-tbody').innerHTML = b.competitors1207.map((c) => `
      <tr>
        <td>${esc(c.name)}</td><td>${esc(c.chars)}</td><td>${esc(c.images)}</td><td>${esc(c.tables)}</td><td>${esc(c.anchors)}</td><td>${esc(c.note)}</td>
      </tr>`).join('');

    const techTitle = $('#tech-title');
    if (techTitle) techTitle.textContent = `우리 블로그 적용 확정 기법 ${b.techniques.length}`;
    $('#tech-grid').innerHTML = b.techniques.map((t, i) => `
      <div class="tech-card" data-confirmed="${t.confirmed ? 'true' : 'false'}" style="--i:${i}">
        <div class="tech-no"><span>기법 ${String(t.n).padStart(2, '0')}</span>${t.new ? '<span class="tech-new">NEW · 적용 확정</span>' : ''}</div>
        <div class="tech-title">${esc(t.title)}</div>
        <div class="tech-desc">${esc(t.desc)}</div>
        <div class="tech-src">${esc(t.source)}</div>
      </div>`).join('');
  }

  /* ---------------------------------------------------------------- feed / oss */
  function renderFeed() {
    const o = state.data.screens.oss;
    const f = state.data.screens.feed;

    $('#feed-desc').textContent = o.desc;

    $('#actions').innerHTML = `<div class="actions-list">` + o.actions.map((a, i) => `
      <div class="action-card" style="--i:${i}">
        <span class="action-rank">${a.rank}</span>
        <div>
          <div class="action-title">${esc(a.title)}</div>
          <div class="action-detail">${esc(a.detail)}</div>
          <div class="action-meta">
            <span>${esc(a.owner)}</span><span>${esc(a.effort)}</span><span class="impact">${esc(a.impact)}</span>
          </div>
          <div class="action-cmd">$ ${esc(a.command)}</div>
        </div>
      </div>`).join('') + `</div>`;

    $('#today-feed').innerHTML = f.today.map((t, i) => `
      <li style="--i:${i}"><span class="today-tag">${esc(t.tag)}</span>${esc(t.text)}</li>`).join('');

    $('#repo-grid').innerHTML = o.repos.map((r, i) => `
      <div class="repo-card" style="--i:${i}">
        <div class="repo-rank">TOP ${r.rank}${r.pick ? ' · PICK' : ''}</div>
        <div class="repo-name"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></div>
        <div class="repo-stars"><b>★ ${r.stars.toLocaleString('en-US')}</b><span>fork ${r.forks.toLocaleString('en-US')}</span></div>
        <div class="repo-meta">
          <span>${esc(r.lastPush)}</span><span>${esc(r.license)}</span><span>${esc(r.version)}</span><span>${esc(r.size)}</span>
        </div>
        <div class="repo-role">${esc(r.role)}</div>
        <div class="repo-line"><b>수익화</b> ${esc(r.monetize)}</div>
        <div class="repo-risk"><b>리스크</b> ${esc(r.risk)}</div>
      </div>`).join('');

    const cmdGroup = (title, cmds) => `
      <div class="cmd-group">
        <h5>${esc(title)}</h5>
        <div class="cmd-list">${cmds.map((c) => `
          <div class="cmd-line"><span>${esc(c)}</span><button class="copy-btn" type="button" data-copy="${esc(c)}">복사</button></div>`).join('')}
        </div>
      </div>`;
    $('#install-cmds').innerHTML =
      cmdGroup('① 마켓 추가 (PC 클로드 코드)', o.install.marketplaces) +
      cmdGroup('② 플러그인 설치', o.install.installs) +
      cmdGroup('③ npx skills 선택 설치 (웹 세션·필요 스킬만)', o.install.npx);
    $('#install-note').textContent = o.install.note;

    $('#upcoming').innerHTML = state.data.keyDates.map((k) => {
      const info = fmtDate(k.date, k.endDate);
      return `<div class="tl-item">
        <div class="tl-date">${esc(info.dateText)}<span class="tl-dday">${esc(info.dday)}</span></div>
        <div class="tl-label">${esc(k.label)}</div>
        <div class="tl-note">${esc(k.note)}</div>
      </div>`;
    }).join('');

    $('#excluded-list').innerHTML = o.excluded.map((x) => `<li><b>${esc(x.name)}</b><span>${esc(x.reason)}</span></li>`).join('');
    $('#trending-note').textContent = `마지막 GitHub 조회 ${o.trending.lastChecked} · ${o.trending.schedule} · 출처 ${o.trending.source}`;
  }

  function fmtDate(dateStr, endDate) {
    const d = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00+09:00' : dateStr);
    const now = new Date();
    const parts = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
    const hasTime = dateStr.includes('T') && !(get('hour') === '00' && get('minute') === '00');
    let dateText = `${get('month')}.${get('day')} (${get('weekday')})` + (hasTime ? ` ${get('hour')}:${get('minute')}` : '');
    if (endDate) {
      const d2 = new Date(endDate.length <= 10 ? endDate + 'T00:00:00+09:00' : endDate);
      const p2 = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit' }).formatToParts(d2);
      const g2 = (t) => (p2.find((p) => p.type === t) || {}).value || '';
      dateText += ` ~ ${g2('month')}.${g2('day')}`;
    }
    const target = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00+09:00' : dateStr).getTime();
    const startOfToday = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now) + 'T00:00:00+09:00').getTime();
    const diff = Math.ceil((target - startOfToday) / DAY);
    const dday = diff > 0 ? `D-${diff}` : diff === 0 ? 'D-DAY' : `D+${Math.abs(diff)}`;
    return { dateText, dday };
  }

  /* ---------------------------------------------------------------- 3D background */
  function initCanvas() {
    const canvas = $('#bg-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N = 64;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.399963229728653;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r });
    }
    let w = 0, h = 0, dpr = 1, t = 0, raf = null;

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.42, R = Math.min(w, h) * 0.52;
      const ca = Math.cos(t * 0.00035), sa = Math.sin(t * 0.00035);
      const cb = Math.cos(0.48), sb = Math.sin(0.48);
      const proj = pts.map((p) => {
        const x1 = p.x * ca - p.z * sa;
        const z1 = p.x * sa + p.z * ca;
        const y2 = p.y * cb - z1 * sb;
        const z2 = p.y * sb + z1 * cb;
        const persp = 2.6 / (2.6 - z2);
        return { sx: cx + x1 * R * persp, sy: cy + y2 * R * persp, z: z2, persp };
      });
      const rgb = state.accentRgb;
      const thr = Math.max(70, w * 0.075);
      ctx.lineWidth = 0.6;
      for (let i = 0; i < N; i++) {
        const a = proj[i];
        for (let j = i + 1; j < N; j++) {
          const b = proj[j];
          const dx = a.sx - b.sx, dy = a.sy - b.sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < thr * thr) {
            const d = Math.sqrt(d2);
            const depth = (Math.max(0, (a.z + b.z) * 0.5 + 1.2)) / 2.2;
            const alpha = (1 - d / thr) * 0.20 * depth;
            if (alpha > 0.01) {
              ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
              ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
            }
          }
        }
      }
      for (const p of proj) {
        const rad = Math.max(0.5, 1.5 * p.persp);
        const alpha = 0.28 + 0.42 * ((p.z + 1) / 2);
        ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) t += 16;
      if (!reduce) raf = requestAnimationFrame(draw);
    }

    function start() {
      if (reduce) { draw(); return; }
      if (raf == null) raf = requestAnimationFrame(draw);
    }
    function stop() { if (raf != null) { cancelAnimationFrame(raf); raf = null; } }

    resize();
    window.addEventListener('resize', () => { resize(); if (reduce) draw(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();
  }

  /* ---------------------------------------------------------------- go */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
