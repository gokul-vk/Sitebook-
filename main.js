/* SiteBook - Main Navigation, Dashboard & Sites Module (Synced with Suspense & Vendor Payments) */
let currentPage = 'dashboard';

const DRAWER_ITEMS = [
  {id:'dashboard', ico:'🏠', ta:'முகப்பு', en:'Dashboard'},
  {id:'projects', ico:'📋', ta:'சைட்டுகள்', en:'Projects'},
  {id:'labour', ico:'👷', ta:'ஆட்கள்', en:'Labour'},
  {id:'materials', ico:'🧱', ta:'பொருள் & வாகனங்கள்', en:'Materials & Vehicles'},
  {id:'accounts', ico:'💰', ta:'அக்கவுண்ட்ஸ்', en:'Accounts'},
  {id:'calculators', ico:'🧮', ta:'கால்குலேட்டர்கள் (19)', en:'Calculators (19)'},
  {id:'mbook', ico:'📏', ta:'அளவு புத்தகம்', en:'Measurement Book'},
  {id:'dpr', ico:'📝', ta:'தினசரி அறிக்கை', en:'Daily Report'},
  {id:'photos', ico:'📸', ta:'சைட் போட்டோ', en:'Site Photos'},
  {id:'reminders', ico:'🔔', ta:'நினைவூட்டல்கள்', en:'Reminders'},
  {id:'reports', ico:'📊', ta:'PDF அறிக்கைகள்', en:'PDF Reports'},
  {id:'settings', ico:'⚙️', ta:'அமைப்புகள் & பாதுகாப்பு', en:'Settings & Security'}
];

function mainRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function mainEsc(str) {
  if (typeof esc === 'function') return esc(str);
  return String(str || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function getDashSuspense() {
  if (typeof getTotalPendingSuspense === 'function') return getTotalPendingSuspense();
  if (!Array.isArray(db.suspense)) return 0;
  return mainRound2(db.suspense.reduce((sum, p) => {
    const bal = (p.txns || []).reduce((s, x) => s + (x.type === 'give' ? Number(x.amt) : -Number(x.amt)), 0);
    return sum + bal;
  }, 0));
}

function applyLang() {
  const l = db.settings.lang || 'ta';
  document.getElementById('appTitle').textContent = t('app_title');
  document.getElementById('drawerTitle').textContent = t('app_title');
  document.getElementById('langBtn').textContent = l === 'ta' ? 'EN' : 'தமிழ்';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (I18N[l] && I18N[l][k]) el.textContent = I18N[l][k];
  });
  if (typeof initLabourSelects === 'function') initLabourSelects();
  renderDrawer();
}

function toggleLang() {
  db.settings.lang = db.settings.lang === 'ta' ? 'en' : 'ta';
  saveDb(); applyLang(); renderAll();
}

function applyTheme() {
  document.body.classList.toggle('light', db.settings.theme === 'light');
}

function toggleTheme() {
  db.settings.theme = db.settings.theme === 'light' ? 'dark' : 'light';
  saveDb(); applyTheme();
}

function renderDrawer() {
  const l = db.settings.lang || 'ta';
  document.getElementById('drawerList').innerHTML = DRAWER_ITEMS.map(i =>
    `<div class="drawer-item ${currentPage === i.id ? 'active' : ''}" onclick="navTo('${i.id}');closeDrawer();">
      <span style="font-size:17px;">${i.ico}</span><span>${l === 'ta' ? i.ta : i.en}</span>
    </div>`
  ).join('');
}

function openDrawer() {
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
}

function closeDrawer() {
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('open');
}

function closeAllCustomOverlays() {
  if (typeof closeSusSubModal === 'function') closeSusSubModal();
  if (typeof closeSuspenseModal === 'function') closeSuspenseModal();
  if (typeof closeLabModal === 'function') closeLabModal();
  if (typeof closeVendorSettleModal === 'function') closeVendorSettleModal();
  if (typeof closeDelModal === 'function') closeDelModal();
}

