/* SiteBook - Final Bug-Free Database, I18N, Startup Auth Gate & Per-User Live Sync */
const FIREBASE_API_KEY = 'AIzaSyDYXInZ-b8WPyElXb2Rjg0wPU5wwiwPfgk';
const FIREBASE_BASE_URL = 'https://sitebook-2895d-default-rtdb.firebaseio.com';
const AUTH_STORE_KEY = 'sitebook_auth_v1';
const AUTH_SKIP_KEY = 'sitebook_auth_skipped';
const DB_TS_KEY = 'sitebook_last_updated_at';

function getLocalToday() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

Object.defineProperty(window, 'TODAY', {
  get: getLocalToday,
  configurable: true
});

const I18N = {
  ta: {
    app_title:'சைட் புக்', active_site:'● முதன்மை சைட்', sup_cash:'💼 சூப்பர்வைசர் பண இருப்பு', details:'விபரம் ▸',
    cash_in:'வரவு', cash_out:'செலவு', balance:'இருப்பு', net:'நிகர இருப்பு', quick_tools:'⚡ விரைவு கருவிகள்',
    t_calc:'கால்குலேட்டர்', t_mbook:'அளவு புத்தகம்', t_dpr:'Daily Report', t_photo:'சைட் போட்டோ', t_rem:'நினைவூட்டல்', t_pdf:'PDF அறிக்கை',
    weekly_sal:'💵 வார இறுதி சம்பளம்', nav_home:'முகப்பு', nav_site:'சைட்', nav_labour:'ஆட்கள்', nav_mat:'பொருள்', nav_acc:'கணக்கு',
    p_sites:'📋 சைட்டுகள்', add_site:'+ புதிய சைட்', edit_site:'✏️ சைட் திருத்தம்', p_labour:'👷 ஆட்கள் குழுக்கள்', add_team:'+ புதிய குழு',
    p_mat:'🧱 மெட்டீரியல் & வாகனங்கள்', shops:'🏪 கடைகள்', vehicles:'🚜 வாகனங்கள்', all:'அனைத்தும்', by_date:'📅 தேதி தேடு',
    add_shop:'+ புதிய கடை', add_veh:'+ புதிய வாகனம்', add_btn:'+ சேர்', back_all:'← அனைத்தும்',
    p_acc:'💰 அக்கவுண்ட்ஸ்', btn_in:'+ வரவு (In)', btn_out:'− செலவு (Out)', today:'இன்று', date_range:'📆 இடைவெளி',
    p_calc:'🧮 கால்குலேட்டர்கள் (19)', p_mbook:'📏 அளவு புத்தகம்', p_dpr:'📝 தினசரி அறிக்கை', p_photo:'📸 சைட் போட்டோ',
    p_rem:'🔔 நினைவூட்டல்கள்', add_rem:'+ நினைவூட்டல்', p_pdf:'📊 PDF அறிக்கைகள்', btn_pdf:'📄 PDF அறிக்கை / Print',
    p_set:'⚙️ அமைப்புகள் & பாதுகாப்பு', sec_title:'🛡️ பாதுகாப்பு & பர்மிஷன்கள்', backup_title:'💾 டேட்டா பேக்கப்',
    perm_cam:'📷 கேமரா', perm_sto:'🖼️ கேலரி / Storage', app_set:'⚙️ போன் App Settings',
    save:'💾 சேமி', edit_rates:'✏️ சம்பள ரேட்', lbl_site:'சைட்', lbl_date:'தேதி', lbl_weather:'வானிலை', lbl_lcount:'ஆட்கள் எண்ணிக்கை',
    lbl_work:'முடிந்த வேலை', lbl_mat:'மெட்டீரியல்', lbl_note:'விபரம் / குறிப்பு', lbl_photo:'போட்டோ', lbl_comp:'கம்பெனி பெயர் (PDF)',
    lbl_sup:'சூப்பர்வைசர் பெயர் (PDF)', lbl_sname:'சைட் பெயர்', lbl_loc:'இடம்', lbl_bud:'பட்ஜெட் (₹)', lbl_trade:'வேலை பிரிவு',
    lbl_tname:'மேஸ்திரி / குழு பெயர்', lbl_name:'பெயர்', lbl_item:'பொருள் (23)', lbl_cname:'பொருள் பெயர்', lbl_qual:'குவாலிட்டி',
    lbl_unit:'அலகு', lbl_veh:'வாகனம்', lbl_mode:'முறை', lbl_qty:'அளவு', lbl_rate:'ரேட் (₹)', lbl_tot:'மொத்தம் (₹)',
    lbl_pay:'பணம் செலுத்தல்', lbl_cat:'வகை', lbl_amt:'தொகை (₹)', no_data:'பதிவுகள் இல்லை', del_confirm:'இதை நீக்கவா?',
    credit_due:'கடன் பாக்கி', primary:'முதன்மை', set_primary:'முதன்மையாக்கு', calc_btn:'🧮 கணக்கிடு', add_batch:'+ சேர்',
    paid:'செட்டில் ✓', bal_short:'பாக்கி', adv_short:'அட்வான்ஸ்', settle_btn:'சம்பளம் செட்டில்', undo_settle:'செட்டில் நீக்கு ↺',
    cat_comp:'🏢 கம்பெனி வரவு', cat_comp_out:'🏢 கம்பெனி செலவு', cat_site_in:'🏗️ சைட் / ஓனர் வரவு', cat_other_in:'📝 இதர வரவு',
    cat_site_out:'🏗️ சைட் செலவு', cat_shop:'🏪 கடை பில்', cat_veh:'🚜 வாகன வாடகை', cat_labour:'👷 ஆட்கள் சம்பளம்', cat_other_out:'📝 இதர செலவு',
    suspense:'⏳ சஸ்பென்ஸ்', export_note:'பாதுகாப்பிற்காக போட்டோக்கள் தவிர்த்து அனைத்து கணக்குகளும் கீழே உள்ளன:'
  },
  en: {
    app_title:'SiteBook', active_site:'● Primary Site', sup_cash:'💼 Supervisor Cash', details:'Details ▸',
    cash_in:'Cash In', cash_out:'Cash Out', balance:'Balance', net:'Net Balance', quick_tools:'⚡ Quick Tools',
    t_calc:'Calculators', t_mbook:'M-Book', t_dpr:'Daily Report', t_photo:'Site Photos', t_rem:'Reminders', t_pdf:'PDF Reports',
    weekly_sal:'💵 Weekly Salary', nav_home:'Home', nav_site:'Sites', nav_labour:'Labour', nav_mat:'Material', nav_acc:'Accounts',
    p_sites:'📋 Projects / Sites', add_site:'+ Add Site', edit_site:'✏️ Edit Site', p_labour:'👷 Labour Teams', add_team:'+ Add Team',
    p_mat:'🧱 Materials & Vehicles', shops:'🏪 Shops', vehicles:'🚜 Vehicles', all:'All', by_date:'📅 By Date',
    add_shop:'+ Add Shop', add_veh:'+ Add Vehicle', add_btn:'+ Add', back_all:'← All',
    p_acc:'💰 Accounts', btn_in:'+ Cash In', btn_out:'− Cash Out', today:'Today', date_range:'📆 Range',
    p_calc:'🧮 Calculators (19)', p_mbook:'📏 Measurement Book', p_dpr:'📝 Daily Report', p_photo:'📸 Site Photos',
    p_rem:'🔔 Reminders', add_rem:'+ Add Reminder', p_pdf:'📊 PDF Reports', btn_pdf:'📄 Generate PDF / Print',
    p_set:'⚙️ Settings & Security', sec_title:'🛡️ Security & Permissions', backup_title:'💾 Data Backup',
    perm_cam:'📷 Camera', perm_sto:'🖼️ Gallery / Storage', app_set:'⚙️ Phone App Settings',
    save:'💾 Save', edit_rates:'✏️ Wage Rates', lbl_site:'Site', lbl_date:'Date', lbl_weather:'Weather', lbl_lcount:'Labour Count',
    lbl_work:'Work Done', lbl_mat:'Materials', lbl_note:'Description / Note', lbl_photo:'Photo', lbl_comp:'Company Name (PDF)',
    lbl_sup:'Supervisor Name (PDF)', lbl_sname:'Site Name', lbl_loc:'Location', lbl_bud:'Budget (₹)', lbl_trade:'Work Trade',
    lbl_tname:'Mestri / Team Name', lbl_name:'Name', lbl_item:'Item (23)', lbl_cname:'Custom Item Name', lbl_qual:'Quality / Grade',
    lbl_unit:'Unit', lbl_veh:'Vehicle', lbl_mode:'Hire Mode', lbl_qty:'Quantity', lbl_rate:'Rate (₹)', lbl_tot:'Total (₹)',
    lbl_pay:'Payment Mode', lbl_cat:'Category', lbl_amt:'Amount (₹)', no_data:'No records found', del_confirm:'Delete this item?',
    credit_due:'Credit Due', primary:'Primary', set_primary:'Set Primary', calc_btn:'🧮 Calculate', add_batch:'+ Add',
    paid:'Paid ✓', bal_short:'Bal', adv_short:'Adv', settle_btn:'Settle Salary', undo_settle:'Undo Paid ↺',
    cat_comp:'🏢 Company Cash', cat_comp_out:'🏢 Company Expense', cat_site_in:'🏗️ Site / Owner In', cat_other_in:'📝 Other In',
    cat_site_out:'🏗️ Site Expense', cat_shop:'🏪 Shop Bill', cat_veh:'🚜 Vehicle Hire', cat_labour:'👷 Labour Salary', cat_other_out:'📝 Other Expense',
    suspense:'⏳ Suspense', export_note:'All records (excluding photos for safety) are shown below:'
  }
};

