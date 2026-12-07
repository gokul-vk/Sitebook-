/* SiteBook - Final Bug-Free Materials & Vehicles Module (Completed Site Safe + ₹0 Validation + TA/EN) */
const MAT_ITEMS = [
  { n: 'சிமெண்ட் / Cement', q: ['OPC 53', 'PPC', 'OPC 43', 'White'], u: ['Bags', 'Ton'] },
  { n: 'TMT கம்பி / Steel', q: ['Fe 550D', 'Fe 500D', 'Binding Wire'], u: ['Kg', 'Ton', 'Nos'] },
  { n: 'M-Sand / மணல்', q: ['M-Sand', 'P-Sand', 'River Sand'], u: ['Unit', 'Load'] },
  { n: 'ஜல்லி / Aggregate', q: ['20mm', '12mm', '40mm', '6mm'], u: ['Unit', 'Load'] },
  { n: 'செங்கல் / Bricks', q: ['Chamber', 'Country', 'Fly Ash'], u: ['Nos', 'Load'] },
  { n: 'ஹாலோ / AAC Block', q: ['4" Solid', '6" Solid', '8" Solid', 'AAC'], u: ['Nos', 'Load'] },
  { n: 'கிராவல் / Gravel', q: ['Gravel', 'Red Soil', 'Stone'], u: ['Unit', 'Load'] },
  { n: 'டைல்ஸ் / Tiles', q: ['Vitrified', 'Ceramic', 'Parking'], u: ['Sq.ft', 'Box'] },
  { n: 'கிரானைட் / Granite', q: ['Black', 'Color', 'Kadappa'], u: ['Sq.ft', 'Nos'] },
  { n: 'பெயிண்ட் / Paint', q: ['Interior', 'Exterior', 'Putty', 'Primer'], u: ['Ltr', 'Kg', 'Bucket'] },
  { n: 'Electrical Wire/Pipe', q: ['1.5mm', '2.5mm', '4mm', 'PVC'], u: ['Coil', 'Len', 'Nos'] },
  { n: 'Switch / MCB / Light', q: ['Modular', 'MCB', 'LED'], u: ['Nos', 'Box'] },
  { n: 'Plumbing Pipe', q: ['UPVC', 'CPVC', 'SWR'], u: ['Len', 'Nos'] },
  { n: 'Sanitary Fittings', q: ['Closet', 'Basin', 'Tap'], u: ['Nos', 'Set'] },
  { n: 'Wood / Door / Ply', q: ['Teak', 'Plywood', 'WPC'], u: ['Cu.ft', 'Sheet', 'Nos'] },
  { n: 'Window & Grill', q: ['UPVC', 'MS Grill'], u: ['Sq.ft', 'Kg'] },
  { n: 'Waterproofing', q: ['Dr.Fixit', 'SBR'], u: ['Ltr', 'Bag'] },
  { n: 'Centering Items', q: ['Cover Block', 'Oil', 'Nails'], u: ['Kg', 'Ltr'] },
  { n: 'False Ceiling / POP', q: ['Gypsum', 'GI', 'POP'], u: ['Sheet', 'Bag'] },
  { n: 'Hardware & Locks', q: ['Hinges', 'Screws'], u: ['Nos', 'Box'] },
  { n: 'Tank & Motor', q: ['1000L', '2000L', 'Motor'], u: ['Nos'] },
  { n: 'Safety & Tools', q: ['Helmet', 'Gloves'], u: ['Nos'] },
  { n: '➕ Custom / இதர', q: ['General'], u: ['Nos', 'Kg', 'Ltr'] }
];

const VEHICLES = [
  { n: 'JCB Backhoe', modes: ['Hourly (Hr)', 'Minimum', 'Day'] },
  { n: 'Water Lorry', modes: ['Load', 'Trip'] },
  { n: 'Tipper Lorry', modes: ['Load', 'Unit', 'Km'] },
  { n: 'Tractor', modes: ['Load', 'Hourly'] },
  { n: 'Hitachi', modes: ['Hourly', 'Day'] },
  { n: 'Concrete Mixer', modes: ['Day', 'Bag', 'm³'] },
  { n: 'Tata Ace / Pickup', modes: ['Trip', 'Fixed'] },
  { n: 'Crane', modes: ['Hourly', 'Shift'] }
];