function navTo(page) {
  closeModals();
  currentPage = page;
  if (page === 'labour' && typeof closeTeamDetail === 'function') closeTeamDetail();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const bn = document.getElementById('bn-' + page);
  if (bn) bn.classList.add('active');
  renderDrawer(); renderAll();
  if (page === 'settings' && typeof refreshPermStatus === 'function') refreshPermStatus();
  window.scrollTo(0, 0);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
  closeAllCustomOverlays();
}

function populateSiteSelects() {
  const opts = db.sites.length
    ? db.sites.map(s => `<option value="${s.id}">${mainEsc(s.name)}</option>`).join('')
    : `<option value="0">-- ${t('no_data')} --</option>`;
  ['dprSite', 'photoSite', 'repSite', 'matBuySite', 'accSite'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = opts;
  });
}

function renderAll() {
  if (typeof ensureDbSchema === 'function') ensureDbSchema();
  populateSiteSelects(); renderDashboard(); renderSites();
  if (typeof renderLabour === 'function') renderLabour();
  if (typeof renderMaterials === 'function') renderMaterials();
  if (typeof renderAccounts === 'function') renderAccounts();
  if (typeof renderCalcGrid === 'function') renderCalcGrid();
  if (typeof renderMbook === 'function') renderMbook();
  if (typeof renderDpr === 'function') renderDpr();
  if (typeof renderPhotos === 'function') renderPhotos();
  if (typeof renderReminders === 'function') renderReminders();
}

function renderDashboard() {
  const l = db.settings.lang || 'ta';
  const active = getActiveSite();
  if (active) {
    document.getElementById('heroSiteName').textContent = active.name;
    document.getElementById('heroSiteLoc').textContent = active.loc;
  } else {
    document.getElementById('heroSiteName').textContent = t('add_site');
    document.getElementById('heroSiteLoc').textContent = l === 'ta'
      ? 'உங்கள் முதல் சைட்டைப் பதிவு செய்யவும்'
      : 'Tap to add your first site';
  }

  const totalIn = mainRound2(db.accounts.filter(a => a.type === 'in').reduce((s, a) => s + Number(a.amt || 0), 0));
  const totalOut = mainRound2(db.accounts.filter(a => a.type === 'out').reduce((s, a) => s + Number(a.amt || 0), 0));
  const pendingSus = getDashSuspense();
  const netBal = mainRound2(totalIn - totalOut - pendingSus);

  document.getElementById('dashIn').textContent = '₹' + totalIn.toLocaleString('en-IN');
  document.getElementById('dashOut').textContent = '₹' + totalOut.toLocaleString('en-IN');
  document.getElementById('dashBal').textContent = '₹' + netBal.toLocaleString('en-IN');

  document.getElementById('dashSalarySummary').innerHTML = (db.teams.length && typeof getTeamWeekData === 'function')
    ? db.teams.map(tObj => {
        const w = getTeamWeekData(tObj, 0);
        const gross = mainRound2(calcTeamWeekGross(tObj, w));
        const adv = mainRound2(w.adv || 0);
        const bal = mainRound2(gross - adv);
        return `<div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="navTo('labour');openTeamDetail(${tObj.id});">
          <div><b>${mainEsc(tObj.name)}</b><div style="font-size:11px;color:var(--muted);">₹${gross.toLocaleString('en-IN')} | Adv: ₹${adv.toLocaleString('en-IN')}</div></div>
          <span class="badge ${w.settled ? 'badge-green' : ''}">${w.settled ? t('paid') : t('bal_short') + ' ₹' + bal.toLocaleString('en-IN')}</span>
        </div>`;
      }).join('')
    : `<p style="color:var(--muted);font-size:12px;">${t('no_data')}</p>`;
}