const TRADES = {
  masonry: { ta:'கட்டுமான குழு', en:'Masonry Team', roles:[{ta:'மேசன்',en:'Mason',r:1000},{ta:'மமுட்டியாளர்',en:'Male Helper',r:750},{ta:'சிற்றாள்',en:'Female Helper',r:600}] },
  painter: { ta:'பெயிண்டர் குழு', en:'Painter Team', roles:[{ta:'தலைமை பெயிண்டர்',en:'Head Painter',r:1000},{ta:'உதவி பெயிண்டர்',en:'Helper',r:700}] },
  carpenter: { ta:'கார்பெண்டர் குழு', en:'Carpenter Team', roles:[{ta:'கார்பெண்டர்',en:'Carpenter',r:1100},{ta:'உதவியாளர்',en:'Helper',r:700}] },
  tiles: { ta:'டைல்ஸ் & கிரானைட்', en:'Tiles & Granite', roles:[{ta:'டைல்ஸ் மேசன்',en:'Tile Mason',r:1100},{ta:'உதவியாளர்',en:'Helper',r:700}] },
  electrician: { ta:'எலக்ட்ரீஷியன்', en:'Electrician', roles:[{ta:'எலக்ட்ரீஷியன்',en:'Electrician',r:1000},{ta:'உதவியாளர்',en:'Helper',r:650}] },
  plumber: { ta:'பிளம்பர்', en:'Plumber', roles:[{ta:'பிளம்பர்',en:'Plumber',r:1000},{ta:'உதவியாளர்',en:'Helper',r:650}] },
  centering: { ta:'சென்டரிங் குழு', en:'Centering', roles:[{ta:'சென்டரிங்',en:'Centering',r:1000},{ta:'உதவியாளர்',en:'Helper',r:700}] },
  barbender: { ta:'பார்பெண்டர்', en:'Bar Bender', roles:[{ta:'பார்பெண்டர்',en:'Bar Bender',r:1000},{ta:'உதவியாளர்',en:'Helper',r:700}] },
  welding: { ta:'வெல்டிங் & கிரில்', en:'Welding', roles:[{ta:'வெல்டர்',en:'Welder',r:1000},{ta:'உதவியாளர்',en:'Helper',r:650}] },
  pop: { ta:'ஃபால்ஸ் சீலிங் / POP', en:'False Ceiling', roles:[{ta:'டெக்னீஷியன்',en:'Technician',r:1000},{ta:'உதவியாளர்',en:'Helper',r:650}] },
  waterproof: { ta:'வாட்டர் புரூஃபிங்', en:'Waterproofing', roles:[{ta:'டெக்னீஷியன்',en:'Technician',r:1000},{ta:'உதவியாளர்',en:'Helper',r:650}] },
  coolie: { ta:'மண்வேலை / கூலி', en:'General Labour', roles:[{ta:'ஆண் கூலி',en:'Male',r:750},{ta:'பெண் கூலி',en:'Female',r:550}] }
};

