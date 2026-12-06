/* SiteBook - Tools, M-Book, DPR, Photos, Master PDF Reports & Safe Backup/Restore Module */
let _toolLastUid = 0;

function toolUid() {
  const now = Date.now();
  _toolLastUid = now > _toolLastUid ? now : _toolLastUid + 1;
  return _toolLastUid;
}

function toolRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function toolToday() {
  if (typeof getLocalToday === 'function') return getLocalToday();
  if (typeof TODAY !== 'undefined' && TODAY) return TODAY;
  return new Date().toISOString().split('T')[0];
}

function isToolEn() {
  return !!(typeof db !== 'undefined' && db.settings && db.settings.lang === 'en');
}

function toolToast(msg) {
  if (typeof showDbToast === 'function') {
    showDbToast(msg);
    return;
  }
  if (!document.body) return;
  let el = document.getElementById('sb-tool-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sb-tool-toast';
    el.style.cssText = 'position:fixed;bottom:76px;left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;border:1px solid #f59e0b;padding:10px 16px;border-radius:10px;font-size:12px;font-weight:700;z-index:10050;max-width:90%;text-align:center;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.display = 'none'; }, 2800);
}

function toolFallbackCopy(txt) {
  try {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.cssText = 'position:fixed;opacity:0;top:-999px;left:-999px;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toolToast(isToolEn() ? 'Copied ✓' : 'காப்பி செய்யப்பட்டது ✓');
  } catch (e) {
    toolToast(isToolEn() ? 'Copy failed' : 'காப்பி செய்ய முடியவில்லை');
  }
}

function toolCopyText(txt) {
  if (!txt) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(
      () => toolToast(isToolEn() ? 'Copied ✓' : 'காப்பி செய்யப்பட்டது ✓'),
      () => toolFallbackCopy(txt)
    );
  } else {
    toolFallbackCopy(txt);
  }
}

/* ==================== M-BOOK ==================== */
function renderMbook() {
  if (!Array.isArray(db.mbooks)) db.mbooks = [];
  let sqft = 0, cuft = 0;
  const box = document.getElementById('mbookList');
  if (!box) return;

  box.innerHTML = db.mbooks.length ? db.mbooks.map(m => {
    const f = m.unit === 'm' ? 3.28084 : 1;
    const l = Number(m.l) || 0, w = Number(m.w) || 0, h = Number(m.h) || 0;
    const a = (l * f) * (w * f), v = a * (h * f);
    sqft += a; cuft += v;
    return `<div class="list-item row-between">
      <div><b>${esc(m.desc)}</b><div style="font-size:11px;color:var(--muted);">${l}×${w}×${h} ${m.unit || 'ft'}</div></div>
      <div class="row" style="gap:4px;"><b class="c-gold">${v.toFixed(1)} Cu.ft</b>
        <button class="btn btn-sm btn-dark" onclick="openMbookModal(${m.id})">✏️</button>
        <button class="btn btn-sm btn-red" onclick="delItem('mbooks',${m.id})">🗑️</button>
      </div>
    </div>`;
  }).join('') : `<p style="color:var(--muted);text-align:center;">${t('no_data')}</p>`;

  const elSq = document.getElementById('mbSqft');
  const elCu = document.getElementById('mbCuft');
  const elCm = document.getElementById('mbCum');
  if (elSq) elSq.textContent = sqft.toFixed(1);
  if (elCu) elCu.textContent = cuft.toFixed(1);
  if (elCm) elCm.textContent = (cuft / 35.315).toFixed(2);
}

function openMbookModal(id) {
  document.getElementById('editMbId').value = id || 0;
  if (id) {
    const m = db.mbooks.find(x => x.id === id);
    if (!m) return;
    document.getElementById('mbModalTitle').textContent = '✏️ Edit M-Book';
    document.getElementById('mbDesc').value = m.desc || '';
    document.getElementById('mbUnit').value = m.unit || 'ft';
    document.getElementById('mbL').value = m.l;
    document.getElementById('mbW').value = m.w;
    document.getElementById('mbH').value = m.h;
  } else {
    document.getElementById('mbModalTitle').textContent = t('add_btn');
    document.getElementById('mbDesc').value = '';
    document.getElementById('mbUnit').value = 'ft';
    document.getElementById('mbL').value = 10;
    document.getElementById('mbW').value = 10;
    document.getElementById('mbH').value = 0.5;
  }
  openModal('modalMbook');
}