function openCashBreakdown() {
  const compIn = mainRound2(db.accounts.filter(a => a.type === 'in' && a.source === 'company').reduce((s, a) => s + Number(a.amt || 0), 0));
  const compOut = mainRound2(db.accounts.filter(a => a.type === 'out' && a.source === 'company').reduce((s, a) => s + Number(a.amt || 0), 0));
  const otherIn = mainRound2(db.accounts.filter(a => a.type === 'in' && a.source === 'other').reduce((s, a) => s + Number(a.amt || 0), 0));
  const otherOut = mainRound2(db.accounts.filter(a => a.type === 'out' && a.source === 'other').reduce((s, a) => s + Number(a.amt || 0), 0));
  const pendingSus = getDashSuspense();

  let html = `
    <div class="list-item row-between"><b>${t('cat_comp')}</b><b class="c-green">₹${compIn.toLocaleString('en-IN')}</b></div>
    <div class="list-item row-between"><b>${t('cat_comp_out')}</b><b class="c-red">₹${compOut.toLocaleString('en-IN')}</b></div>
  `;

  if (otherIn > 0 || otherOut > 0) {
    html += `<div class="list-item"><b>${t('cat_other_in')} / ${t('cat_other_out')}</b>
      <div class="row-between" style="margin-top:4px;font-size:12px;">
        <span class="c-green">${t('cash_in')}: ₹${otherIn.toLocaleString('en-IN')}</span>
        <span class="c-red">${t('cash_out')}: ₹${otherOut.toLocaleString('en-IN')}</span>
      </div>
    </div>`;
  }

  html += `<div class="list-item row-between" onclick="closeModals();if(typeof openSuspenseModal==='function')openSuspenseModal();" style="cursor:pointer;border:1px solid #f59e0b;">
    <b>${t('suspense')} ↗</b><b style="color:#f59e0b;">₹${pendingSus.toLocaleString('en-IN')}</b>
  </div>`;

  db.sites.forEach(s => {
    const sIn = mainRound2(db.accounts.filter(a => a.type === 'in' && a.siteId == s.id).reduce((sum, a) => sum + Number(a.amt || 0), 0));
    const sOut = mainRound2(db.accounts.filter(a => a.type === 'out' && a.siteId == s.id).reduce((sum, a) => sum + Number(a.amt || 0), 0));
    html += `<div class="list-item"><b>🏗️ ${mainEsc(s.name)}</b><div class="row-between" style="margin-top:4px;font-size:12px;"><span class="c-green">${t('cash_in')}: ₹${sIn.toLocaleString('en-IN')}</span><span class="c-red">${t('cash_out')}: ₹${sOut.toLocaleString('en-IN')}</span></div></div>`;
  });

  document.getElementById('cashBreakBody').innerHTML = html;
  openModal('modalCashBreak');
}

/* PROJECTS + PRIMARY SITE + SITE DETAIL */
function renderSites() {
  const active = getActiveSite();
  document.getElementById('sitesList').innerHTML = db.sites.length ? db.sites.map(s => {
    const isPrim = active && active.id === s.id;
    const sExp = mainRound2(db.accounts.filter(a => a.type === 'out' && a.siteId == s.id).reduce((sum, a) => sum + Number(a.amt || 0), 0));
    const sMat = mainRound2(db.purchases.filter(p => p.siteId == s.id).reduce((sum, p) => sum + Number(p.total || 0), 0));
    const budL = ((Number(s.budget) || 0) / 100000).toFixed(1);
    return `<div class="card">
      <div class="row-between">
        <b onclick="openSiteDetail(${s.id})" style="cursor:pointer;">🏗️ ${mainEsc(s.name)} ${isPrim ? `<span class="badge badge-green">★ ${t('primary')}</span>` : ''}</b>
        <div class="row" style="gap:4px;">
          ${!isPrim ? `<button class="btn btn-sm btn-dark" onclick="setPrimarySite(${s.id})" title="${t('set_primary')}">★</button>` : ''}
          <button class="btn btn-sm btn-dark" onclick="openSiteModal(${s.id})">✏️</button>
          <button class="btn btn-sm btn-red" onclick="delItem('sites',${s.id})">🗑️</button>
        </div>
      </div>
      <div style="font-size:11px;color:var(--muted);margin:3px 0;">📍 ${mainEsc(s.loc)}</div>
      <div class="cash-box" style="margin-top:6px;cursor:pointer;" onclick="openSiteDetail(${s.id})">
        <div class="cash-pill"><div class="lbl">${t('lbl_bud')}</div><div class="val">₹${budL}L</div></div>
        <div class="cash-pill"><div class="lbl">${t('cash_out')}</div><div class="val c-red">₹${sExp.toLocaleString('en-IN')}</div></div>
        <div class="cash-pill"><div class="lbl">${t('nav_mat')}</div><div class="val c-gold">₹${sMat.toLocaleString('en-IN')}</div></div>
      </div>
    </div>`;
  }).join('') : `<div class="card" style="text-align:center;color:var(--muted);">${t('add_site')}</div>`;
}