let matTab = 'shops', matFilter = 'all';
let _matLastUid = 0;
let _matSettleCtx = null;
let _matDelKey = null;
let _matDelTimer = null;
const _matExpandedVendorPay = {};

function matUid() {
  const now = Date.now();
  _matLastUid = now > _matLastUid ? now : _matLastUid + 1;
  return _matLastUid;
}

function matRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function matEsc(str) {
  if (typeof esc === 'function') return esc(str);
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function matToday() {
  if (typeof getLocalToday === 'function') return getLocalToday();
  return typeof TODAY !== 'undefined' && TODAY ? TODAY : new Date().toISOString().split('T')[0];
}

function isMatEn() {
  return !!(typeof db !== 'undefined' && db.settings && db.settings.lang === 'en');
}

function ensureMatDb() {
  if (typeof db === 'undefined') return false;
  if (!Array.isArray(db.shops)) db.shops = [];
  if (!Array.isArray(db.vehVendors)) db.vehVendors = [];
  if (!Array.isArray(db.purchases)) db.purchases = [];
  if (!Array.isArray(db.vendorPayments)) db.vendorPayments = [];
  if (!Array.isArray(db.accounts)) db.accounts = [];
  if (!Array.isArray(db.sites)) db.sites = [];
  return true;
}

function ensureMatSiteOption(sel, siteId) {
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

function initMatPayUI() {
  if (!document.body || document.getElementById('sb-mat-pay-overlay')) return;

  if (!document.getElementById('sb-mat-pay-style')) {
    const st = document.createElement('style');
    st.id = 'sb-mat-pay-style';
    st.textContent = `
      #sb-mat-pay-overlay {
        display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82);
        z-index: 10003; align-items: center; justify-content: center; padding: 16px;
      }
      #sb-mat-pay-overlay.open { display: flex; }
      .sb-mat-popup {
        background: #181c26; color: #f3f4f6; width: 100%; max-width: 400px;
        border: 1px solid #10b981; border-radius: 16px; padding: 16px; box-sizing: border-box;
      }
      .sb-mat-inp {
        width: 100%; box-sizing: border-box; background: #0f1218; color: #fff;
        border: 1px solid #374151; border-radius: 8px; padding: 10px; margin-bottom: 8px; font-size: 14px;
      }
      .sb-mat-chip {
        display: inline-block; background: #064e3b; color: #34d399; border: 1px solid #10b981;
        border-radius: 20px; padding: 4px 10px; font-size: 11px; font-weight: 700;
        margin-bottom: 8px; cursor: pointer;
      }
      .sb-mat-err { color: #f87171; font-size: 12px; margin: -2px 0 8px; display: none; }
      .sb-mat-pay-hist {
        margin-top: 6px; padding-top: 6px; border-top: 1px dashed #2b3242; font-size: 11px; color: #d1d5db;
      }
      .sb-mat-pay-row {
        display: flex; justify-content: space-between; align-items: center; padding: 4px 0; gap: 6px;
      }
      .sb-mat-del-ok { background: #dc2626 !important; color: #fff !important; }
    `;
    document.head.appendChild(st);
  }

  const ov = document.createElement('div');
  ov.id = 'sb-mat-pay-overlay';
  ov.innerHTML = `
    <div class="sb-mat-popup">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div id="sbMatPayTitle" style="font-size:15px;font-weight:700;color:#34d399;"></div>
        <button onclick="closeVendorSettleModal()" style="background:#1f2937;color:#fff;border:none;border-radius:8px;width:30px;height:30px;">✕</button>
      </div>
      <div id="sbMatPayQuick"></div>
      <input id="sbMatPayAmt" type="number" step="any" class="sb-mat-inp" placeholder="செட்டில் தொகை ₹">
      <input id="sbMatPayDate" type="date" class="sb-mat-inp">
      <select id="sbMatPaySite" class="sb-mat-inp"></select>
      <input id="sbMatPayNote" type="text" class="sb-mat-inp" placeholder="குறிப்பு (உதா: பாக்கி செட்டில் / GPay)">
      <div id="sbMatPayErr" class="sb-mat-err"></div>
      <div id="sbMatPayInfo" style="font-size:11px;color:#9ca3af;margin-bottom:8px;"></div>
      <div style="display:flex;gap:8px;">
        <button id="sbMatPayCancel" onclick="closeVendorSettleModal()" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:700;">ரத்து</button>
        <button id="sbMatPayOk" onclick="saveVendorSettle()" style="flex:1;background:#10b981;color:#052e16;border:none;border-radius:8px;padding:10px;font-weight:700;">செட்டில் செய் ✓</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
}

function showMatPayErr(msg) {
  const el = document.getElementById('sbMatPayErr');
  if (!el) return;
  el.textContent = msg || '';
  el.style.display = msg ? 'block' : 'none';
}

function initMatSelects() {
  ensureMatDb();
  initMatPayUI();
  document.getElementById('matItemSelect').innerHTML = MAT_ITEMS.map((m, i) => `<option value="${i}">${m.n}</option>`).join('');
  document.getElementById('vehSelect').innerHTML = VEHICLES.map((v, i) => `<option value="${i}">${v.n}</option>`).join('');
  onMatItemChange();
  onVehChange();
}

function switchMatTab(tab) {
  matTab = tab;
  document.getElementById('matTabShops').classList.toggle('active', tab === 'shops');
  document.getElementById('matTabVeh').classList.toggle('active', tab === 'vehicles');
  document.getElementById('addVendorBtn').textContent = tab === 'shops' ? t('add_shop') : t('add_veh');
  renderMaterials();
}

function openAddVendorModal() {
  document.getElementById('vendorModalTitle').textContent = matTab === 'shops' ? t('add_shop') : t('add_veh');
  document.getElementById('newVendorName').value = '';
  openModal('modalVendor');
}

function saveVendor() {
  ensureMatDb();
  const name = document.getElementById('newVendorName').value.trim();
  if (!name) return;
  if (matTab === 'shops') db.shops.push({ id: matUid(), name });
  else db.vehVendors.push({ id: matUid(), name });
  saveDb(); closeModals(); renderMaterials();
}

function setMatFilter(f, btn) {
  matFilter = f;
  btn.parentElement.querySelectorAll('.tab-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('matDateBox').style.display = f === 'date' ? 'block' : 'none';
  renderMaterials();
}

function onMatItemChange() {
  const idx = Number(document.getElementById('matItemSelect').value) || 0;
  const item = MAT_ITEMS[idx] || MAT_ITEMS[0];
  document.getElementById('matCustomWrap').style.display = idx === MAT_ITEMS.length - 1 ? 'block' : 'none';
  document.getElementById('matQuality').innerHTML = item.q.map(x => `<option>${x}</option>`).join('');
  document.getElementById('matUnit').innerHTML = item.u.map(x => `<option>${x}</option>`).join('');
}

function onVehChange() {
  const idx = Number(document.getElementById('vehSelect').value) || 0;
  const veh = VEHICLES[idx] || VEHICLES[0];
  document.getElementById('vehMode').innerHTML = veh.modes.map(m => `<option>${m}</option>`).join('');
}

function calcMatTotal() {
  const qty = Number(document.getElementById('matQty').value) || 0;
  const rate = Number(document.getElementById('matRate').value) || 0;
  document.getElementById('matTotal').value = matRound2(qty * rate);
}

function openMatBuy(type, vendorId, editId = 0) {
  ensureMatDb();
  const list = type === 'shop' ? db.shops : db.vehVendors;
  const oldP = editId ? db.purchases.find(x => x.id === editId) : null;
  const vendorName = (list.find(x => x.id === vendorId) || {}).name || (oldP ? oldP.vendorName : 'Vendor');

  const siteSel = document.getElementById('matBuySite');
  if (siteSel) {
    Array.from(siteSel.querySelectorAll('option[data-temp-site="1"]')).forEach(o => o.remove());
  }
  const totEl = document.getElementById('matTotal');
  if (totEl) totEl.style.borderColor = '';

  document.getElementById('editPurchaseId').value = editId;
  document.getElementById('matBuyType').value = type;
  document.getElementById('matBuyVendorId').value = vendorId;
  document.getElementById('matBuyTitle').textContent = editId ? `✏️ ${vendorName}` : vendorName;
  document.getElementById('matShopFields').style.display = type === 'shop' ? 'block' : 'none';
  document.getElementById('matVehFields').style.display = type === 'veh' ? 'block' : 'none';
  document.getElementById('matCustomName').value = '';

  if (oldP) {
    if (siteSel && oldP.siteId) {
      ensureMatSiteOption(siteSel, oldP.siteId);
      siteSel.value = oldP.siteId;
    }
    document.getElementById('matBuyDate').value = oldP.date || matToday();
    document.getElementById('matQty').value = oldP.qty;
    document.getElementById('matRate').value = oldP.rate;
    document.getElementById('matTotal').value = oldP.total;
    document.getElementById('matPayMode').value = oldP.payMode;
    if (type === 'shop' && oldP.itemIdx !== undefined) {
      document.getElementById('matItemSelect').value = oldP.itemIdx;
      onMatItemChange();
      if (oldP.customName) document.getElementById('matCustomName').value = oldP.customName;
      if (oldP.quality) document.getElementById('matQuality').value = oldP.quality;
      if (oldP.unit) document.getElementById('matUnit').value = oldP.unit;
    } else if (type === 'veh' && oldP.vehIdx !== undefined) {
      document.getElementById('vehSelect').value = oldP.vehIdx;
      onVehChange();
      if (oldP.vehMode) document.getElementById('vehMode').value = oldP.vehMode;
    }
  } else {
    document.getElementById('matBuyDate').value = matToday();
    document.getElementById('matQty').value = 1;
    document.getElementById('matRate').value = 0;
    document.getElementById('matTotal').value = 0;
    const act = typeof getActiveSite === 'function' ? getActiveSite() : null;
    if (siteSel && act) siteSel.value = act.id;
  }
  openModal('modalMatBuy');
}

function saveMatPurchase() {
  ensureMatDb();
  const editId = Number(document.getElementById('editPurchaseId').value);
  const type = document.getElementById('matBuyType').value;
  const vendorId = Number(document.getElementById('matBuyVendorId').value);
  const list = type === 'shop' ? db.shops : db.vehVendors;
  const oldP = editId ? db.purchases.find(x => x.id === editId) : null;
  const vendorName = (list.find(x => x.id === vendorId) || {}).name || (oldP ? oldP.vendorName : 'Vendor');
  const siteId = Number(document.getElementById('matBuySite').value) || 0;
  const date = document.getElementById('matBuyDate').value || matToday();
  const qty = matRound2(document.getElementById('matQty').value) || 1;
  const rate = matRound2(document.getElementById('matRate').value);
  const totEl = document.getElementById('matTotal');
  const rawTotal = Number(totEl.value);
  const total = matRound2(rawTotal > 0 ? rawTotal : (qty * rate));

  if (!total || total <= 0) {
    totEl.style.borderColor = '#ef4444';
    totEl.focus();
    if (typeof showDbToast === 'function') {
      showDbToast(isMatEn() ? 'Enter a valid rate or total amount.' : 'சரியான ரேட் அல்லது மொத்தத் தொகையை உள்ளிடவும்.');
    }
    return;
  }
  totEl.style.borderColor = '';

  const payMode = document.getElementById('matPayMode').value;

  let item = '', unit = '', extra = {};
  if (type === 'shop') {
    const idx = Number(document.getElementById('matItemSelect').value) || 0;
    const quality = document.getElementById('matQuality').value;
    const customName = document.getElementById('matCustomName').value.trim();
    const base = idx === MAT_ITEMS.length - 1 ? (customName || 'Custom') : MAT_ITEMS[idx].n;
    item = `${base} (${quality})`;
    unit = document.getElementById('matUnit').value;
    extra = { itemIdx: idx, quality, customName };
  } else {
    const vIdx = Number(document.getElementById('vehSelect').value) || 0;
    const vMode = document.getElementById('vehMode').value;
    item = `${VEHICLES[vIdx].n} (${vMode})`;
    unit = 'Unit';
    extra = { vehIdx: vIdx, vehMode: vMode };
  }

  const pId = editId || matUid();
  if (oldP) {
    Object.assign(oldP, { vendorName, siteId, date, item, qty, unit, rate, total, payMode, ...extra });
  } else {
    db.purchases.unshift({ id: pId, type, vendorId, vendorName, siteId, date, item, qty, unit, rate, total, payMode, ...extra });
  }

  db.accounts = db.accounts.filter(a => a.purchaseId !== pId);
  if (payMode === 'cash' && total > 0) {
    db.accounts.unshift({
      id: matUid(),
      purchaseId: pId,
      type: 'out',
      source: type,
      siteId,
      date,
      note: `${vendorName} - ${item}`,
      amt: total
    });
  }
  saveDb(); closeModals(); renderAll();
}

function getVendorCreditDue(type, vendorId) {
  const totalCred = db.purchases
    .filter(p => p.type === type && p.vendorId === vendorId && p.payMode === 'credit')
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalPaid = db.vendorPayments
    .filter(vp => vp.type === type && vp.vendorId === vendorId)
    .reduce((s, vp) => s + Number(vp.amt || 0), 0);
  return matRound2(totalCred - totalPaid);
}

function openVendorSettleModal(type, vendorId) {
  ensureMatDb();
  initMatPayUI();
  const list = type === 'shop' ? db.shops : db.vehVendors;
  const v = list.find(x => x.id === vendorId);
  if (!v) return;
  const due = getVendorCreditDue(type, vendorId);
  const en = isMatEn();

  _matSettleCtx = { type, vendorId, vendorName: v.name, due };
  showMatPayErr('');

  document.getElementById('sbMatPayTitle').textContent = en ? `💸 ${v.name} — Settle Due` : `💸 ${v.name} — பாக்கி செட்டில்`;
  document.getElementById('sbMatPayQuick').innerHTML = due > 0
    ? `<span class="sb-mat-chip" onclick="document.getElementById('sbMatPayAmt').value=${due}">⚡ ${en ? 'Full Due' : 'முழு பாக்கி'}: ₹${due.toLocaleString('en-IN')}</span>`
    : '';
  document.getElementById('sbMatPayAmt').placeholder = en ? 'Settle Amount ₹' : 'செட்டில் தொகை ₹';
  document.getElementById('sbMatPayAmt').value = due > 0 ? due : '';
  document.getElementById('sbMatPayDate').value = matToday();
  document.getElementById('sbMatPayNote').placeholder = en ? 'Note (e.g., Due Paid / GPay)' : 'குறிப்பு (உதா: பாக்கி செட்டில் / GPay)';
  document.getElementById('sbMatPayNote').value = '';
  document.getElementById('sbMatPayInfo').textContent = en
    ? 'This amount reduces credit due and auto-adds an expense in Accounts.'
    : 'இந்தத் தொகை பாக்கியிலிருந்து குறைந்து, மெயின் அக்கவுண்ட்ஸில் தானாகச் செலவாகப் பதிவாகும்.';
  document.getElementById('sbMatPayCancel').textContent = en ? 'Cancel' : 'ரத்து';
  document.getElementById('sbMatPayOk').textContent = en ? 'Settle ✓' : 'செட்டில் செய் ✓';

  const activeSites = (db.sites || []).filter(s => !s.completed);
  const compSites = (db.sites || []).filter(s => !!s.completed);
  const siteOpts = [...activeSites, ...compSites]
    .map(s => `<option value="${s.id}">${matEsc(s.name)}${s.completed ? ' (✓)' : ''}</option>`).join('');
  document.getElementById('sbMatPaySite').innerHTML = `<option value="0">${en ? 'General / No Site' : 'பொது / சைட் இல்லை'}</option>` + siteOpts;

  document.getElementById('sb-mat-pay-overlay').classList.add('open');
}

function closeVendorSettleModal() {
  const ov = document.getElementById('sb-mat-pay-overlay');
  if (ov) ov.classList.remove('open');
  _matSettleCtx = null;
}

function saveVendorSettle() {
  if (!_matSettleCtx || !ensureMatDb()) return;
  const en = isMatEn();
  const amt = matRound2(document.getElementById('sbMatPayAmt').value);
  if (!amt || amt <= 0) return showMatPayErr(en ? 'Enter a valid settle amount.' : 'சரியான செட்டில் தொகையை உள்ளிடவும்.');
  showMatPayErr('');

  const date = document.getElementById('sbMatPayDate').value || matToday();
  const siteId = Number(document.getElementById('sbMatPaySite').value) || 0;
  const note = document.getElementById('sbMatPayNote').value.trim() || (en ? 'Due Settled' : 'பாக்கி செட்டில்');

  const payId = matUid();
  const accId = matUid();

  db.vendorPayments.unshift({
    id: payId,
    type: _matSettleCtx.type,
    vendorId: _matSettleCtx.vendorId,
    vendorName: _matSettleCtx.vendorName,
    siteId,
    date,
    amt,
    note,
    accId
  });

  db.accounts.unshift({
    id: accId,
    vendorPayId: payId,
    type: 'out',
    source: _matSettleCtx.type,
    siteId,
    date,
    note: `${_matSettleCtx.vendorName} (${note})`,
    amt
  });

  saveDb();
  closeVendorSettleModal();
  renderAll();
}

function toggleVendorPayHist(key) {
  _matExpandedVendorPay[key] = !_matExpandedVendorPay[key];
  renderMaterials();
}

function delVendorPay(payId) {
  const key = `vp_${payId}`;
  if (_matDelKey !== key) {
    _matDelKey = key;
    clearTimeout(_matDelTimer);
    _matDelTimer = setTimeout(() => { _matDelKey = null; renderMaterials(); }, 3500);
    renderMaterials();
    return;
  }
  _matDelKey = null;
  clearTimeout(_matDelTimer);
  ensureMatDb();

  const pay = db.vendorPayments.find(x => x.id === payId);
  if (pay && pay.accId) {
    db.accounts = db.accounts.filter(a => a.id !== pay.accId && a.vendorPayId !== payId);
  } else {
    db.accounts = db.accounts.filter(a => a.vendorPayId !== payId);
  }
  db.vendorPayments = db.vendorPayments.filter(x => x.id !== payId);
  saveDb();
  renderAll();
}

function delMatPurchase(pId) {
  const key = `p_${pId}`;
  if (_matDelKey !== key) {
    _matDelKey = key;
    clearTimeout(_matDelTimer);
    _matDelTimer = setTimeout(() => { _matDelKey = null; renderMaterials(); }, 3500);
    renderMaterials();
    return;
  }
  _matDelKey = null;
  clearTimeout(_matDelTimer);
  ensureMatDb();

  db.purchases = db.purchases.filter(p => p.id !== pId);
  db.accounts = db.accounts.filter(a => a.purchaseId !== pId);
  saveDb();
  renderAll();
}

function renderMaterials() {
  if (!ensureMatDb()) return;
  const en = isMatEn();
  document.getElementById('addVendorBtn').textContent = matTab === 'shops' ? t('add_shop') : t('add_veh');
  const list = matTab === 'shops' ? db.shops : db.vehVendors;
  const type = matTab === 'shops' ? 'shop' : 'veh';
  const colName = matTab === 'shops' ? 'shops' : 'vehVendors';
  const fDate = document.getElementById('matFilterDate').value;

  let html = list.length ? list.map(v => {
    const cred = getVendorCreditDue(type, v.id);
    const pays = db.vendorPayments.filter(vp => vp.type === type && vp.vendorId === v.id);
    const hKey = `${type}_${v.id}`;
    const showHist = !!_matExpandedVendorPay[hKey];

    const dueHtml = cred > 0
      ? `<div style="font-size:10px;color:var(--red);">${t('credit_due')}: ₹${cred.toLocaleString('en-IN')}</div>`
      : (cred < 0 ? `<div style="font-size:10px;color:var(--green);">${en ? 'Advance Credit' : 'கூடுதல் வரவு'}: ₹${Math.abs(cred).toLocaleString('en-IN')}</div>` : '');

    const histToggle = pays.length
      ? `<div onclick="toggleVendorPayHist('${hKey}')" style="font-size:10px;color:var(--gold);cursor:pointer;margin-top:2px;">🧾 ${en ? 'Settle History' : 'செட்டில் வரலாறு'} (${pays.length}) ${showHist ? '▲' : '▼'}</div>`
      : '';

    const histHtml = showHist && pays.length ? `<div class="sb-mat-pay-hist">${pays.map(vp => {
      const isC = _matDelKey === `vp_${vp.id}`;
      return `<div class="sb-mat-pay-row">
        <span>📅 ${vp.date} • ${matEsc(vp.note)}</span>
        <span style="color:#34d399;font-weight:700;white-space:nowrap;">−₹${matRound2(vp.amt).toLocaleString('en-IN')}
          <button class="btn btn-sm ${isC ? 'sb-mat-del-ok' : 'btn-red'}" style="padding:2px 6px;margin-left:4px;font-size:10px;" onclick="delVendorPay(${vp.id})">${isC ? (en ? 'Delete?' : 'நீக்கவா?') : '✕'}</button>
        </span>
      </div>`;
    }).join('')}</div>` : '';

    return `<div class="list-item" style="display:block;">
      <div class="row-between">
        <div>
          <b>${type === 'shop' ? '🏪' : '🚜'} ${matEsc(v.name)}</b>
          ${dueHtml}
          ${histToggle}
        </div>
        <div class="row" style="gap:4px;">
          ${cred > 0 ? `<button class="btn btn-sm btn-green" onclick="openVendorSettleModal('${type}',${v.id})">💸 ${en ? 'Settle' : 'செட்டில்'}</button>` : ''}
          <button class="btn btn-sm" onclick="openMatBuy('${type}',${v.id},0)">${t('add_btn')}</button>
          <button class="btn btn-sm btn-red" onclick="delItem('${colName}',${v.id})">🗑️</button>
        </div>
      </div>
      ${histHtml}
    </div>`;
  }).join('') : `<div class="card" style="text-align:center;color:var(--muted);">${t('no_data')}</div>`;

  const filtered = db.purchases.filter(p => p.type === type && (matFilter !== 'date' || p.date === fDate));
  html += `<div class="sec-title" style="margin-top:10px;"><span>#${filtered.length}</span></div>`;
  html += filtered.map(p => {
    const sName = (db.sites.find(s => s.id == p.siteId) || {}).name || '';
    const isC = _matDelKey === `p_${p.id}`;
    return `<div class="card" style="padding:10px;">
      <div class="row-between">
        <b>${matEsc(p.item)}</b>
        <div class="row" style="gap:4px;">
          <b class="c-gold">₹${matRound2(p.total).toLocaleString('en-IN')}</b>
          <button class="btn btn-sm btn-dark" onclick="openMatBuy('${p.type}',${p.vendorId},${p.id})">✏️</button>
          <button class="btn btn-sm ${isC ? 'sb-mat-del-ok' : 'btn-red'}" onclick="delMatPurchase(${p.id})">${isC ? (en ? 'Delete?' : 'நீக்கவா?') : '🗑️'}</button>
        </div>
      </div>
      <div style="font-size:11px;color:var(--muted);margin-top:3px;">${matEsc(p.vendorName)}${sName ? ' • 🏗️ ' + matEsc(sName) : ''} • 📅 ${p.date} • ${p.qty} ${matEsc(p.unit)} (${p.payMode})</div>
    </div>`;
  }).join('') || '';
  document.getElementById('matContent').innerHTML = html;
}