function saveMbook() {
  const id = Number(document.getElementById('editMbId').value);
  const desc = document.getElementById('mbDesc').value.trim();
  if (!desc) return;
  const obj = {
    desc,
    unit: document.getElementById('mbUnit').value || 'ft',
    l: Number(document.getElementById('mbL').value) || 0,
    w: Number(document.getElementById('mbW').value) || 0,
    h: Number(document.getElementById('mbH').value) || 0
  };
  if (id) {
    const m = db.mbooks.find(x => x.id === id);
    if (m) Object.assign(m, obj);
  } else {
    db.mbooks.unshift({ id: toolUid(), ...obj });
  }
  saveDb(); closeModals(); renderMbook();
}

/* ==================== DPR ==================== */
function saveDpr() {
  if (!Array.isArray(db.dprs)) db.dprs = [];
  const sName = (db.sites.find(s => s.id == document.getElementById('dprSite').value) || {}).name || 'Site';
  db.dprs.unshift({
    id: toolUid(),
    site: sName,
    date: document.getElementById('dprDate').value || toolToday(),
    weather: document.getElementById('dprWeather').value,
    labour: document.getElementById('dprLabour').value || 0,
    work: document.getElementById('dprWork').value.trim(),
    mat: document.getElementById('dprMat').value.trim()
  });
  document.getElementById('dprWork').value = '';
  document.getElementById('dprMat').value = '';
  saveDb(); renderDpr();
  toolToast(isToolEn() ? 'DPR Saved ✓' : 'தினசரி அறிக்கை சேமிக்கப்பட்டது ✓');
}

function shareDpr() {
  const sName = (db.sites.find(s => s.id == document.getElementById('dprSite').value) || {}).name || 'Site';
  const txt = `📝 *DPR*\n🏗️ ${sName}\n📅 ${document.getElementById('dprDate').value || toolToday()}\n🌦️ ${document.getElementById('dprWeather').value}\n👷 Labour: ${document.getElementById('dprLabour').value || 0}\n🔨 ${document.getElementById('dprWork').value}\n🧱 ${document.getElementById('dprMat').value}`;
  toolCopyText(txt);
}

function renderDpr() {
  if (!Array.isArray(db.dprs)) db.dprs = [];
  const box = document.getElementById('dprHistory');
  if (!box) return;
  box.innerHTML = db.dprs.length ? db.dprs.map(d =>
    `<div class="list-item row-between">
      <div><b>${esc(d.site)}</b> (${d.date}) ${esc(d.weather || '')}<div style="font-size:11px;color:var(--muted);">👷 ${d.labour} • ${esc(d.work)}</div></div>
      <button class="btn btn-sm btn-red" onclick="delItem('dprs',${d.id})">🗑️</button>
    </div>`
  ).join('') : `<p style="color:var(--muted);text-align:center;">${t('no_data')}</p>`;
}

/* ==================== PHOTOS ==================== */
function processSitePhoto(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 600 / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, c.height - 52, c.width, 52);
      ctx.fillStyle = '#F5B400';
      ctx.font = 'bold 14px sans-serif';
      const sName = (db.sites.find(s => s.id == document.getElementById('photoSite').value) || {}).name || 'SiteBook';
      ctx.fillText(`🏗️ ${sName} | ${new Date().toLocaleString()}`, 10, c.height - 30);
      ctx.fillStyle = '#FFF';
      ctx.font = '12px sans-serif';
      ctx.fillText(document.getElementById('photoNote').value || 'Site Photo', 10, c.height - 10);

      if (!Array.isArray(db.photos)) db.photos = [];
      db.photos.unshift({ id: toolUid(), src: c.toDataURL('image/jpeg', 0.6) });
      try {
        localStorage.setItem('sitebook_db_v4', JSON.stringify(db));
        renderPhotos();
        toolToast(isToolEn() ? 'Photo Saved ✓' : 'போட்டோ சேமிக்கப்பட்டது ✓');
      } catch (err) {
        db.photos.shift();
        toolToast(isToolEn() ? 'Storage full! Delete old photos.' : 'Storage நிறைந்துவிட்டது! பழைய போட்டோக்களை நீக்கவும்.');
      }
    };
    img.src = ev.target.result;
  };
  r.readAsDataURL(file);
  e.target.value = '';
}