const DAYS_LIST = [
  {k:'sun', ta:'ஞாயிறு', en:'Sun'},
  {k:'mon', ta:'திங்கள்', en:'Mon'},
  {k:'tue', ta:'செவ்வாய்', en:'Tue'},
  {k:'wed', ta:'புதன்', en:'Wed'},
  {k:'thu', ta:'வியாழன்', en:'Thu'},
  {k:'fri', ta:'வெள்ளி', en:'Fri'},
  {k:'sat', ta:'சனி (சம்பளம்)', en:'Sat (Pay Day)'}
];

const DEFAULT_DATA = {
  settings: { company: '', supervisor: '', lang: 'ta', theme: 'dark', activeSiteId: 0 },
  sites: [], teams: [], shops: [], vehVendors: [], purchases: [],
  vendorPayments: [], suspense: [],
  accounts: [], mbooks: [], dprs: [], photos: [], reminders: []
};

function cloneDefaultDb() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function loadDbSafe() {
  try {
    const raw = localStorage.getItem('sitebook_db_v4');
    if (!raw) return cloneDefaultDb();
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : cloneDefaultDb();
  } catch (e) {
    return cloneDefaultDb();
  }
}

let db = loadDbSafe();
let _sbSyncPaused = false;
let _sbPushTimer = null;
let _sbPulling = false;
let _gateMode = 'login';

