/* SiteBook - Final Bug-Free Accounts Module (Completed Site Edit Safe + Company Expense + Custom Other) */
let accFilter = 'all';
let _accLastUid = 0;

function accUid() {
  const now = Date.now();
  _accLastUid = now > _accLastUid ? now : _accLastUid + 1;
  return _accLastUid;
}

function accRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function accEsc(str) {
  if (typeof esc === 'function') return esc(str);
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function accToday() {
  if (typeof getLocalToday === 'function') return getLocalToday();
  return typeof TODAY !== 'undefined' && TODAY ? TODAY : new Date().toISOString().split('T')[0];
}

function isAccEnglish() {
  return !!(typeof db !== 'undefined' && db.settings && db.settings.lang === 'en');
}

function getCompOutLabel() {
  return isAccEnglish() ? 'Company Expense' : 'கம்பெனி செலவு';
}

function ensureAccOtherBox() {
  let wrap = document.getElementById('accOtherWrap');
  if (wrap) return wrap;

  const siteWrap = document.getElementById('accSiteWrap');
  if (!siteWrap) return null;

  const sampleInput = document.getElementById('accNote') || document.getElementById('accSite');
  const sampleLabel = siteWrap.querySelector('label');

  wrap = document.createElement('div');
  wrap.id = 'accOtherWrap';
  wrap.className = siteWrap.className || '';
  wrap.style.display = 'none';

  const lbl = document.createElement('label');
  lbl.id = 'accOtherLabel';
  if (sampleLabel) lbl.className = sampleLabel.className;

  const inp = document.createElement('input');
  inp.type = 'text';
  inp.id = 'accOtherInput';
  if (sampleInput) inp.className = sampleInput.className;

  wrap.appendChild(lbl);
  wrap.appendChild(inp);
  siteWrap.insertAdjacentElement('afterend', wrap);
  return wrap;
}

function ensureSiteOptionInSelect(sel, siteId) {
  if (!sel || !siteId) return;
  const exists = Array.from(sel.options).some(o => String(o.value) === String(siteId));
  if (!exists) {
    const s = (db.sites || []).find(x => String(x.id) === String(siteId));
    if (s) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name + (s.completed ? ' (✓)' : '');
      opt.setAttribute('data-temp-site', '1');
      sel.appendChild(opt);
    }
  }
}

function openAccModal(type, editId = 0) {
  if (!Array.isArray(db.accounts)) db.accounts = [];
  ensureAccOtherBox();

  const siteEl = document.getElementById('accSite');
  if (siteEl) {
    Array.from(siteEl.querySelectorAll('option[data-temp-site="1"]')).forEach(o => o.remove());
  }

  document.getElementById('editAccId').value = editId;
  document.getElementById('accType').value = type;
  document.getElementById('accModalTitle').textContent = editId
    ? '✏️ Edit'
    : (type === 'in' ? t('btn_in') : t('btn_out'));

  document.getElementById('accSource').innerHTML = type === 'in'
    ? `<option value="company">${t('cat_comp')}</option>
       <option value="site">${t('cat_site_in')}</option>
       <option value="other">${t('cat_other_in')}</option>`
    : `<option value="site">${t('cat_site_out')}</option>
       <option value="company">${getCompOutLabel()}</option>
       <option value="shop">${t('cat_shop')}</option>
       <option value="veh">${t('cat_veh')}</option>
       <option value="labour">${t('cat_labour')}</option>
       <option value="other">${t('cat_other_out')}</option>`;

  const otherLbl = document.getElementById('accOtherLabel');
  const otherInp = document.getElementById('accOtherInput');
  if (otherLbl && otherInp) {
    otherLbl.textContent = type === 'in'
      ? (isAccEnglish() ? 'Other Income Details' : 'இதர வரவு விபரம் (டைப் செய்யவும்)')
      : (isAccEnglish() ? 'Other Expense Details' : 'இதர செலவு விபரம் (டைப் செய்யவும்)');
    otherInp.placeholder = type === 'in'
      ? (isAccEnglish() ? 'e.g., Scrap sale / Person name' : 'உதா: பழைய பொருள் விற்பனை / நபர் பெயர்')
      : (isAccEnglish() ? 'e.g., Tea / Stationery / Urgent' : 'உதா: டீ / ஸ்டேஷனரி / அவசரச் செலவு');
  }

  const amtEl = document.getElementById('accAmt');
  if (amtEl) amtEl.style.borderColor = '';

  if (editId) {
    const a = db.accounts.find(x => x.id === editId);
    if (a) {
      document.getElementById('accDate').value = a.date || accToday();
      document.getElementById('accSource').value = a.source || 'site';
      if (siteEl && a.siteId) {
        ensureSiteOptionInSelect(siteEl, a.siteId);
        siteEl.value = a.siteId;
      }
      if (otherInp) otherInp.value = a.otherLabel || '';
      document.getElementById('accNote').value = a.note || '';
      document.getElementById('accAmt').value = a.amt || '';
    }
  } else {
    document.getElementById('accDate').value = accToday();
    document.getElementById('accAmt').value = '';
    document.getElementById('accNote').value = '';
    if (otherInp) otherInp.value = '';
    const act = typeof getActiveSite === 'function' ? getActiveSite() : null;
    if (siteEl && act) siteEl.value = act.id;
  }

  onAccSourceChange();
  openModal('modalAcc');
}