function renderPhotos() {
  if (!Array.isArray(db.photos)) db.photos = [];
  const box = document.getElementById('photosGallery');
  if (!box) return;
  box.innerHTML = db.photos.length ? db.photos.map(p =>
    `<div class="card" style="padding:6px;position:relative;"><img src="${p.src}" style="width:100%;border-radius:10px;"><button class="btn btn-sm btn-red" style="position:absolute;top:12px;right:12px;" onclick="delItem('photos',${p.id})">🗑️</button></div>`
  ).join('') : `<p style="color:var(--muted);text-align:center;">${t('no_data')}</p>`;
}

/* ==================== REMINDERS ==================== */
function renderReminders() {
  if (!Array.isArray(db.reminders)) db.reminders = [];
  const box = document.getElementById('remList');
  if (!box) return;
  box.innerHTML = db.reminders.length ? db.reminders.map(r => `<div class="list-item row-between">
    <div><b style="${r.done ? 'text-decoration:line-through;opacity:0.5;' : ''}">🔔 ${esc(r.text)}</b><div style="font-size:10px;color:var(--muted);">📅 ${r.date}</div></div>
    <div class="row"><button class="btn btn-sm ${r.done ? 'btn-green' : 'btn-dark'}" onclick="toggleRem(${r.id})">✓</button><button class="btn btn-sm btn-red" onclick="delItem('reminders',${r.id})">🗑️</button></div>
  </div>`).join('') : `<p style="color:var(--muted);text-align:center;">${t('no_data')}</p>`;
}

function addRem() {
  const text = document.getElementById('remText').value.trim();
  if (!text) return;
  db.reminders.unshift({
    id: toolUid(),
    text,
    date: document.getElementById('remDate').value || toolToday(),
    done: false
  });
  document.getElementById('remText').value = '';
  saveDb(); closeModals(); renderReminders();
}

function toggleRem(id) {
  const r = db.reminders.find(x => x.id === id);
  if (r) r.done = !r.done;
  saveDb(); renderReminders();
}

/* ==================== SETTINGS & MASTER PDF REPORTS ==================== */
function saveSettings() {
  db.settings.company = (document.getElementById('setCompName').value || '').trim();
  db.settings.supervisor = (document.getElementById('setSupName').value || '').trim();
  saveDb();
  toolToast(isToolEn() ? 'Settings Saved ✓' : 'அமைப்புகள் சேமிக்கப்பட்டன ✓');
}

function onRepTypeChange() {
  const typeEl = document.getElementById('repType');
  const siteWrap = document.getElementById('repSiteWrap');
  if (!typeEl || !siteWrap) return;
  siteWrap.style.display = typeEl.value === 'site' ? 'block' : 'none';
}

function inDateRange(dateStr, fromStr, toStr) {
  if (!dateStr) return true;
  if (fromStr && dateStr < fromStr) return false;
  if (toStr && dateStr > toStr) return false;
  return true;
}

function getAllSuspenseRows() {
  return (db.suspense || []).map(p => {
    const txns = p.txns || [];
    const given = toolRound2(txns.filter(x => x.type === 'give').reduce((s, x) => s + Number(x.amt || 0), 0));
    const settled = toolRound2(txns.filter(x => x.type !== 'give').reduce((s, x) => s + Number(x.amt || 0), 0));
    const bal = toolRound2(given - settled);
    return { name: p.person || '-', given, settled, bal };
  });
}

function getAllCreditDueRows() {
  const out = [];
  (db.shops || []).forEach(v => {
    const cred = toolRound2(db.purchases.filter(p => p.type === 'shop' && p.vendorId === v.id && p.payMode === 'credit').reduce((s, p) => s + Number(p.total || 0), 0));
    const paid = toolRound2((db.vendorPayments || []).filter(vp => vp.type === 'shop' && vp.vendorId === v.id).reduce((s, vp) => s + Number(vp.amt || 0), 0));
    const due = toolRound2(cred - paid);
    if (cred > 0 || paid > 0) out.push({ kind: '🏪 Shop', name: v.name, cred, paid, due });
  });
  (db.vehVendors || []).forEach(v => {
    const cred = toolRound2(db.purchases.filter(p => p.type === 'veh' && p.vendorId === v.id && p.payMode === 'credit').reduce((s, p) => s + Number(p.total || 0), 0));
    const paid = toolRound2((db.vendorPayments || []).filter(vp => vp.type === 'veh' && vp.vendorId === v.id).reduce((s, vp) => s + Number(vp.amt || 0), 0));
    const due = toolRound2(cred - paid);
    if (cred > 0 || paid > 0) out.push({ kind: '🚜 Vehicle', name: v.name, cred, paid, due });
  });
  return out;
}

