/* =========================================================================
   nav.js — shared sticky nav, OpenRouter sync pill, API-key modal and the
   Monthly Budget bar. Also exposes window.AIUI (toast, copy, modal, budget).
   Must be loaded before router-data.js is *used* (both load at end of body).
   ========================================================================= */
(function () {
  'use strict';

  const SCRIPT_SRC = document.currentScript && document.currentScript.src;
  const ROOT = SCRIPT_SRC ? new URL('../', SCRIPT_SRC).href : './';
  const IS_FILE = location.protocol === 'file:';

  const ROUTES = [
    { key: 'router', label: 'Model Router', path: '' },
    { key: 'providers', label: 'Providers', path: 'providers/' },
    { key: 'vault', label: 'Vault', path: 'vault/' },
    { key: 'optimize', label: 'Optimize', path: 'optimize/' }
  ];

  const BUDGET_KEY = 'aic_budget_v1';

  // ---------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatINR(n) {
    return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  }

  function toNum(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  }

  function storeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function storeSet(key, val) {
    try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }
  function storeRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  let toastTimeout = null;
  function showToast(msg) {
    const toast = document.getElementById('aicToast');
    if (!toast) return;
    document.getElementById('aicToastText').textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2100);
  }

  function copyToClipboard(text, btnEl, toastMsg) {
    const done = () => {
      if (btnEl) {
        const label = btnEl.querySelector('span');
        const orig = label ? label.textContent : '';
        if (label) label.textContent = '✓ Copied';
        btnEl.classList.add('copied');
        setTimeout(() => {
          if (label) label.textContent = orig;
          btnEl.classList.remove('copied');
        }, 1300);
      }
      const preview = text.length > 60 ? text.slice(0, 57) + '…' : text;
      showToast(toastMsg || `Copied: ${preview.split('\n')[0]}`);
    };

    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { ok = false; }

    if (ok) { done(); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => showToast('Copy failed — select and copy manually'));
    } else {
      showToast('Copy failed — select and copy manually');
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    const first = el.querySelector('input:not([type=hidden]), select, textarea');
    if (first) setTimeout(() => first.focus(), 30);
  }
  function closeModal(idOrEl) {
    const el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
    if (el) el.classList.remove('open');
  }

  function downloadFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ---------------------------------------------------------------------
  // Monthly budget store (shared with the Providers calculator)
  // ---------------------------------------------------------------------
  function monthKey(d) {
    const x = d || new Date();
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
  }

  const Budget = {
    TARGET: 7500,
    CAP: 10000,
    providers() { return (window.RouterData && window.RouterData.PROVIDERS) || []; },
    load() {
      let b = null;
      try { b = JSON.parse(storeGet(BUDGET_KEY) || 'null'); } catch (e) { b = null; }
      if (!b || typeof b !== 'object') b = {};
      b.spent = b.spent && typeof b.spent === 'object' ? b.spent : {};
      b.alloc = b.alloc && typeof b.alloc === 'object' ? b.alloc : {};
      // New calendar month: spend resets, allocations persist
      if (b.month !== monthKey()) { b.month = monthKey(); b.spent = {}; }
      return b;
    },
    save(b) {
      storeSet(BUDGET_KEY, JSON.stringify(b));
      window.dispatchEvent(new CustomEvent('aic:budget'));
    },
    spent(id) { return toNum(this.load().spent[id]); },
    alloc(id) {
      const b = this.load();
      if (b.alloc[id] !== undefined) return toNum(b.alloc[id]);
      const p = this.providers().find((x) => x.id === id);
      return p ? p.target : 0;
    },
    totalSpent() {
      const b = this.load();
      return Object.values(b.spent).reduce((s, v) => s + toNum(v), 0);
    },
    totalAlloc() { return this.providers().reduce((s, p) => s + this.alloc(p.id), 0); },
    addSpend(id, amount) {
      const b = this.load();
      b.spent[id] = toNum(toNum(b.spent[id]) + toNum(amount));
      this.save(b);
    },
    setSpent(id, amount) { const b = this.load(); b.spent[id] = toNum(amount); this.save(b); },
    setAlloc(id, amount) { const b = this.load(); b.alloc[id] = toNum(amount); this.save(b); },
    resetSpend() { const b = this.load(); b.spent = {}; this.save(b); },
    resetAlloc() { const b = this.load(); b.alloc = {}; this.save(b); }
  };

  window.AIUI = {
    ROOT, IS_FILE, escapeHtml, formatINR, toNum, storeGet, storeSet, storeRemove,
    showToast, copyToClipboard, openModal, closeModal, downloadFile, Budget,
    COPY_ICON: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>'
  };

  // ---------------------------------------------------------------------
  // Header + modals markup
  // ---------------------------------------------------------------------
  function routeHref(route) {
    return ROOT + route.path + (IS_FILE ? 'index.html' : '');
  }

  function buildHeader() {
    const active = document.body.dataset.route || '';
    const links = ROUTES.map((r) =>
      `<a class="nav-link ${r.key === active ? 'active' : ''}" href="${routeHref(r)}" ${r.key === active ? 'aria-current="page"' : ''}>${r.label}</a>`
    ).join('');

    return `
      <header class="site-header">
        <div class="container nav-row">
          <div class="brand-group">
            <a class="back-link" href="/" title="Back to the main portfolio">Nihil Pal</a>
            <span class="brand-sep" aria-hidden="true">/</span>
            <a class="brand" href="${routeHref(ROUTES[0])}">AI Workbench</a>
          </div>
          <nav class="nav-links" aria-label="Primary">${links}</nav>
          <div class="nav-actions">
            <button id="aicSyncPill" type="button" class="pill pill-indigo" title="OpenRouter sync status — click to re-sync">
              <span class="dot"></span><span id="aicSyncText">OpenRouter: not synced</span>
            </button>
            <button id="aicKeyBtn" type="button" class="btn btn-sm btn-primary" aria-haspopup="dialog">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
              <span>API Key Settings</span>
              <span id="aicKeyDot" class="key-dot hidden" title="Key saved locally"></span>
            </button>
          </div>
        </div>
        <div class="budget-strip">
          <div class="container budget-row">
            <span class="budget-label">Monthly Budget</span>
            <div class="budget-meter" id="aicBudgetMeter" role="progressbar" aria-valuemin="0" aria-valuemax="${Budget.CAP}">
              <div id="aicBudgetFill" class="budget-fill" style="width:0%"></div>
              <span class="budget-mark" style="left:${(Budget.TARGET / Budget.CAP) * 100}%" title="Target ${formatINR(Budget.TARGET)}"></span>
              <span class="budget-mark" style="left:calc(100% - 2px)" title="Hard cap ${formatINR(Budget.CAP)}"></span>
            </div>
            <div class="budget-stats" id="aicBudgetStats"></div>
            <button id="aicBudgetBtn" type="button" class="btn btn-sm btn-green">+ Log spend</button>
          </div>
        </div>
      </header>`;
  }

  function buildModals() {
    const providerOpts = Budget.providers()
      .filter((p) => p.cap > 0)
      .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');

    return `
      <div id="aicKeyModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="OpenRouter API key settings">
        <div class="modal">
          <div class="modal-head"><h3>OpenRouter API Key</h3><button type="button" class="modal-x" data-close-modal aria-label="Close">×</button></div>
          <div class="modal-body">
            <p class="help">Optional • stored only in this browser's localStorage • unlocks live <code>/api/v1/benchmarks</code>.</p>
            <div class="key-field">
              <input id="aicKeyInput" type="password" placeholder="sk-or-v1-..." autocomplete="off" spellcheck="false" />
              <button id="aicKeyToggle" type="button">Show</button>
            </div>
          </div>
          <div class="modal-foot">
            <button id="aicKeyClear" type="button" class="btn btn-sm">Clear Key</button>
            <button id="aicKeySave" type="button" class="btn btn-sm btn-green">Save &amp; Sync Benchmarks</button>
          </div>
        </div>
      </div>

      <div id="aicBudgetModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Log spend">
        <div class="modal">
          <div class="modal-head"><h3>Log Spend</h3><button type="button" class="modal-x" data-close-modal aria-label="Close">×</button></div>
          <div class="modal-body">
            <p class="help">Saved in this browser for <b id="aicBudgetMonth"></b>. Resets automatically each calendar month. Edit allocations on the <a href="${routeHref(ROUTES[1])}">Providers</a> page.</p>
            <div class="field-row">
              <div class="field"><label for="aicSpendProvider">Provider</label><select id="aicSpendProvider">${providerOpts}</select></div>
              <div class="field"><label for="aicSpendAmount">Amount (₹)</label><input id="aicSpendAmount" type="number" min="0" step="1" placeholder="e.g. 120" /></div>
            </div>
            <ul id="aicSpendList" class="mini-list"></ul>
          </div>
          <div class="modal-foot">
            <button id="aicSpendReset" type="button" class="btn btn-sm btn-danger">Reset Month</button>
            <button id="aicSpendAdd" type="button" class="btn btn-sm btn-primary">Add Spend</button>
          </div>
        </div>
      </div>

      <div id="aicToast" class="toast" role="status" aria-live="polite">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
        <span id="aicToastText">Copied</span>
      </div>`;
  }

  // ---------------------------------------------------------------------
  // Renderers
  // ---------------------------------------------------------------------
  function renderBudget() {
    const total = Budget.totalSpent();
    const fill = document.getElementById('aicBudgetFill');
    if (!fill) return;
    const state = total > Budget.CAP ? 'over' : total > Budget.TARGET ? 'warn' : 'ok';
    fill.style.width = Math.min(100, (total / Budget.CAP) * 100) + '%';
    fill.className = 'budget-fill' + (state === 'over' ? ' over' : state === 'warn' ? ' warn' : '');
    document.getElementById('aicBudgetMeter').setAttribute('aria-valuenow', String(Math.round(total)));

    const toTarget = total <= Budget.TARGET
      ? `<span class="ok"><b>${formatINR(Budget.TARGET - total)}</b> left to target</span>`
      : `<span class="warn"><b>${formatINR(total - Budget.TARGET)}</b> over target</span>`;
    const toCap = total <= Budget.CAP
      ? `<span><b>${formatINR(Budget.CAP - total)}</b> to hard cap</span>`
      : `<span class="over"><b>${formatINR(total - Budget.CAP)}</b> OVER HARD CAP</span>`;

    document.getElementById('aicBudgetStats').innerHTML = `
      <span><b>${formatINR(total)}</b> spent</span>
      ${toTarget}
      ${toCap}
      <span class="hide-sm">Target <b>${formatINR(Budget.TARGET)}</b>/mo • Hard Cap <b>${formatINR(Budget.CAP)}</b>/mo</span>`;

    const list = document.getElementById('aicSpendList');
    if (list) {
      const b = Budget.load();
      document.getElementById('aicBudgetMonth').textContent = b.month;
      list.innerHTML = Budget.providers().map((p) =>
        `<li><span>${escapeHtml(p.name)}</span><span>${formatINR(Budget.spent(p.id))}</span></li>`
      ).join('') + `<li><span><b>Total</b></span><span>${formatINR(total)}</span></li>`;
    }
  }

  function renderSyncPill() {
    const pill = document.getElementById('aicSyncPill');
    if (!pill || !window.RouterData) return;
    const RD = window.RouterData;
    const snap = RD.getSyncSnapshot();
    const meta = RD.readSyncMeta();
    const text = document.getElementById('aicSyncText');
    const fmt = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    pill.classList.remove('pulse');
    if (snap.isSyncing) {
      pill.className = 'pill pill-green pulse';
      text.textContent = 'OpenRouter: syncing…';
      return;
    }
    const at = snap.lastSyncedAt || (meta && meta.at);
    const live = snap.lastSyncedAt ? snap.usingLivePrices : meta && meta.live;
    const bench = snap.lastSyncedAt ? snap.usingLiveBenchmarks : meta && meta.bench;
    if (!at) {
      pill.className = 'pill pill-indigo';
      text.textContent = 'OpenRouter: not synced';
    } else if (live) {
      pill.className = 'pill pill-green';
      text.textContent = `OpenRouter live • ${fmt(at)}${bench ? ' • benchmarks live' : ''}`;
    } else {
      pill.className = 'pill pill-amber';
      text.textContent = `OpenRouter offline fallback • ${fmt(at)}`;
    }
  }

  function updateKeyDot() {
    const has = Boolean(window.RouterData && window.RouterData.getApiKey());
    document.getElementById('aicKeyDot').classList.toggle('hidden', !has);
  }

  // ---------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------
  function init() {
    document.body.insertAdjacentHTML('afterbegin', buildHeader());
    document.body.insertAdjacentHTML('beforeend', buildModals());
    const RD = window.RouterData;

    // Generic modal close: X buttons, backdrop click, Esc
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-modal]')) closeModal(e.target.closest('.modal-backdrop'));
      else if (e.target.classList && e.target.classList.contains('modal-backdrop')) closeModal(e.target);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = document.querySelectorAll('.modal-backdrop.open');
      if (open.length) closeModal(open[open.length - 1]);
    });

    // API key modal
    const keyInput = document.getElementById('aicKeyInput');
    keyInput.value = RD ? RD.getApiKey() : '';
    document.getElementById('aicKeyBtn').addEventListener('click', () => openModal('aicKeyModal'));
    document.getElementById('aicKeyToggle').addEventListener('click', (e) => {
      const isPwd = keyInput.type === 'password';
      keyInput.type = isPwd ? 'text' : 'password';
      e.currentTarget.textContent = isPwd ? 'Hide' : 'Show';
    });
    document.getElementById('aicKeySave').addEventListener('click', () => {
      const val = keyInput.value.trim();
      if (val) {
        storeSet(RD.STORAGE_KEY_API, val);
        showToast('Saved OpenRouter key locally & syncing benchmarks...');
      } else {
        storeRemove(RD.STORAGE_KEY_API);
        showToast('No key entered — syncing baseline benchmarks...');
      }
      updateKeyDot();
      closeModal('aicKeyModal');
      RD.syncOpenRouter();
    });
    document.getElementById('aicKeyClear').addEventListener('click', () => {
      storeRemove(RD.STORAGE_KEY_API);
      keyInput.value = '';
      RD.clearBenchmarks();
      updateKeyDot();
      showToast('Cleared OpenRouter API key from localStorage');
      closeModal('aicKeyModal');
      RD.syncOpenRouter();
    });

    // Sync pill
    document.getElementById('aicSyncPill').addEventListener('click', () => RD && RD.syncOpenRouter());
    window.addEventListener('aic:sync', renderSyncPill);

    // Budget
    document.getElementById('aicBudgetBtn').addEventListener('click', () => openModal('aicBudgetModal'));
    document.getElementById('aicBudgetMeter').addEventListener('click', () => openModal('aicBudgetModal'));
    document.getElementById('aicSpendAdd').addEventListener('click', () => {
      const amtEl = document.getElementById('aicSpendAmount');
      const amt = toNum(amtEl.value);
      if (!amt) { showToast('Enter an amount greater than ₹0'); return; }
      const id = document.getElementById('aicSpendProvider').value;
      Budget.addSpend(id, amt);
      amtEl.value = '';
      showToast(`Logged ${formatINR(amt)} to ${id}`);
    });
    document.getElementById('aicSpendAmount').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('aicSpendAdd').click();
    });
    document.getElementById('aicSpendReset').addEventListener('click', () => {
      if (confirm('Reset all logged spend for this month?')) { Budget.resetSpend(); showToast('Monthly spend reset'); }
    });
    window.addEventListener('aic:budget', renderBudget);
    window.addEventListener('storage', (e) => {
      if (e.key === BUDGET_KEY) renderBudget();
      if (e.key === (RD && RD.STORAGE_KEY_SYNC_META)) renderSyncPill();
    });

    updateKeyDot();
    renderBudget();
    renderSyncPill();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