function ensureDbSchema() {
  if (!db || typeof db !== 'object') db = cloneDefaultDb();
  db.settings = Object.assign({}, DEFAULT_DATA.settings, db.settings || {});
  ['sites', 'teams', 'shops', 'vehVendors', 'purchases', 'vendorPayments', 'suspense', 'accounts', 'mbooks', 'dprs', 'photos', 'reminders']
    .forEach(k => { if (!Array.isArray(db[k])) db[k] = []; });
}
ensureDbSchema();

function esc(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function t(k) {
  const l = (db.settings && db.settings.lang) || 'ta';
  return (I18N[l] && I18N[l][k]) || (I18N.ta && I18N.ta[k]) || k;
}

// நடப்பு (Active) சைட்டுக்கு முன்னுரிமை கொடுக்கும்
function getActiveSite() {
  ensureDbSchema();
  const primaryActive = db.sites.find(s => s.id == db.settings.activeSiteId && !s.completed);
  if (primaryActive) return primaryActive;
  const anyActive = db.sites.find(s => !s.completed);
  if (anyActive) return anyActive;
  return db.sites[0] || null;
}

function showDbToast(msg) {
  if (!document.body) return;
  let el = document.getElementById('sb-db-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sb-db-toast';
    el.style.cssText = 'position:fixed;bottom:76px;left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;border:1px solid #f59e0b;padding:10px 16px;border-radius:10px;font-size:12px;font-weight:700;z-index:10050;max-width:90%;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,0.45);';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.style.display = 'none'; }, 3500);
}

function saveDb(skipCloudPush) {
  ensureDbSchema();
  const nowTs = Date.now();
  try {
    localStorage.setItem('sitebook_db_v4', JSON.stringify(db));
    localStorage.setItem(DB_TS_KEY, String(nowTs));
  } catch (e) {
    showDbToast(db.settings.lang === 'ta'
      ? 'Storage நிறைந்துவிட்டது! பழைய போட்டோக்களை நீக்கவும்.'
      : 'Storage full! Delete old photos.');
  }

  if (!skipCloudPush && !_sbSyncPaused) {
    clearTimeout(_sbPushTimer);
    _sbPushTimer = setTimeout(() => {
      pushSiteBookCloudNow(false, nowTs);
    }, 300);
  }
}

/* ==================== STARTUP AUTH GATE + FORGOT PASSWORD + SYNC ==================== */
function getAuthSession() {
  try { return JSON.parse(localStorage.getItem(AUTH_STORE_KEY) || 'null'); } catch (e) { return null; }
}