function generatePdfReport() {
  if (typeof ensureDbSchema === 'function') ensureDbSchema();
  const typeEl = document.getElementById('repType');
  const repType = typeEl ? typeEl.value : 'overall';
  const sId = Number(document.getElementById('repSite') ? document.getElementById('repSite').value : 0) || 0;
  const fromDate = (document.getElementById('repFromDate') ? document.getElementById('repFromDate').value : '') || '';
  const toDate = (document.getElementById('repToDate') ? document.getElementById('repToDate').value : '') || '';

  const periodLabel = (fromDate || toDate)
    ? `${fromDate || 'Start'} → ${toDate || 'Today'}`
    : (isToolEn() ? 'All Dates' : 'அனைத்து தேதிகளும்');

  const compTitle = esc(db.settings.company || 'Construction Report');
  const supName = esc(db.settings.supervisor || '-');
  const pendingSusAll = typeof getTotalPendingSuspense === 'function' ? getTotalPendingSuspense() : 0;

  const boxStyle = 'display:inline-block;width:22%;min-width:130px;border:1px solid #999;padding:8px;margin:4px 4px 12px 0;vertical-align:top;';

  let bodyHtml = '';

  if (repType === 'overall') {
    const accs = db.accounts.filter(a => inDateRange(a.date, fromDate, toDate));
    const tIn = toolRound2(accs.filter(a => a.type === 'in').reduce((s, a) => s + Number(a.amt || 0), 0));
    const tOut = toolRound2(accs.filter(a => a.type === 'out').reduce((s, a) => s + Number(a.amt || 0), 0));
    const netCash = toolRound2(tIn - tOut - pendingSusAll);

    const accRows = accs.map(a => {
      const siteName = (db.sites.find(s => s.id == a.siteId) || {}).name || (a.source === 'company' ? 'Company' : (a.otherLabel || 'General'));
      const desc = a.otherLabel ? `${a.note} (${a.otherLabel})` : a.note;
      return `<tr><td>${a.date}</td><td>${esc(siteName)}</td><td>${esc(desc)}</td><td>${a.type === 'in' ? 'In (+)' : 'Out (−)'}</td><td>₹${toolRound2(a.amt).toLocaleString('en-IN')}</td></tr>`;
    }).join('');

    const susRowsArr = getAllSuspenseRows().filter(r => r.bal !== 0);
    const susRows = susRowsArr.map(r =>
      `<tr><td>${esc(r.name)}</td><td>₹${r.given.toLocaleString('en-IN')}</td><td>₹${r.settled.toLocaleString('en-IN')}</td><td><b>₹${r.bal.toLocaleString('en-IN')}</b></td></tr>`
    ).join('');

    const credRowsArr = getAllCreditDueRows().filter(r => r.due > 0);
    const totalDue = toolRound2(credRowsArr.reduce((s, r) => s + r.due, 0));
    const credRows = credRowsArr.map(r =>
      `<tr><td>${r.kind} • ${esc(r.name)}</td><td>₹${r.cred.toLocaleString('en-IN')}</td><td>₹${r.paid.toLocaleString('en-IN')}</td><td><b>₹${r.due.toLocaleString('en-IN')}</b></td></tr>`
    ).join('');

    bodyHtml = `
      <p style="text-align:center;margin-bottom:10px;">Report: <b>Overall Accounts Summary</b> | Period: <b>${esc(periodLabel)}</b></p>
      <div>
        <div style="${boxStyle}"><div><b>Total Cash In (வரவு)</b></div><div style="font-size:15px;margin-top:4px;">₹${tIn.toLocaleString('en-IN')}</div></div>
        <div style="${boxStyle}"><div><b>Total Cash Out (செலவு)</b></div><div style="font-size:15px;margin-top:4px;">₹${tOut.toLocaleString('en-IN')}</div></div>
        <div style="${boxStyle}"><div><b>Pending Suspense (சஸ்பென்ஸ்)</b></div><div style="font-size:15px;margin-top:4px;">₹${pendingSusAll.toLocaleString('en-IN')}</div></div>
        <div style="${boxStyle}"><div><b>Net Balance (நிகர இருப்பு)</b></div><div style="font-size:15px;margin-top:4px;">₹${netCash.toLocaleString('en-IN')}</div></div>
      </div>

      <h4>1. Accounts Ledger (வரவு - செலவு பட்டியல்)</h4>
      <table>
        <thead><tr><th>Date</th><th>Site / Source</th><th>Description</th><th>Type</th><th>Amount</th></tr></thead>
        <tbody>${accRows || '<tr><td colspan="5">No entries</td></tr>'}</tbody>
      </table>

      <h4 style="margin-top:14px;">2. Pending Suspense (சஸ்பென்ஸ் நிலுவை)</h4>
      <table>
        <thead><tr><th>Person</th><th>Given</th><th>Bill / Return</th><th>Pending Due</th></tr></thead>
        <tbody>${susRows || '<tr><td colspan="4">No pending suspense</td></tr>'}</tbody>
      </table>

      <h4 style="margin-top:14px;">3. Shop & Vehicle Credit Due (கடை & வண்டி பாக்கி)</h4>
      <table>
        <thead><tr><th>Vendor</th><th>Credit Bills</th><th>Settled</th><th>Balance Due</th></tr></thead>
        <tbody>
          ${credRows || '<tr><td colspan="4">No credit due</td></tr>'}
          ${credRowsArr.length ? `<tr style="font-weight:bold;"><td colspan="3">Total Credit Due</td><td>₹${totalDue.toLocaleString('en-IN')}</td></tr>` : ''}
        </tbody>
      </table>
    `;
  } else if (repType === 'suspense') {
    const susArr = getAllSuspenseRows();
    const totBal = toolRound2(susArr.reduce((s, r) => s + r.bal, 0));
    const rows = susArr.map(r =>
      `<tr><td>${esc(r.name)}</td><td>₹${r.given.toLocaleString('en-IN')}</td><td>₹${r.settled.toLocaleString('en-IN')}</td><td><b>₹${r.bal.toLocaleString('en-IN')}</b></td></tr>`
    ).join('');

    bodyHtml = `
      <p style="text-align:center;margin-bottom:10px;">Report: <b>Suspense Passbook Statement</b> | ${toolToday()}</p>
      <table>
        <thead><tr><th>Person</th><th>Total Given</th><th>Settled / Returned</th><th>Net Balance</th></tr></thead>
        <tbody>
          ${rows || '<tr><td colspan="4">No suspense records</td></tr>'}
          <tr style="font-weight:bold;"><td colspan="3">Total Pending Suspense</td><td>₹${totBal.toLocaleString('en-IN')}</td></tr>
        </tbody>
      </table>
    `;
  } else if (repType === 'credit') {
    const credArr = getAllCreditDueRows();
    const totDue = toolRound2(credArr.reduce((s, r) => s + r.due, 0));
    const rows = credArr.map(r =>
      `<tr><td>${r.kind} • ${esc(r.name)}</td><td>₹${r.cred.toLocaleString('en-IN')}</td><td>₹${r.paid.toLocaleString('en-IN')}</td><td><b>₹${r.due.toLocaleString('en-IN')}</b></td></tr>`
    ).join('');

    bodyHtml = `
      <p style="text-align:center;margin-bottom:10px;">Report: <b>Shop & Vehicle Credit Due</b> | ${toolToday()}</p>
      <table>
        <thead><tr><th>Vendor</th><th>Total Credit</th><th>Settled Paid</th><th>Balance Due</th></tr></thead>
        <tbody>
          ${rows || '<tr><td colspan="4">No credit records</td></tr>'}
          <tr style="font-weight:bold;"><td colspan="3">Total Balance Due</td><td>₹${totDue.toLocaleString('en-IN')}</td></tr>
        </tbody>
      </table>
    `;
  } else {
    const sName = (db.sites.find(s => s.id == sId) || {}).name || 'Site';
    const accs = db.accounts.filter(a => a.siteId == sId && inDateRange(a.date, fromDate, toDate));
    const tIn = toolRound2(accs.filter(a => a.type === 'in').reduce((s, a) => s + Number(a.amt || 0), 0));
    const tOut = toolRound2(accs.filter(a => a.type === 'out').reduce((s, a) => s + Number(a.amt || 0), 0));
    const rows = accs.map(a => `<tr><td>${a.date}</td><td>${esc(a.note)}</td><td>${a.type === 'in' ? 'In' : 'Out'}</td><td>₹${toolRound2(a.amt).toLocaleString('en-IN')}</td></tr>`).join('');

    const creds = db.purchases.filter(p => p.siteId == sId && p.payMode === 'credit');
    const tCred = toolRound2(creds.reduce((s, p) => s + Number(p.total || 0), 0));
    const tPaid = toolRound2((db.vendorPayments || []).filter(vp => vp.siteId == sId).reduce((s, vp) => s + Number(vp.amt || 0), 0));
    const netCred = Math.max(0, toolRound2(tCred - tPaid));
    const credRows = creds.map(p => `<tr><td>${p.date}</td><td>${esc(p.vendorName)}</td><td>${esc(p.item)}</td><td>₹${toolRound2(p.total).toLocaleString('en-IN')}</td></tr>`).join('');

    bodyHtml = `
      <p style="text-align:center;margin-bottom:12px;">Site: <b>${esc(sName)}</b> | Period: <b>${esc(periodLabel)}</b></p>
      <h4>Accounts Summary</h4>
      <table><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4">No entries</td></tr>'}
      <tr style="font-weight:bold;"><td colspan="3">Total In: ₹${tIn.toLocaleString('en-IN')} | Total Out: ₹${tOut.toLocaleString('en-IN')}</td><td>Net: ₹${toolRound2(tIn - tOut).toLocaleString('en-IN')}</td></tr></tbody></table>
      ${creds.length ? `<h4 style="margin-top:16px;">Credit Bills</h4><table><thead><tr><th>Date</th><th>Vendor</th><th>Item</th><th>Amount</th></tr></thead><tbody>${credRows}<tr style="font-weight:bold;"><td colspan="3">Net Credit Due (After Paid ₹${tPaid.toLocaleString('en-IN')})</td><td>₹${netCred.toLocaleString('en-IN')}</td></tr></tbody></table>` : ''}
    `;
  }

  document.getElementById('printArea').innerHTML = `
    <h2 style="text-align:center;">${compTitle}</h2>
    <p style="text-align:center;margin-bottom:8px;">Supervisor: <b>${supName}</b> | Generated: <b>${toolToday()}</b></p>
    ${bodyHtml}
  `;
  window.print();
}