function onAccSourceChange() {
  ensureAccOtherBox();
  const src = document.getElementById('accSource').value;
  const siteWrap = document.getElementById('accSiteWrap');
  const otherWrap = document.getElementById('accOtherWrap');

  if (src === 'company') {
    if (siteWrap) siteWrap.style.display = 'none';
    if (otherWrap) otherWrap.style.display = 'none';
  } else if (src === 'other') {
    if (siteWrap) siteWrap.style.display = 'none';
    if (otherWrap) otherWrap.style.display = 'block';
  } else {
    if (siteWrap) siteWrap.style.display = 'block';
    if (otherWrap) otherWrap.style.display = 'none';
  }
}

function saveAccount() {
  if (!Array.isArray(db.accounts)) db.accounts = [];
  const editId = Number(document.getElementById('editAccId').value);
  const type = document.getElementById('accType').value;
  const source = document.getElementById('accSource').value;
  const amtEl = document.getElementById('accAmt');
  const amt = accRound2(amtEl.value);

  if (!amt || amt <= 0) {
    amtEl.style.borderColor = '#ef4444';
    amtEl.focus();
    return;
  }
  amtEl.style.borderColor = '';

  const otherInp = document.getElementById('accOtherInput');
  const siteEl = document.getElementById('accSite');
  const otherLabel = source === 'other' && otherInp ? otherInp.value.trim() : '';
  const siteId = (source === 'company' || source === 'other') ? 0 : (siteEl ? Number(siteEl.value) || 0 : 0);
  const date = document.getElementById('accDate').value || accToday();
  const rawNote = document.getElementById('accNote').value.trim();
  const defaultNote = source === 'company' && type === 'out'
    ? getCompOutLabel()
    : (otherLabel || (type === 'in' ? t('cash_in') : t('cash_out')));
  const note = rawNote || defaultNote;

  if (editId) {
    const a = db.accounts.find(x => x.id === editId);
    if (a) Object.assign(a, { type, source, siteId, otherLabel, date, note, amt });
  } else {
    db.accounts.unshift({
      id: accUid(),
      type,
      source,
      siteId,
      otherLabel,
      date,
      note,
      amt
    });
  }

  saveDb();
  closeModals();
  renderAll();
}