function mapAuthError(code) {
  const c = String(code || '');
  if (c.includes('EMAIL_EXISTS')) return 'இந்த Email ஏற்கனவே உள்ளது. Login செய்யவும்.';
  if (c.includes('INVALID_LOGIN_CREDENTIALS') || c.includes('INVALID_PASSWORD') || c.includes('EMAIL_NOT_FOUND')) {
    return 'Email அல்லது Password தவறு. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.';
  }
  if (c.includes('WEAK_PASSWORD')) return 'Password குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.';
  if (c.includes('INVALID_EMAIL')) return 'சரியான Email முகவரியை உள்ளிடவும்.';
  if (c.includes('TOO_MANY_ATTEMPTS')) return 'பலமுறை தவறான முயற்சி! சிறிது நேரம் கழித்து முயற்சிக்கவும்.';
  if (c.includes('USER_DISABLED')) return 'இந்த கணக்கு முடக்கப்பட்டுள்ளது.';
  return 'பிழை: ' + c;
}

function setAuthGateMode(mode) {
  _gateMode = mode === 'signup' ? 'signup' : 'login';
  const tLog = document.getElementById('gateTabLogin');
  const tSig = document.getElementById('gateTabSignup');
  const btn = document.getElementById('gateSubmitBtn');
  if (tLog && tSig && btn) {
    if (_gateMode === 'login') {
      tLog.style.background = '#F5B400'; tLog.style.color = '#111827';
      tSig.style.background = 'transparent'; tSig.style.color = '#9ca3af';
      btn.textContent = '🔑 உள்நுழை (Login)';
    } else {
      tSig.style.background = '#F5B400'; tSig.style.color = '#111827';
      tLog.style.background = 'transparent'; tLog.style.color = '#9ca3af';
      btn.textContent = '📝 புதிய கணக்கு உருவாக்கு (Sign Up)';
    }
  }
}

function toggleGatePass() {
  const inp = document.getElementById('gatePass');
  const btn = document.getElementById('gateEyeBtn');
  if (!inp) return;
  if (inp.type === 'password') {
    inp.type = 'text';
    if (btn) btn.textContent = '🙈';
  } else {
    inp.type = 'password';
    if (btn) btn.textContent = '👁️';
  }
}

function openAuthGate() {
  localStorage.removeItem(AUTH_SKIP_KEY);
  const gate = document.getElementById('authGate');
  if (gate) gate.style.display = 'flex';
}

function sbSkipAuth() {
  localStorage.setItem(AUTH_SKIP_KEY, '1');
  const gate = document.getElementById('authGate');
  if (gate) gate.style.display = 'none';
  showDbToast('Offline முறையில் தொடர்கிறது. எப்போது வேண்டுமானாலும் Settings-இல் Login செய்யலாம்.');
}

function updateAuthUI() {
  const s = getAuthSession();
  const outBox = document.getElementById('authLoggedOut');
  const inBox = document.getElementById('authLoggedIn');
  const emEl = document.getElementById('authUserEmail');
  const gate = document.getElementById('authGate');
  const skipped = localStorage.getItem(AUTH_SKIP_KEY) === '1';

  if (s && s.uid && s.idToken) {
    if (outBox) outBox.style.display = 'none';
    if (inBox) inBox.style.display = 'block';
    if (emEl) emEl.textContent = s.email || '';
    if (gate) gate.style.display = 'none';
  } else {
    if (outBox) outBox.style.display = 'block';
    if (inBox) inBox.style.display = 'none';
    if (gate) gate.style.display = skipped ? 'none' : 'flex';
  }
}