/* ==================== BACKUP & RESTORE (WITH SUSPENSE & VENDOR PAYMENTS) ==================== */
function applyRestoredDb(parsed) {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sites)) {
    return false;
  }
  const base = typeof cloneDefaultDb === 'function'
    ? cloneDefaultDb()
    : JSON.parse(JSON.stringify(DEFAULT_DATA));

  db = Object.assign(base, parsed);
  db.settings = Object.assign({}, base.settings, parsed.settings || {});
  if (typeof ensureDbSchema === 'function') ensureDbSchema();
  if (typeof migrateLegacyLabourWeeks === 'function') migrateLegacyLabourWeeks();

  saveDb();
  applyTheme();
  applyLang();

  const compEl = document.getElementById('setCompName');
  const supEl = document.getElementById('setSupName');
  if (compEl) compEl.value = db.settings.company || '';
  if (supEl) supEl.value = db.settings.supervisor || '';

  renderAll();
  return true;
}

function exportBackup() {
  if (typeof ensureDbSchema === 'function') ensureDbSchema();
  const safeDb = { ...db, photos: [] };
  const jsonStr = JSON.stringify(safeDb, null, 2);
  const fileName = `SiteBook_Backup_${toolToday()}.json`;
  if (window.AndroidBridge && AndroidBridge.saveJsonFile) {
    AndroidBridge.saveJsonFile(jsonStr, fileName);
  } else {
    document.getElementById('exportText').value = jsonStr;
    openModal('modalExport');
  }
}

