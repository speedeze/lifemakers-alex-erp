// LifeMakers Alexandria ERP - Shared Layout, Formatting & Chart Helpers

// Apply saved theme immediately to minimize FOUC
(function applySavedTheme() {
  if (localStorage.getItem('lm_theme') === 'warm') {
    document.body.classList.add('warm-ledger');
  }
})();

const fmt = n => Math.round(Number(n || 0)).toLocaleString('en-US') + ' ج.م';
const fmtNum = (n, maxFrac = 2) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: maxFrac });
const fmtPct = (part, total) => (total ? ((part / total) * 100).toFixed(1) : '0.0') + '%';
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function isWarmTheme() {
  return document.body.classList.contains('warm-ledger');
}

function updateThemeBtnLabel() {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  btn.textContent = isWarmTheme()
    ? '🌙 Dark Terminal (الوضع الداكن)'
    : '📒 Warm Ledger (دفتر المحاسبة الدافئ)';
}

function toggleTheme() {
  document.body.classList.toggle('warm-ledger');
  localStorage.setItem('lm_theme', isWarmTheme() ? 'warm' : 'dark');
  updateThemeBtnLabel();
  if (typeof updatePage === 'function') updatePage();
}

function toggleSidebarMobile() {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.toggle('collapsed');
}

function applyChartDefaults() {
  if (typeof Chart === 'undefined') return;
  const warm = isWarmTheme();
  Chart.defaults.color = warm ? '#1f1a17' : '#cbd5e1';
  Chart.defaults.borderColor = warm ? 'rgba(107,94,84,0.16)' : 'rgba(148,163,184,0.16)';
  Chart.defaults.font.family = 'Cairo, sans-serif';
  Chart.defaults.font.size = 12;
}

function mkChart(store, canvasId, cfg) {
  if (store[canvasId]) store[canvasId].destroy();
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  store[canvasId] = new Chart(ctx, cfg);
  return store[canvasId];
}

function moneyTooltip(unit = 'ج.م') {
  return {
    callbacks: {
      label: ctx => {
        const val = ctx.parsed && typeof ctx.parsed === 'object'
          ? (ctx.parsed.x !== undefined && ctx.chart.options.indexAxis === 'y' ? ctx.parsed.x : ctx.parsed.y)
          : ctx.parsed;
        return `${ctx.dataset.label || ctx.label || ''}: ${fmtNum(val)} ${unit}`;
      }
    }
  };
}

function initLayout(activePage, pageTitle, pageSubtitle = '') {
  if (localStorage.getItem('lm_theme') === 'warm') {
    document.body.classList.add('warm-ledger');
  }

  const navItems = [
    { id: 'index', href: 'index.html', icon: '📊', label: '1. لوحة القيادة التنفيذية' },
    { id: 'nawayah', href: 'nawayah.html', icon: '⚖️', label: '2. مطابقة النوايا والأرصدة' },
    { id: 'statements', href: 'statements.html', icon: '📑', label: '3. القوائم المالية المعتمدة' },
    { id: 'operations', href: 'operations.html', icon: '🧾', label: '4. المصروفات وقنوات التحصيل' },
    { id: 'budget', href: 'budget.html', icon: '🎯', label: '5. الميزانية التقديرية 2027' }
  ];

  const meta = (window.LM_DB && window.LM_DB.meta) || {
    org: 'جمعية صناع الحياة - الإسكندرية',
    reg: 'مشهرة برقم 1818 لسنة 2005',
    updated: '2026-12-01'
  };

  const sidebarEl = document.getElementById('sidebar');
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <div>
        <div class="brand">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <h2>صناع الحياة — الإسكندرية</h2>
            <button class="btn outline sm menu-toggle" onclick="toggleSidebarMobile()" aria-label="القائمة">☰</button>
          </div>
          <span>نظام التحليل المالي ومطابقة النوايا ERP</span>
          <span class="reg-badge">${escHtml(meta.reg)}</span>
        </div>
        <div class="nav-links">
          ${navItems.map(item => `
            <a href="${item.href}" class="nav-link ${item.id === activePage ? 'active' : ''}">
              <span>${item.icon}</span><span>${item.label}</span>
            </a>
          `).join('')}
        </div>
      </div>
      <div class="sidebar-foot">
        <div>نظام التحليل المالي الموحد</div>
        <div>تحديث قاعدة البيانات: <b>${escHtml(meta.updated)}</b></div>
        <div>النطاق: 2022 – أكتوبر 2026 وموازنة 2027</div>
      </div>
    `;
  }

  const topbarEl = document.getElementById('topbar');
  if (topbarEl) {
    topbarEl.innerHTML = `
      <div class="topbar-title-wrap">
        <div>
          <h1>${escHtml(pageTitle)}</h1>
          ${pageSubtitle ? `<div class="topbar-sub">${escHtml(pageSubtitle)}</div>` : ''}
        </div>
      </div>
      <div class="topbar-actions">
        <button id="themeToggleBtn" class="btn outline" onclick="toggleTheme()"></button>
        <a href="data/LifeMakers_Alex_Master_Data_2024_2026.csv" download class="btn green">📥 تحميل البيانات الموحدة CSV</a>
        <button class="btn" onclick="window.print()">🖨️ طباعة التقرير PDF</button>
      </div>
    `;
    updateThemeBtnLabel();

    // Inject print-only header right after topbar
    let printHdr = document.getElementById('printHeader');
    if (!printHdr) {
      printHdr = document.createElement('div');
      printHdr.id = 'printHeader';
      printHdr.className = 'print-header';
      topbarEl.insertAdjacentElement('afterend', printHdr);
    }
    const todayStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    printHdr.innerHTML = `
      <div><b>${escHtml(meta.org)}</b> — ${escHtml(meta.reg)}</div>
      <div>التقرير: <b>${escHtml(pageTitle)}</b> | تاريخ الطباعة: ${escHtml(todayStr)}</div>
    `;
  }
}

function downloadTableCSV(tableId, filename) {
  const table = document.getElementById(tableId);
  if (!table) return;
  let csv = '\uFEFF';
  for (const row of table.rows) {
    const cols = [];
    for (const cell of row.cells) {
      const txt = cell.innerText.replace(/\r?\n/g, ' ').replace(/,/g, '').replace(/"/g, '""').trim();
      cols.push('"' + txt + '"');
    }
    csv += cols.join(',') + '\n';
  }
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