function sbGateSubmit() {
  const email = (document.getElementById('gateEmail').value || '').trim();
  const password = (document.getElementById('gatePass').value || '').trim();
  const btn = document.getElementById('gateSubmitBtn');

  if (!email || !email.includes('@')) {
    showDbToast('சரியான Email முகவரியை உள்ளிடவும்');
    return;
  }
  if (password.length < 6) {
    showDbToast('Password குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்');
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    showDbToast('இணைய இணைப்பு இல்லை. Offline-இல் தொடரவும்.');
    return;
  }

  const oldTxt = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = '⏳ காத்திருக்கவும்...'; }

  const ep = _gateMode === 'signup' ? 'accounts:signUp' : 'accounts:signInWithPassword';
  fetch(`https://identitytoolkit.googleapis.com/v1/${ep}?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  })
  .then(r => r.json())
  .then(res => {
    if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    if (res.error) throw new Error(res.error.message);
    localStorage.removeItem(AUTH_SKIP_KEY);
    localStorage.setItem(AUTH_STORE_KEY, JSON.stringify({
      uid: res.localId,
      email: res.email,
      idToken: res.idToken,
      refreshToken: res.refreshToken,
      expiresAt: Date.now() + (Number(res.expiresIn || 3600) - 120) * 1000
    }));
    updateAuthUI();
    showDbToast(_gateMode === 'signup' ? 'கணக்கு உருவாக்கப்பட்டது ✓' : 'உள்நுழைவு வெற்றிகரமாக முடிந்தது ✓');
    pullSiteBookCloudNow(true);
  })
  .catch(err => {
    if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    showDbToast(mapAuthError(err.message));
  });
}

function sbForgotPassword() {
  const email = (document.getElementById('gateEmail').value || '').trim();
  if (!email || !email.includes('@')) {
    showDbToast('முதலில் உங்கள் Email-ஐ உள்ளிட்டுவிட்டு Forgot தட்டவும்');
    return;
  }
  fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestType: 'PASSWORD_RESET', email })
  })
  .then(r => r.json())
  .then(res => {
    if (res.error) throw new Error(res.error.message);
    showDbToast('Password மாற்றும் லிங்க் உங்கள் Email-க்கு அனுப்பப்பட்டது ✓ (Spam-ஐயும் பார்க்கவும்)');
  })
  .catch(err => showDbToast(mapAuthError(err.message)));
}

function clearLocalUserData() {
  _sbSyncPaused = true;
  clearTimeout(_sbPushTimer);
  const keepLang = (db && db.settings && db.settings.lang) || 'ta';
  const keepTheme = (db && db.settings && db.settings.theme) || 'dark';
  db = cloneDefaultDb();
  db.settings.lang = keepLang;
  db.settings.theme = keepTheme;
  try {
    localStorage.removeItem('sitebook_db_v4');
    localStorage.removeItem(DB_TS_KEY);
  } catch (e) {}
  if (typeof renderAll === 'function') renderAll();
  _sbSyncPaused = false;
}

function sbLogout() {
  localStorage.removeItem(AUTH_STORE_KEY);
  localStorage.removeItem(AUTH_SKIP_KEY);
  clearLocalUserData();
  updateAuthUI();
  showDbToast('Logout செய்யப்பட்டது — உள்ளூர் டேட்டா பாதுகாப்பாகச் சுத்தப்படுத்தப்பட்டது ✓');
}

function executeDeleteAccountNow() {
  const s = getAuthSession();
  if (!s || !s.uid || !s.idToken) return;
  getValidSession().then(valid => {
    if (!valid) return;
    fetch(`${FIREBASE_BASE_URL}/users/${valid.uid}.json?auth=${valid.idToken}`, { method: 'DELETE' })
      .finally(() => {
        fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${FIREBASE_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: valid.idToken })
        })
        .then(r => r.json())
        .then(res => {
          if (res.error) throw new Error(res.error.message);
          localStorage.removeItem(AUTH_STORE_KEY);
          localStorage.removeItem(AUTH_SKIP_KEY);
          clearLocalUserData();
          updateAuthUI();
          showDbToast('உங்கள் கணக்கு நிரந்தரமாக நீக்கப்பட்டது ✓');
        })
        .catch(() => showDbToast('பாதுகாப்புக் காரணத்தால் மீண்டும் Login செய்து Delete முயற்சிக்கவும்.'));
      });
  });
}

// WebView-Safe Custom Popup பயன்படுத்தி கணக்கு நீக்கம்
function sbDeleteAccount() {
  const s = getAuthSession();
  if (!s || !s.uid || !s.idToken) return;
  ensureDelModal();
  _pendingDelCtx = { col: '__delete_account__', id: 0 };
  const isEn = db.settings.lang === 'en';
  document.getElementById('sbDelTitle').textContent = isEn ? '🗑️ Delete Cloud Account?' : '🗑️ கணக்கை நிரந்தரமாக நீக்கவா?';
  document.getElementById('sbDelMsg').textContent = isEn
    ? 'This will permanently delete your Cloud Account and all Cloud Data. Continue?'
    : 'உங்கள் Cloud கணக்கு மற்றும் அதில் உள்ள அனைத்து கணக்குகளும் நிரந்தரமாக அழியும். தொடரவா?';
  document.getElementById('sb-del-overlay').style.display = 'flex';
}

function getValidSession() {
  const s = getAuthSession();
  if (!s || !s.uid || !s.idToken) return Promise.resolve(null);
  if (!s.expiresAt || Date.now() < s.expiresAt || !s.refreshToken) {
    return Promise.resolve(s);
  }
  return fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(s.refreshToken)}`
  })
  .then(r => r.json())
  .then(res => {
    if (!res || !res.id_token) return s;
    const updated = Object.assign({}, s, {
      idToken: res.id_token,
      refreshToken: res.refresh_token || s.refreshToken,
      expiresAt: Date.now() + (Number(res.expires_in || 3600) - 120) * 1000
    });
    localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(updated));
    return updated;
  })
  .catch(() => s);
}