function copyExportText() {
  const el = document.getElementById('exportText');
  if (el) toolCopyText(el.value);
}

function startFileRestore() {
  if (window.AndroidBridge && AndroidBridge.openJsonFile) {
    AndroidBridge.openJsonFile();
  } else {
    openModal('modalRestore');
  }
}

window.onJsonFileRestored = function (b64) {
  try {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const jsonStr = new TextDecoder('utf-8').decode(bytes);
    const parsed = JSON.parse(jsonStr);
    if (applyRestoredDb(parsed)) {
      toolToast(isToolEn() ? 'Restore Successful ✓' : 'Restore வெற்றிகரமாக முடிந்தது ✓');
    } else {
      toolToast(isToolEn() ? 'Invalid SiteBook backup file!' : 'இது சரியான SiteBook பேக்கப் ஃபைல் இல்லை!');
    }
  } catch (e) {
    toolToast(isToolEn() ? 'Corrupted file (Invalid JSON)!' : 'ஃபைல் பழுதடைந்துள்ளது (Invalid JSON)!');
  }
};

function importBackup() {
  try {
    const raw = (document.getElementById('restoreText').value || '').trim();
    const parsed = JSON.parse(raw);
    if (applyRestoredDb(parsed)) {
      closeModals();
      toolToast(isToolEn() ? 'Restore Successful ✓' : 'Restore வெற்றிகரமாக முடிந்தது ✓');
    } else {
      toolToast(isToolEn() ? 'Invalid Backup!' : 'சரியான பேக்கப் இல்லை!');
    }
  } catch (e) {
    toolToast(isToolEn() ? 'Invalid JSON!' : 'தவறான JSON வடிவம்!');
  }
}