function setAccFilter(f, btn) {
  accFilter = f;
  btn.parentElement.querySelectorAll('.tab-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('accDateBox').style.display = f === 'date' ? 'block' : 'none';
  document.getElementById('accRangeBox').style.display = f === 'range' ? 'block' : 'none';
  renderAccounts();
}

function getAccSourceDisplay(a) {
  if (a.source === 'company') {
    return a.type === 'in' ? t('cat_comp') : getCompOutLabel();
  }
  if (a.source === 'other') {
    const base = a.type === 'in' ? t('cat_other_in') : t('cat_other_out');
    return a.otherLabel ? `${base} • ${a.otherLabel}` : base;
  }
  const site = (db.sites || []).find(s => s.id == a.siteId);
  if (site && site.name) return site.name;

  const catMap = {
    site: a.type === 'in' ? t('cat_site_in') : t('cat_site_out'),
    shop: t('cat_shop'),
    veh: t('cat_veh'),
    labour: t('cat_labour')
  };
  return catMap[a.source] || a.source;
}

function renderAccounts() {
  if (!Array.isArray(db.accounts)) db.accounts = [];
  let list = db.accounts;
  if (accFilter === 'today') list = list.filter(a => a.date === accToday());
  if (accFilter === 'date') {
    const d = document.getElementById('accSpecDate').value;
    if (d) list = list.filter(a => a.date === d);
  }
  if (accFilter === 'range') {
    const f = document.getElementById('accFromDate').value;
    const to = document.getElementById('accToDate').value;
    if (f) list = list.filter(a => a.date >= f);
    if (to) list = list.filter(a => a.date <= to);
  }

  const fIn = accRound2(list.filter(a => a.type === 'in').reduce((s, a) => s + Number(a.amt || 0), 0));
  const fOut = accRound2(list.filter(a => a.type === 'out').reduce((s, a) => s + Number(a.amt || 0), 0));
  const totalSus = typeof getTotalPendingSuspense === 'function' ? getTotalPendingSuspense() : 0;
  const fSus = accFilter === 'all' ? totalSus : 0;
  const fNet = accRound2(fIn - fOut - fSus);
  const susLbl = accFilter === 'all'
    ? (isAccEnglish() ? '⏳ Suspense ↗' : '⏳ சஸ்பென்ஸ் ↗')
    : (isAccEnglish() ? '⏳ Total Suspense ↗' : '⏳ மொத்த சஸ்பென்ஸ் ↗');

  document.getElementById('accSummaryBanner').innerHTML = `<div class="cash-box" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
    <div class="cash-pill"><div class="lbl">${t('cash_in')}</div><div class="val c-green">₹${fIn.toLocaleString('en-IN')}</div></div>
    <div class="cash-pill"><div class="lbl">${t('cash_out')}</div><div class="val c-red">₹${fOut.toLocaleString('en-IN')}</div></div>
    <div class="cash-pill" onclick="if(typeof openSuspenseModal==='function')openSuspenseModal()" style="cursor:pointer;border:1px solid #f59e0b;"><div class="lbl">${susLbl}</div><div class="val" style="color:#f59e0b;">₹${totalSus.toLocaleString('en-IN')}</div></div>
    <div class="cash-pill"><div class="lbl">${t('net')}</div><div class="val c-gold">₹${fNet.toLocaleString('en-IN')}</div></div>
  </div>`;

  document.getElementById('accList').innerHTML = list.map(a => {
    const sName = getAccSourceDisplay(a);
    const actionBtns = a.fromSuspense
      ? `<button class="btn btn-sm btn-dark" onclick="if(typeof openSuspenseModal==='function')openSuspenseModal()" title="${isAccEnglish() ? 'Edit in Suspense' : 'சஸ்பென்ஸில் திருத்தவும்'}">⏳</button>`
      : `<button class="btn btn-sm btn-dark" onclick="openAccModal('${a.type}',${a.id})">✏️</button>
         <button class="btn btn-sm btn-red" onclick="delItem('accounts',${a.id})">🗑️</button>`;

    return `<div class="list-item row-between">
      <div><b>${accEsc(a.note)}</b><div style="font-size:10px;color:var(--muted);">📅 ${a.date} • ${accEsc(sName)}</div></div>
      <div class="row" style="gap:4px;">
        <b class="${a.type === 'in' ? 'c-green' : 'c-red'}">${a.type === 'in' ? '+' : '−'}₹${accRound2(a.amt).toLocaleString('en-IN')}</b>
        ${actionBtns}
      </div>
    </div>`;
  }).join('') || `<p style="color:var(--muted);text-align:center;">${t('no_data')}</p>`;
}
