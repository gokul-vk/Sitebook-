/* SiteBook - Standalone Bug-Free Labour Module (Sun–Sat Week + Saturday Pay Day + Accounts Sync) */
let labourWeekOffset = 0, activeTeamId = null;
let _labLastUid = 0;
let _labAction = null; // { mode: 'adv' | 'editAdv' | 'settle' | 'undoSettle', teamId }

function labUid() {
  const now = Date.now();
  _labLastUid = now > _labLastUid ? now : _labLastUid + 1;
  return _labLastUid;
}

function labRound2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function labEsc(str) {
  if (typeof esc === 'function') return esc(str);
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function labFormatLocalDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function labToday() {
  if (typeof getLocalToday === 'function') return getLocalToday();
  if (typeof TODAY !== 'undefined' && TODAY) return TODAY;
  return labFormatLocalDate(new Date());
}

function isLabEn() {
  return !!(typeof db !== 'undefined' && db.settings && db.settings.lang === 'en');
}

// வாரத்தின் தொடக்க நாள்: ஞாயிறு (Sunday = 0)
function getWeekSundayDate(offset) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const day = now.getDay(); // Sun=0, Mon=1 .. Sat=6
  const sun = new Date(now);
  sun.setDate(now.getDate() - day + ((Number(offset) || 0) * 7));
  return sun;
}

// பிற கோப்புகள் பழைய பெயரை அழைத்தால் பிழை வராமல் இருக்க Alias
function getWeekMondayDate(offset) {
  return getWeekSundayDate(offset);
}

function getWeekSaturdayDate(offset) {
  const sun = getWeekSundayDate(offset);
  const sat = new Date(sun);
  sat.setDate(sun.getDate() + 6);
  return sat;
}

function getWeekKey(offset) {
  return labFormatLocalDate(getWeekSundayDate(offset));
}

function getWeekRangeLabel(offset) {
  const sun = getWeekSundayDate(offset);
  const sat = getWeekSaturdayDate(offset);
  const fmt = d => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  const tag = isLabEn() ? 'Sun–Sat' : 'ஞா–சனி';
  return `📅 ${fmt(sun)} – ${fmt(sat)} (${tag})`;
}

// பழைய 0, -1, -2 வார Key-களைத் தானாகவே ஞாயிற்றுக்கிழமைத் தேதி Key-க்கு மாற்றும்
function migrateLegacyLabourWeeks() {
  if (typeof db === 'undefined' || !Array.isArray(db.teams)) return;
  let changed = false;

  db.teams.forEach(team => {
    if (!team || !team.weeks || typeof team.weeks !== 'object') return;
    Object.keys(team.weeks).forEach(k => {
      if (/^-?\d+$/.test(k)) {
        const newKey = getWeekKey(Number(k));
        if (!team.weeks[newKey]) {
          team.weeks[newKey] = team.weeks[k];
        }
        delete team.weeks[k];

        if (Array.isArray(db.accounts)) {
          const oldSettle = `settle_${team.id}_${k}`;
          const newSettle = `settle_${team.id}_${newKey}`;
          db.accounts.forEach(a => {
            if (a && a.settleKey === oldSettle) a.settleKey = newSettle;
          });
        }
        changed = true;
      }
    });
  });

  if (changed && typeof saveDb === 'function') saveDb();
}

function ensureLabDb() {
  if (typeof db === 'undefined') return false;
  if (!Array.isArray(db.teams)) db.teams = [];
  if (!Array.isArray(db.accounts)) db.accounts = [];
  if (!Array.isArray(db.sites)) db.sites = [];
  migrateLegacyLabourWeeks();
  return true;
}

