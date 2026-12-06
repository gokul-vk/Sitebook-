/* SiteBook - Database, Schema, Language & Firebase Live Cloud Sync Module */
const DB_STORAGE_KEY = 'sitebook_db_v4';
const DB_TS_KEY = 'sitebook_last_updated_at';
const FIREBASE_DB_URL = 'https://sitebook-2895d-default-rtdb.firebaseio.com';
const SITEBOOK_SYNC_PATH = 'sitebook_shared_data/main';

const DEFAULT_DATA = {
  sites: [{ id: 1, name: 'Main Site', loc: 'Tiruchengode' }],
  teams: [],
  purchases: [],
  vendorPayments: [],
  shops: [{ id: 1, name: 'Main Hardware Shop' }],
  vehVendors: [{ id: 1, name: 'Lorry / Tipper Transport' }],
  accounts: [],
  suspense: [],
  mbooks: [],
  dprs: [],
  photos: [],
  reminders: [],
  settings: {
    company: 'SiteBook Construction',
    supervisor: '',
    lang: 'ta',
    theme: 'theme-gold'
  }
};

function cloneDefaultDb() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

let db = cloneDefaultDb();
let _sbFirebaseDb = null;
let _sbSyncPaused = false;
let _sbPushTimer = null;

function ensureDbSchema() {
  if (!db || typeof db !== 'object') db = cloneDefaultDb();
  const arrays = ['sites', 'teams', 'purchases', 'vendorPayments', 'shops', 'vehVendors', 'accounts', 'suspense', 'mbooks', 'dprs', 'photos', 'reminders'];
  arrays.forEach(k => {
    if (!Array.isArray(db[k])) db[k] = [];
  });
  if (!db.settings || typeof db.settings !== 'object') {
    db.settings = cloneDefaultDb().settings;
  }
}

function getLocalToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const TODAY = getLocalToday();

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      db = Object.assign(cloneDefaultDb(), parsed);
    }
  } catch (e) {
    db = cloneDefaultDb();
  }
  ensureDbSchema();
}

function saveDb(skipCloudPush) {
  ensureDbSchema();
  const nowTs = Date.now();
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    localStorage.setItem(DB_TS_KEY, String(nowTs));
  } catch (e) {}

  if (!skipCloudPush && !_sbSyncPaused) {
    clearTimeout(_sbPushTimer);
    _sbPushTimer = setTimeout(() => {
      pushSiteBookCloudNow(false, nowTs);
    }, 200);
  }
}

function pushSiteBookCloudNow(showFeedback, forcedTs) {
  try {
    if (!_sbFirebaseDb) initSiteBookCloudSync();
    if (!_sbFirebaseDb || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      if (showFeedback && typeof toolToast === 'function') {
        toolToast('இணைய இணைப்பு இல்லை / Offline');
      }
      return;
    }
    const ts = forcedTs || Date.now();
    localStorage.setItem(DB_TS_KEY, String(ts));
    const cleanDb = Object.assign({}, db, { photos: [] });
    _sbFirebaseDb.ref(SITEBOOK_SYNC_PATH).set({
      updatedAt: ts,
      sourceUrl: 'https://gokul-vk.github.io/Sitebook-/',
      data: cleanDb
    }).then(() => {
      if (showFeedback && typeof toolToast === 'function') {
        toolToast('Cloud Sync முடிந்தது ✓');
      }
    }).catch(() => {
      if (showFeedback && typeof toolToast === 'function') {
        toolToast('Cloud Sync தோல்வி');
      }
    });
  } catch (e) {}
}

function initSiteBookCloudSync() {
  try {
    if (typeof firebase === 'undefined' || !FIREBASE_DB_URL.startsWith('https://')) return;
    if (!firebase.apps.length) {
      firebase.initializeApp({ databaseURL: FIREBASE_DB_URL });
    }
    _sbFirebaseDb = firebase.database();

    _sbFirebaseDb.ref(SITEBOOK_SYNC_PATH).on('value', (snap) => {
      const remote = snap.val();
      if (!remote || typeof remote !== 'object' || !remote.data) return;

      const localTs = Number(localStorage.getItem(DB_TS_KEY) || 0);
      const remoteTs = Number(remote.updatedAt || 0);

      if (remoteTs > localTs) {
        _sbSyncPaused = true;
        db = Object.assign(cloneDefaultDb(), remote.data);
        ensureDbSchema();
        try {
          localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
          localStorage.setItem(DB_TS_KEY, String(remoteTs));
        } catch (e) {}

        if (typeof applyTheme === 'function') applyTheme();
        if (typeof applyLang === 'function') applyLang();
        if (typeof renderAll === 'function') renderAll();
        _sbSyncPaused = false;
      }
    });
  } catch (e) {
    _sbSyncPaused = false;
  }
}

const I18N = {
  ta: {
    p_dash: '🏠 முகப்பு',
    p_sites: '🏗️ சைட்கள்',
    p_labour: '👷 ஆட்கள் & கூலி',
    p_mat: '🧱 பொருட்கள் & கடன்',
    p_acc: '💰 வரவு - செலவு',
    p_sus: '⏳ சஸ்பென்ஸ்',
    p_calc: '🧮 கால்குலேட்டர்',
    p_mbook: '📐 M-Book',
    p_dpr: '📝 தினசரி அறிக்கை',
    p_photos: '📷 சைட் போட்டோ',
    p_rem: '🔔 நினைவூட்டல்',
    p_pdf: '📊 PDF அறிக்கைகள்',
    p_theme: '🎨 தீம்கள் & மொழி',
    p_set: '⚙️ அமைப்புகள் & பேக்கப்',
    k_in: 'மொத்த வரவு',
    k_out: 'மொத்த செலவு',
    k_sus: 'சஸ்பென்ஸ் பாக்கி',
    k_bal: 'நிகர இருப்பு',
    lbl_site: 'சைட்',
    btn_pdf: '📄 PDF அறிக்கை / Print',
    add_btn: '+ சேர்',
    no_data: 'தகவல்கள் இல்லை'
  },
  en: {
    p_dash: '🏠 Dashboard',
    p_sites: '🏗️ Sites',
    p_labour: '👷 Labour & Wages',
    p_mat: '🧱 Materials & Credit',
    p_acc: '💰 Cash In / Out',
    p_sus: '⏳ Suspense',
    p_calc: '🧮 Calculators',
    p_mbook: '📐 M-Book',
    p_dpr: '📝 Daily Report',
    p_photos: '📷 Site Photos',
    p_rem: '🔔 Reminders',
    p_pdf: '📊 PDF Reports',
    p_theme: '🎨 Themes & Lang',
    p_set: '⚙️ Settings & Backup',
    k_in: 'Total Cash In',
    k_out: 'Total Cash Out',
    k_sus: 'Pending Suspense',
    k_bal: 'Net Balance',
    lbl_site: 'Site',
    btn_pdf: '📄 PDF Report / Print',
    add_btn: '+ Add',
    no_data: 'No records found'
  }
};

function t(key) {
  const lang = (db && db.settings && db.settings.lang) || 'ta';
  return (I18N[lang] && I18N[lang][key]) || (I18N.ta && I18N.ta[key]) || key;
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k);
  });
}

loadDb();
initSiteBookCloudSync();