/* ==================== SUPPORT EMAIL, RATE US & PERMISSIONS ==================== */
const SUPPORT_EMAIL = 'shreeinfotechgo@gmail.com';

function contactEmail() {
  const subject = 'SiteBook v1.0 - Support / Bug Report';
  const body = 'Hi Team,\n\nPlease describe your feedback or issue below:\n\nApp Version: SiteBook v1.0';
  if (window.AndroidBridge && AndroidBridge.sendSupportEmail) {
    AndroidBridge.sendSupportEmail(SUPPORT_EMAIL, subject, body);
  } else {
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}

function rateApp() {
  if (window.AndroidBridge && AndroidBridge.openPlayStore) {
    AndroidBridge.openPlayStore();
  } else {
    toolToast('Available on Google Play Store!');
  }
}

function reqPerm(p) {
  if (window.AndroidBridge && AndroidBridge.requestPerm) AndroidBridge.requestPerm(p);
  else toolToast('Android only');
}

function toggleShield() {
  if (window.AndroidBridge && AndroidBridge.togglePrivacyShield) {
    AndroidBridge.togglePrivacyShield(!AndroidBridge.isPrivacyShieldOn());
    refreshPermStatus();
  }
}

function refreshPermStatus() {
  if (!window.AndroidBridge) return;
  ['camera', 'storage'].forEach(p => {
    const btn = document.getElementById('perm-' + p);
    if (!btn) return;
    const ok = AndroidBridge.checkPerm(p);
    btn.textContent = ok ? 'Allowed ✓' : 'Allow';
    btn.className = ok ? 'btn btn-sm btn-green' : 'btn btn-sm btn-dark';
  });
  const sb = document.getElementById('shieldBtn');
  if (sb && AndroidBridge.isPrivacyShieldOn) {
    const on = AndroidBridge.isPrivacyShieldOn();
    sb.textContent = on ? 'ON 🔒' : 'OFF';
    sb.className = on ? 'btn btn-sm btn-green' : 'btn btn-sm btn-dark';
  }
}

/* ==================== INIT ==================== */
setTimeout(() => {
  const sp = document.getElementById('splash');
  if (sp) sp.classList.add('hide');
}, 750);

if (typeof ensureDbSchema === 'function') ensureDbSchema();
applyTheme();
if (typeof initLabourSelects === 'function') initLabourSelects();
if (typeof initMatSelects === 'function') initMatSelects();
applyLang();
renderAll();
refreshPermStatus();

const _todayInit = toolToday();
const _dprDate = document.getElementById('dprDate');
const _accSpecDate = document.getElementById('accSpecDate');
const _matFilterDate = document.getElementById('matFilterDate');
const _repFromDate = document.getElementById('repFromDate');
const _repToDate = document.getElementById('repToDate');
const _setComp = document.getElementById('setCompName');
const _setSup = document.getElementById('setSupName');
if (_dprDate) _dprDate.value = _todayInit;
if (_accSpecDate) _accSpecDate.value = _todayInit;
if (_matFilterDate) _matFilterDate.value = _todayInit;
if (_repFromDate) _repFromDate.value = '';
if (_repToDate) _repToDate.value = _todayInit;
if (_setComp) _setComp.value = db.settings.company || '';
if (_setSup) _setSup.value = db.settings.supervisor || '';