function initLabourUI() {
  if (!document.body || document.getElementById('sb-lab-overlay')) return;

  if (!document.getElementById('sb-lab-style')) {
    const st = document.createElement('style');
    st.id = 'sb-lab-style';
    st.textContent = `
      #sb-lab-overlay {
        display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82);
        z-index: 10002; align-items: center; justify-content: center; padding: 16px;
      }
      #sb-lab-overlay.open { display: flex; }
      .sb-lab-popup {
        background: #181c26; color: #f3f4f6; width: 100%; max-width: 400px;
        border: 1px solid #f59e0b; border-radius: 16px; padding: 16px; box-sizing: border-box;
      }
      .sb-lab-inp {
        width: 100%; box-sizing: border-box; background: #0f1218; color: #fff;
        border: 1px solid #374151; border-radius: 8px; padding: 10px; margin-bottom: 8px; font-size: 14px;
      }
      .sb-lab-err { color: #f87171; font-size: 12px; margin: -2px 0 8px; display: none; }
    `;
    document.head.appendChild(st);
  }

  const ov = document.createElement('div');
  ov.id = 'sb-lab-overlay';
  ov.innerHTML = `
    <div class="sb-lab-popup">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div id="sbLabTitle" style="font-size:15px;font-weight:700;color:#f59e0b;"></div>
        <button onclick="closeLabModal()" style="background:#1f2937;color:#fff;border:none;border-radius:8px;width:30px;height:30px;">✕</button>
      </div>
      <div id="sbLabMsg" style="font-size:13px;color:#d1d5db;margin-bottom:10px;"></div>
      <div id="sbLabAmtWrap">
        <input id="sbLabAmt" type="number" step="any" class="sb-lab-inp" placeholder="தொகை ₹">
      </div>
      <div id="sbLabMetaWrap">
        <input id="sbLabDate" type="date" class="sb-lab-inp">
        <select id="sbLabSite" class="sb-lab-inp"></select>
      </div>
      <div id="sbLabErr" class="sb-lab-err"></div>
      <div style="display:flex;gap:8px;margin-top:6px;">
        <button id="sbLabCancelBtn" onclick="closeLabModal()" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:700;">ரத்து</button>
        <button id="sbLabOkBtn" onclick="confirmLabAction()" style="flex:1;background:#f59e0b;color:#111;border:none;border-radius:8px;padding:10px;font-weight:700;">சேமி</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
}

function showLabErr(msg) {
  const el = document.getElementById('sbLabErr');
  if (!el) return;
  el.textContent = msg || '';
  el.style.display = msg ? 'block' : 'none';
}

function closeLabModal() {
  const ov = document.getElementById('sb-lab-overlay');
  if (ov) ov.classList.remove('open');
  _labAction = null;
}

function fillLabSiteSelect() {
  const active = typeof getActiveSite === 'function' ? getActiveSite() : null;
  const opts = (db.sites || []).map(s => `<option value="${s.id}">${labEsc(s.name)}</option>`).join('');
  const sel = document.getElementById('sbLabSite');
  const noneLabel = isLabEn() ? 'General / No Site' : 'பொது / சைட் இல்லை';
  sel.innerHTML = `<option value="0">${noneLabel}</option>` + opts;
  sel.value = active ? active.id : 0;
}

function initLabourSelects() {
  ensureLabDb();
  initLabourUI();
  const sel = document.getElementById('newTeamTrade');
  if (!sel) return;
  const l = (db.settings && db.settings.lang) || 'ta';
  sel.innerHTML = Object.entries(TRADES)
    .map(([k, v]) => `<option value="${k}">${l === 'ta' ? v.ta : v.en}</option>`).join('');
}

function getTeamWeekData(team, offset) {
  if (!team.weeks || typeof team.weeks !== 'object') team.weeks = {};
  migrateLegacyLabourWeeks();

  const weekKey = getWeekKey(offset);
  const roles = team.customRoles || (TRADES[team.trade] ? TRADES[team.trade].roles : []);
  if (!team.weeks[weekKey] || !team.weeks[weekKey].days || Array.isArray(team.weeks[weekKey].days)) {
    const daysObj = {};
    DAYS_LIST.forEach(d => { daysObj[d.k] = roles.map(() => 0); });
    team.weeks[weekKey] = { days: daysObj, adv: 0, settled: false };
  } else {
    // ஞாயிறு (sun) போன்ற புதிய நாட்கள் விடுபட்டிருந்தால் மட்டும் சேர்க்கும்
    DAYS_LIST.forEach(d => {
      if (!Array.isArray(team.weeks[weekKey].days[d.k])) {
        team.weeks[weekKey].days[d.k] = roles.map(() => 0);
      }
    });
  }
  return team.weeks[weekKey];
}

function calcDayAmount(team, countsArr) {
  const roles = team.customRoles || (TRADES[team.trade] ? TRADES[team.trade].roles : []);
  let sum = 0;
  roles.forEach((r, idx) => { sum += (Number(countsArr[idx]) || 0) * (Number(r.r) || 0); });
  return labRound2(sum);
}

function calcTeamWeekGross(team, w) {
  return labRound2(DAYS_LIST.reduce((tot, d) => tot + calcDayAmount(team, (w.days && w.days[d.k]) || []), 0));
}

function changeLabourWeek(dir) {
  labourWeekOffset += dir;
  if (labourWeekOffset > 0) labourWeekOffset = 0;
  renderLabour();
}

function renderLabour() {
  if (!ensureLabDb()) return;
  if (activeTeamId) { renderTeamDetail(); return; }
  const l = (db.settings && db.settings.lang) || 'ta';
  document.getElementById('labourListView').style.display = 'block';
  document.getElementById('labourDetailView').style.display = 'none';
  document.getElementById('labourWeekLabel').textContent = getWeekRangeLabel(labourWeekOffset);

  document.getElementById('teamsList').innerHTML = db.teams.length ? db.teams.map(tObj => {
    const w = getTeamWeekData(tObj, labourWeekOffset);
    const gross = calcTeamWeekGross(tObj, w);
    const bal = labRound2(gross - Number(w.adv || 0));
    const tradeObj = TRADES[tObj.trade] || { ta: tObj.trade, en: tObj.trade };
    const tradeName = l === 'ta' ? tradeObj.ta : tradeObj.en;
    return `<div class="card" onclick="openTeamDetail(${tObj.id})" style="cursor:pointer;">
      <div class="row-between">
        <div><b>👷 ${labEsc(tObj.name)}</b><div style="font-size:11px;color:var(--gold);">${labEsc(tradeName)}</div></div>
        <span class="badge ${w.settled ? 'badge-green' : ''}">${w.settled ? t('paid') : t('bal_short') + ' ₹' + bal.toLocaleString('en-IN')} ▸</span>
      </div>
      <div class="row-between" style="font-size:12px;margin-top:8px;padding-top:6px;border-top:1px solid var(--border);">
        <span>${t('lbl_tot')}: <b>₹${gross.toLocaleString('en-IN')}</b></span>
        <span class="c-red">${t('adv_short')}: ₹${labRound2(w.adv).toLocaleString('en-IN')}</span>
      </div>
    </div>`;
  }).join('') : `<div class="card" style="text-align:center;color:var(--muted);">${t('add_team')}</div>`;
}

function openTeamDetail(id) {
  activeTeamId = id;
  document.getElementById('labourListView').style.display = 'none';
  document.getElementById('labourDetailView').style.display = 'block';
  renderTeamDetail();
}

function closeTeamDetail() {
  activeTeamId = null;
  document.getElementById('labourListView').style.display = 'block';
  document.getElementById('labourDetailView').style.display = 'none';
  renderLabour();
}

function renderTeamDetail() {
  if (!ensureLabDb()) return;
  const tObj = db.teams.find(x => x.id === activeTeamId);
  if (!tObj) { closeTeamDetail(); return; }
  const l = (db.settings && db.settings.lang) || 'ta';
  const roles = tObj.customRoles || (TRADES[tObj.trade] ? TRADES[tObj.trade].roles : []);
  const w = getTeamWeekData(tObj, labourWeekOffset);
  const gross = calcTeamWeekGross(tObj, w);
  const bal = labRound2(gross - Number(w.adv || 0));
  const sunDate = getWeekSundayDate(labourWeekOffset);
  const dayFmt = d => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  let daysHtml = DAYS_LIST.map((d, idx) => {
    const cArr = (w.days && w.days[d.k]) || roles.map(() => 0);
    const dayAmt = calcDayAmount(tObj, cArr);
    const summary = roles.map((r, i) => `${l === 'ta' ? (r.ta || r.n) : (r.en || r.n)}: ${cArr[i] || 0}`).join(' | ');
    const curDate = new Date(sunDate);
    curDate.setDate(sunDate.getDate() + idx);
    const isSat = d.k === 'sat';
    const satStyle = isSat ? 'border:1px solid rgba(245,180,0,0.45);' : '';
    return `<div class="list-item row-between" onclick="openDayAttModal(${tObj.id}, '${d.k}')" style="cursor:pointer;${satStyle}">
      <div>
        <b>${isSat ? '💵' : '📅'} ${l === 'ta' ? d.ta : d.en} <span style="font-size:11px;font-weight:500;color:var(--muted);">(${dayFmt(curDate)})</span></b>
        <div style="font-size:11px;color:var(--muted);margin-top:2px;">${labEsc(summary)}</div>
      </div>
      <div style="text-align:right;"><b class="${dayAmt > 0 ? 'c-gold' : ''}">₹${dayAmt.toLocaleString('en-IN')}</b><div style="font-size:10px;color:var(--green);">✎</div></div>
    </div>`;
  }).join('');

  document.getElementById('labourDetailView').innerHTML = `
    <div class="row-between" style="margin-bottom:8px;">
      <button class="btn btn-sm btn-dark" onclick="closeTeamDetail()">${t('back_all')}</button>
      <div class="row" style="gap:4px;">
        <button class="btn btn-sm btn-dark" onclick="openTeamRatesModal(${tObj.id})">${t('edit_rates')}</button>
        <button class="btn btn-sm btn-red" onclick="delItem('teams',${tObj.id})">🗑️</button>
      </div>
    </div>
    <div class="card">
      <div class="row-between">
        <div>
          <b style="font-size:16px;">👷 ${labEsc(tObj.name)}</b>
          <div style="font-size:11px;color:var(--gold);">${getWeekRangeLabel(labourWeekOffset)}</div>
        </div>
        <div class="row" style="gap:4px;">
          <button class="btn btn-sm btn-dark" onclick="changeLabourWeek(-1)">◀</button>
          <button class="btn btn-sm btn-dark" onclick="changeLabourWeek(1)" ${labourWeekOffset === 0 ? 'disabled style="opacity:0.4;"' : ''}>▶</button>
        </div>
      </div>
      <div class="cash-box" style="margin-top:10px;">
        <div class="cash-pill"><div class="lbl">${t('lbl_tot')}</div><div class="val">₹${gross.toLocaleString('en-IN')}</div></div>
        <div class="cash-pill" onclick="editTeamAdv(${tObj.id})" style="cursor:pointer;"><div class="lbl">${t('adv_short')} ✎</div><div class="val c-red">₹${labRound2(w.adv).toLocaleString('en-IN')}</div></div>
        <div class="cash-pill"><div class="lbl">${t('balance')}</div><div class="val c-green">₹${bal.toLocaleString('en-IN')}</div></div>
      </div>
      <div class="row" style="margin-top:10px;">
        <button class="btn btn-dark" style="flex:1;" onclick="giveTeamAdv(${tObj.id})">+ ${t('adv_short')}</button>
        <button class="btn ${w.settled ? 'btn-dark' : 'btn-green'}" style="flex:1;" onclick="toggleSettleTeam(${tObj.id})">${w.settled ? t('undo_settle') : t('settle_btn')}</button>
      </div>
    </div>
    ${daysHtml}
  `;
}

function openDayAttModal(teamId, dayKey) {
  const l = (db.settings && db.settings.lang) || 'ta';
  const tObj = db.teams.find(x => x.id === teamId);
  if (!tObj) return;
  const roles = tObj.customRoles || TRADES[tObj.trade].roles;
  const w = getTeamWeekData(tObj, labourWeekOffset);
  const cArr = (w.days && w.days[dayKey]) || roles.map(() => 0);
  const dayObj = DAYS_LIST.find(d => d.k === dayKey);
  document.getElementById('attTeamId').value = teamId;
  document.getElementById('attDayKey').value = dayKey;
  document.getElementById('dayAttTitle').textContent = `📅 ${l === 'ta' ? dayObj.ta : dayObj.en}`;
  document.getElementById('dayAttInputs').innerHTML = roles.map((r, i) => `
    <label>${labEsc(l === 'ta' ? (r.ta || r.n) : (r.en || r.n))} (₹${r.r})</label>
    <input type="number" step="0.5" id="attRole_${i}" value="${cArr[i] || 0}">
  `).join('');
  openModal('modalDayAtt');
}

function saveDayAtt() {
  const teamId = Number(document.getElementById('attTeamId').value);
  const dayKey = document.getElementById('attDayKey').value;
  const tObj = db.teams.find(x => x.id === teamId);
  if (!tObj) return;
  const roles = tObj.customRoles || TRADES[tObj.trade].roles;
  const w = getTeamWeekData(tObj, labourWeekOffset);
  w.days[dayKey] = roles.map((_, i) => Number(document.getElementById('attRole_' + i).value) || 0);
  saveDb(); closeModals(); renderAll();
}

function openTeamRatesModal(teamId) {
  const l = (db.settings && db.settings.lang) || 'ta';
  const tObj = db.teams.find(x => x.id === teamId);
  if (!tObj) return;
  const roles = tObj.customRoles || JSON.parse(JSON.stringify(TRADES[tObj.trade].roles));
  document.getElementById('rateTeamId').value = teamId;
  document.getElementById('rateTeamInputs').innerHTML = roles.map((r, i) => `
    <label>${labEsc(l === 'ta' ? (r.ta || r.n) : (r.en || r.n))} (₹)</label><input type="number" step="any" id="rateRole_${i}" value="${r.r}">
  `).join('');
  openModal('modalTeamRates');
}

function saveTeamRates() {
  const teamId = Number(document.getElementById('rateTeamId').value);
  const tObj = db.teams.find(x => x.id === teamId);
  if (!tObj) return;
  const roles = tObj.customRoles || JSON.parse(JSON.stringify(TRADES[tObj.trade].roles));
  roles.forEach((r, i) => {
    const val = Number(document.getElementById('rateRole_' + i).value);
    if (val > 0) r.r = labRound2(val);
  });
  tObj.customRoles = roles;
  saveDb(); closeModals(); renderAll();
}

function addTeam() {
  ensureLabDb();
  const name = document.getElementById('newTeamName').value.trim();
  const trade = document.getElementById('newTeamTrade').value;
  if (!name) return;
  const roles = JSON.parse(JSON.stringify(TRADES[trade].roles));
  db.teams.push({ id: labUid(), trade, name, customRoles: roles, weeks: {} });
  document.getElementById('newTeamName').value = '';
  saveDb(); closeModals(); renderAll();
}

function giveTeamAdv(id) {
  ensureLabDb();
  initLabourUI();
  const tObj = db.teams.find(x => x.id === id);
  if (!tObj) return;
  const en = isLabEn();
  _labAction = { mode: 'adv', teamId: id };
  showLabErr('');
  document.getElementById('sbLabTitle').textContent = en ? `💵 ${tObj.name} — Give Advance` : `💵 ${tObj.name} — அட்வான்ஸ் கொடு`;
  document.getElementById('sbLabMsg').textContent = en
    ? 'This amount will automatically be added as a Labour Expense in Accounts.'
    : 'இந்தத் தொகை அக்கவுண்ட்ஸில் ஆட்கள் செலவாகத் தானாகப் பதிவாகும்.';
  document.getElementById('sbLabAmtWrap').style.display = 'block';
  document.getElementById('sbLabMetaWrap').style.display = 'block';
  document.getElementById('sbLabAmt').placeholder = en ? 'Amount ₹' : 'தொகை ₹';
  document.getElementById('sbLabAmt').value = '';
  document.getElementById('sbLabDate').value = labToday();
  fillLabSiteSelect();
  document.getElementById('sbLabCancelBtn').textContent = en ? 'Cancel' : 'ரத்து';
  document.getElementById('sbLabOkBtn').textContent = en ? 'Save' : 'சேமி';
  document.getElementById('sbLabOkBtn').style.background = '#f59e0b';
  document.getElementById('sbLabOkBtn').style.color = '#111';
  document.getElementById('sb-lab-overlay').classList.add('open');
}

function editTeamAdv(id) {
  ensureLabDb();
  initLabourUI();
  const tObj = db.teams.find(x => x.id === id);
  if (!tObj) return;
  const w = getTeamWeekData(tObj, labourWeekOffset);
  const en = isLabEn();
  _labAction = { mode: 'editAdv', teamId: id };
  showLabErr('');
  document.getElementById('sbLabTitle').textContent = en ? `✏️ ${tObj.name} — Edit Advance` : `✏️ ${tObj.name} — அட்வான்ஸ் திருத்து`;
  document.getElementById('sbLabMsg').textContent = en
    ? `Current Advance: ₹${labRound2(w.adv).toLocaleString('en-IN')} (Difference auto-syncs with Accounts)`
    : `தற்போதைய அட்வான்ஸ்: ₹${labRound2(w.adv).toLocaleString('en-IN')} (வேறுபாடு அக்கவுண்ட்ஸில் தானாகச் சரிசெய்யப்படும்)`;
  document.getElementById('sbLabAmtWrap').style.display = 'block';
  document.getElementById('sbLabMetaWrap').style.display = 'block';
  document.getElementById('sbLabAmt').placeholder = en ? 'Amount ₹' : 'தொகை ₹';
  document.getElementById('sbLabAmt').value = labRound2(w.adv);
  document.getElementById('sbLabDate').value = labToday();
  fillLabSiteSelect();
  document.getElementById('sbLabCancelBtn').textContent = en ? 'Cancel' : 'ரத்து';
  document.getElementById('sbLabOkBtn').textContent = en ? 'Update' : 'புதுப்பி';
  document.getElementById('sbLabOkBtn').style.background = '#f59e0b';
  document.getElementById('sbLabOkBtn').style.color = '#111';
  document.getElementById('sb-lab-overlay').classList.add('open');
}

function toggleSettleTeam(id) {
  ensureLabDb();
  initLabourUI();
  const tObj = db.teams.find(x => x.id === id);
  if (!tObj) return;
  const w = getTeamWeekData(tObj, labourWeekOffset);
  const en = isLabEn();
  showLabErr('');
  document.getElementById('sbLabCancelBtn').textContent = en ? 'Cancel' : 'ரத்து';

  if (w.settled) {
    _labAction = { mode: 'undoSettle', teamId: id };
    document.getElementById('sbLabTitle').textContent = en ? `↺ ${tObj.name} — Undo Settlement` : `↺ ${tObj.name} — செட்டில் ரத்து`;
    document.getElementById('sbLabMsg').textContent = en
      ? 'Undo this week salary settlement? (Linked Accounts entry will also be removed.)'
      : 'இந்த வார சம்பள செட்டில்மென்ட்டை ரத்து செய்யவா? (அக்கவுண்ட்ஸில் உள்ள சம்பளப் பதிவும் தானாக நீங்கும்.)';
    document.getElementById('sbLabAmtWrap').style.display = 'none';
    document.getElementById('sbLabMetaWrap').style.display = 'none';
    document.getElementById('sbLabOkBtn').textContent = en ? 'Undo Paid' : 'ரத்து செய் (Undo)';
    document.getElementById('sbLabOkBtn').style.background = '#ef4444';
    document.getElementById('sbLabOkBtn').style.color = '#fff';
  } else {
    const gross = calcTeamWeekGross(tObj, w);
    const bal = labRound2(gross - Number(w.adv || 0));
    // கடந்த வாரம் என்றால் அந்த வார சனிக்கிழமை தேதி; நடப்பு வாரம் என்றால் இன்றைய தேதி
    const defaultPayDate = labourWeekOffset < 0
      ? labFormatLocalDate(getWeekSaturdayDate(labourWeekOffset))
      : labToday();
    _labAction = { mode: 'settle', teamId: id };
    document.getElementById('sbLabTitle').textContent = en ? `✅ ${tObj.name} — Saturday Salary Settle` : `✅ ${tObj.name} — சனிக்கிழமை சம்பளம் செட்டில்`;
    document.getElementById('sbLabMsg').innerHTML = en
      ? `Total: <b>₹${gross.toLocaleString('en-IN')}</b> | Adv: <b>₹${labRound2(w.adv).toLocaleString('en-IN')}</b><br>Settle Balance: <b style="color:#34d399;">₹${bal.toLocaleString('en-IN')}</b> (Auto-added to Accounts)`
      : `மொத்தம்: <b>₹${gross.toLocaleString('en-IN')}</b> | அட்வான்ஸ்: <b>₹${labRound2(w.adv).toLocaleString('en-IN')}</b><br>செட்டில் தொகை: <b style="color:#34d399;">₹${bal.toLocaleString('en-IN')}</b> (அக்கவுண்ட்ஸில் தானாகச் செலவாகும்)`;
    document.getElementById('sbLabAmtWrap').style.display = 'none';
    document.getElementById('sbLabMetaWrap').style.display = 'block';
    document.getElementById('sbLabDate').value = defaultPayDate;
    fillLabSiteSelect();
    document.getElementById('sbLabOkBtn').textContent = en ? `Settle ₹${bal.toLocaleString('en-IN')}` : `செட்டில் ₹${bal.toLocaleString('en-IN')}`;
    document.getElementById('sbLabOkBtn').style.background = '#10b981';
    document.getElementById('sbLabOkBtn').style.color = '#052e16';
  }
  document.getElementById('sb-lab-overlay').classList.add('open');
}

function confirmLabAction() {
  if (!_labAction || !ensureLabDb()) return;
  const tObj = db.teams.find(x => x.id === _labAction.teamId);
  if (!tObj) return closeLabModal();
  const weekKey = getWeekKey(labourWeekOffset);
  const w = getTeamWeekData(tObj, labourWeekOffset);
  const date = document.getElementById('sbLabDate').value || labToday();
  const siteId = Number(document.getElementById('sbLabSite').value) || 0;
  const en = isLabEn();

  if (_labAction.mode === 'adv') {
    const amt = labRound2(document.getElementById('sbLabAmt').value);
    if (!amt || amt <= 0) return showLabErr(en ? 'Enter a valid amount.' : 'சரியான தொகையை உள்ளிடவும்.');
    w.adv = labRound2(Number(w.adv || 0) + amt);
    db.accounts.unshift({
      id: labUid(),
      type: 'out',
      source: 'labour',
      siteId,
      date,
      note: `${tObj.name} Adv (${weekKey})`,
      amt
    });
  } else if (_labAction.mode === 'editAdv') {
    const raw = document.getElementById('sbLabAmt').value;
    if (raw === '' || Number(raw) < 0) return showLabErr(en ? 'Enter a valid amount.' : 'சரியான தொகையை உள்ளிடவும்.');
    const newAdv = labRound2(raw);
    const diff = labRound2(newAdv - Number(w.adv || 0));
    w.adv = newAdv;
    if (diff !== 0) {
      db.accounts.unshift({
        id: labUid(),
        type: diff > 0 ? 'out' : 'in',
        source: 'labour',
        siteId,
        date,
        note: `${tObj.name} ${t('adv_short')} (Adj)`,
        amt: Math.abs(diff)
      });
    }
  } else if (_labAction.mode === 'settle') {
    const settleKey = `settle_${tObj.id}_${weekKey}`;
    const bal = labRound2(calcTeamWeekGross(tObj, w) - Number(w.adv || 0));
    w.settled = true;
    db.accounts = db.accounts.filter(a => a.settleKey !== settleKey);
    if (bal > 0) {
      db.accounts.unshift({
        id: labUid(),
        settleKey,
        type: 'out',
        source: 'labour',
        siteId,
        date,
        note: `${tObj.name} Salary (${weekKey})`,
        amt: bal
      });
    }
  } else if (_labAction.mode === 'undoSettle') {
    const settleKey = `settle_${tObj.id}_${weekKey}`;
    w.settled = false;
    db.accounts = db.accounts.filter(a => a.settleKey !== settleKey);
  }

  saveDb();
  closeLabModal();
  renderAll();
}