function setPrimarySite(id) {
  db.settings.activeSiteId = id;
  saveDb(); renderAll();
}

function openSiteDetail(id) {
  const s = db.sites.find(x => x.id === id);
  if (!s) return;
  const sIn = mainRound2(db.accounts.filter(a => a.type === 'in' && a.siteId == id).reduce((sum, a) => sum + Number(a.amt || 0), 0));
  const sOut = mainRound2(db.accounts.filter(a => a.type === 'out' && a.siteId == id).reduce((sum, a) => sum + Number(a.amt || 0), 0));
  const sMat = db.purchases.filter(p => p.siteId == id);
  const rawCred = sMat.filter(p => p.payMode === 'credit').reduce((sum, p) => sum + Number(p.total || 0), 0);
  const paidCred = (db.vendorPayments || []).filter(vp => vp.siteId == id).reduce((sum, vp) => sum + Number(vp.amt || 0), 0);
  const sCred = Math.max(0, mainRound2(rawCred - paidCred));

  document.getElementById('siteDetailTitle').textContent = `🏗️ ${s.name}`;
  document.getElementById('siteDetailBody').innerHTML = `
    <div class="cash-box" style="margin-bottom:10px;">
      <div class="cash-pill"><div class="lbl">${t('cash_in')}</div><div class="val c-green">₹${sIn.toLocaleString('en-IN')}</div></div>
      <div class="cash-pill"><div class="lbl">${t('cash_out')}</div><div class="val c-red">₹${sOut.toLocaleString('en-IN')}</div></div>
      <div class="cash-pill"><div class="lbl">${t('credit_due')}</div><div class="val c-gold">₹${sCred.toLocaleString('en-IN')}</div></div>
    </div>
    <div class="sec-title"><span>${t('p_mat')} (${sMat.length})</span></div>
    ${sMat.slice(0, 10).map(p => `<div class="list-item row-between"><span>${mainEsc(p.item)} (${p.date})</span><b>₹${mainRound2(p.total).toLocaleString('en-IN')}</b></div>`).join('') || `<p style="color:var(--muted);font-size:12px;">${t('no_data')}</p>`}
  `;
  openModal('modalSiteDetail');
}

function openSiteModal(id) {
  document.getElementById('editSiteId').value = id || 0;
  if (id) {
    const s = db.sites.find(x => x.id === id);
    if (!s) return;
    document.getElementById('siteModalTitle').textContent = t('edit_site');
    document.getElementById('newSiteName').value = s.name;
    document.getElementById('newSiteLoc').value = s.loc;
    document.getElementById('newSiteBudget').value = s.budget;
  } else {
    document.getElementById('siteModalTitle').textContent = t('add_site');
    document.getElementById('newSiteName').value = '';
    document.getElementById('newSiteLoc').value = '';
    document.getElementById('newSiteBudget').value = '';
  }
  openModal('modalSite');
}

function saveSite() {
  const id = Number(document.getElementById('editSiteId').value);
  const name = document.getElementById('newSiteName').value.trim();
  if (!name) return;
  const loc = document.getElementById('newSiteLoc').value.trim() || 'Tamil Nadu';
  const budget = mainRound2(document.getElementById('newSiteBudget').value);
  if (id) {
    const s = db.sites.find(x => x.id === id);
    if (s) { s.name = name; s.loc = loc; s.budget = budget; }
  } else {
    const newId = Date.now();
    db.sites.push({ id: newId, name, loc, budget });
    if (!db.settings.activeSiteId) db.settings.activeSiteId = newId;
  }
  saveDb(); closeModals(); renderAll();
}