function pushSiteBookCloudNow(showFeedback, forcedTs) {
  if (typeof fetch !== 'function') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (showFeedback) showDbToast('இணைய இணைப்பு இல்லை (Offline)');
    return;
  }
  getValidSession().then(s => {
    if (!s) {
      if (showFeedback) showDbToast('முதலில் Settings-இல் Login செய்யவும்');
      return;
    }
    const ts = forcedTs || Date.now();
    try { localStorage.setItem(DB_TS_KEY, String(ts)); } catch (e) {}
    const cleanDb = Object.assign({}, db, { photos: [] });
    const url = `${FIREBASE_BASE_URL}/users/${s.uid}/sitebook_data.json?auth=${s.idToken}`;

    fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updatedAt: ts, data: cleanDb })
    }).then(res => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      if (showFeedback) showDbToast('உங்கள் கணக்கில் Sync ஆனது ✓');
    }).catch(() => {
      if (showFeedback) showDbToast('Sync தோல்வி (Rules / Login சரிபார்க்கவும்)');
    });
  });
}

function pullSiteBookCloudNow(showFeedback) {
  if (_sbPulling || typeof fetch !== 'function') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  _sbPulling = true;

  getValidSession().then(s => {
    if (!s) {
      _sbPulling = false;
      return;
    }
    const url = `${FIREBASE_BASE_URL}/users/${s.uid}/sitebook_data.json?auth=${s.idToken}&t=${Date.now()}`;
    fetch(url, { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(remote => {
        _sbPulling = false;
        if (!remote || !remote.data) {
          if (showFeedback) pushSiteBookCloudNow(false);
          return;
        }
        const localTs = Number(localStorage.getItem(DB_TS_KEY) || 0);
        const remoteTs = Number(remote.updatedAt || 0);
        if (showFeedback || remoteTs > localTs) {
          _sbSyncPaused = true;
          const localPhotos = Array.isArray(db.photos) ? db.photos : [];
          const localTheme = db.settings && db.settings.theme ? db.settings.theme : 'dark';
          db = Object.assign(cloneDefaultDb(), remote.data);
          db.settings = Object.assign({}, DEFAULT_DATA.settings, remote.data.settings || {});
          if (!db.settings.theme) db.settings.theme = localTheme;
          db.photos = localPhotos;
          ensureDbSchema();
          try {
            localStorage.setItem('sitebook_db_v4', JSON.stringify(db));
            localStorage.setItem(DB_TS_KEY, String(remoteTs));
          } catch (e) {}
          if (typeof applyTheme === 'function') applyTheme();
          if (typeof applyLang === 'function') applyLang();
          if (typeof renderAll === 'function') renderAll();
          _sbSyncPaused = false;
          if (showFeedback) showDbToast('உங்கள் Cloud டேட்டா மீட்கப்பட்டது ✓');
        }
      })
      .catch(() => { _sbPulling = false; });
  });
}

document.addEventListener('DOMContentLoaded', updateAuthUI);
setTimeout(() => { updateAuthUI(); pullSiteBookCloudNow(false); }, 1100);
setInterval(() => { if (!document.hidden) pullSiteBookCloudNow(false); }, 6000);
window.addEventListener('online', () => pullSiteBookCloudNow(false));
document.addEventListener('visibilitychange', () => { if (!document.hidden) pullSiteBookCloudNow(false); });

/* WebView-Safe Custom Delete Confirmation */
let _pendingDelCtx = null;

function ensureDelModal() {
  if (!document.body || document.getElementById('sb-del-overlay')) return;
  const ov = document.createElement('div');
  ov.id = 'sb-del-overlay';
  ov.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:10020;align-items:center;justify-content:center;padding:16px;';
  ov.innerHTML = `
    <div style="background:#181c26;color:#f3f4f6;width:100%;max-width:340px;border:1px solid #ef4444;border-radius:14px;padding:16px;box-sizing:border-box;">
      <div id="sbDelTitle" style="font-size:15px;font-weight:700;color:#f87171;margin-bottom:8px;">🗑️ நீக்கவா?</div>
      <div id="sbDelMsg" style="font-size:13px;color:#d1d5db;margin-bottom:14px;"></div>
      <div style="display:flex;gap:8px;">
        <button onclick="closeDelModal()" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:700;">ரத்து</button>
        <button onclick="confirmDelItemNow()" style="flex:1;background:#dc2626;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:700;">நீக்கு</button>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
}

function closeDelModal() {
  _pendingDelCtx = null;
  const ov = document.getElementById('sb-del-overlay');
  if (ov) ov.style.display = 'none';
}

function executeDelItem(col, id) {
  ensureDbSchema();
  if (!Array.isArray(db[col])) return false;

  if (col === 'accounts') {
    const acc = db.accounts.find(a => a.id === id);
    if (acc && acc.fromSuspense) {
      showDbToast(db.settings.lang === 'ta'
        ? 'இதை சஸ்பென்ஸ் கணக்கில் சென்று நீக்கவும்.'
        : 'Please delete this inside Suspense Passbook.');
      return false;
    }
    if (acc && acc.settleKey) {
      const parts = acc.settleKey.split('_');
      const team = db.teams.find(x => x.id == parts[1]);
      const wkKey = parts.slice(2).join('_');
      if (team && team.weeks && team.weeks[wkKey]) team.weeks[wkKey].settled = false;
    }
    if (acc && acc.vendorPayId) {
      db.vendorPayments = db.vendorPayments.filter(vp => vp.id !== acc.vendorPayId);
    }
    if (acc && acc.purchaseId) {
      const p = db.purchases.find(x => x.id === acc.purchaseId);
      if (p) p.payMode = 'credit';
    }
  }

  db[col] = db[col].filter(x => x.id !== id);

  if (col === 'sites' && db.settings.activeSiteId == id) {
    const nextAct = db.sites.find(s => !s.completed);
    db.settings.activeSiteId = nextAct ? nextAct.id : (db.sites[0] ? db.sites[0].id : 0);
  }
  if (col === 'purchases') {
    db.accounts = db.accounts.filter(a => a.purchaseId !== id);
  }
  if (col === 'teams' && typeof activeTeamId !== 'undefined' && activeTeamId === id && typeof closeTeamDetail === 'function') {
    closeTeamDetail();
  }

  saveDb();
  if (typeof renderAll === 'function') renderAll();
  return true;
}

function confirmDelItemNow() {
  if (!_pendingDelCtx) return closeDelModal();
  const { col, id } = _pendingDelCtx;
  closeDelModal();
  if (col === '__delete_account__') {
    executeDeleteAccountNow();
    return;
  }
  executeDelItem(col, id);
}

function delItem(col, id) {
  ensureDbSchema();
  if (col === 'accounts') {
    const acc = db.accounts.find(a => a.id === id);
    if (acc && acc.fromSuspense) {
      showDbToast(db.settings.lang === 'ta'
        ? 'இதை சஸ்பென்ஸ் கணக்கில் சென்று நீக்கவும்.'
        : 'Please delete this inside Suspense Passbook.');
      return false;
    }
  }
  ensureDelModal();
  _pendingDelCtx = { col, id };
  const isEn = db.settings.lang === 'en';
  document.getElementById('sbDelTitle').textContent = isEn ? '🗑️ Confirm Delete' : '🗑️ நீக்கவா?';
  document.getElementById('sbDelMsg').textContent = t('del_confirm');
  document.getElementById('sb-del-overlay').style.display = 'flex';
  return false;
}
