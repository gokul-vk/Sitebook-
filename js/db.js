<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="SiteBook">
<title>SiteBook - Construction Site Assistant</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="themes.css">
</head>
<body>

<div id="splash">
  <svg width="90" height="90" viewBox="0 0 108 108">
    <rect width="108" height="108" rx="22" fill="#161C26" stroke="#F5B400" stroke-width="3"/>
    <path fill="#FFF" d="M31,73 L31,61 L35,61 L35,73 Z M37,72 L37,54 L43,54 L43,72 Z M45,71 L45,58 L50,58 L50,71 Z M52,70 L52,63 L56,63 L56,70 Z"/>
    <path fill="#F5B400" d="M33,55 C33,35 45,26 57,26 C69,26 78,36 78,52 L83,55 C85,56 84,60 80,61 L31,61 C28,60 28,56 33,55 Z"/>
    <path fill="#FFE169" d="M51,26 L61,26 L64,53 L48,53 Z"/>
    <path fill="#E09600" d="M29,57 C45,54 67,54 83,57 C84,60 81,62 77,62 L32,62 C29,62 28,60 29,57 Z"/>
    <path fill="#22C55E" d="M26,78 C44,68 65,67 84,68 C67,72 47,75 26,78 Z"/>
  </svg>
  <h1 style="color:#fff;margin-top:12px;font-size:22px;">சைட் புக் <span style="color:#F5B400;">SiteBook</span></h1>
  <p style="color:#9CA3AF;font-size:11px;margin-top:4px;">Plan • Monitor • Build Better</p>
  <div class="splash-loader"></div>
  <div class="caution-bar"></div>
</div>

<header class="topbar">
  <div class="brand">
    <button class="icon-btn" onclick="openDrawer()">☰</button>
    <svg width="32" height="32" viewBox="0 0 108 108" style="flex-shrink:0;">
      <rect width="108" height="108" rx="20" fill="#1E2633" stroke="#F5B400" stroke-width="4"/>
      <path fill="#FFF" d="M31,73 L31,61 L35,61 L35,73 Z M37,72 L37,54 L43,54 L43,72 Z M45,71 L45,58 L50,58 L50,71 Z M52,70 L52,63 L56,63 L56,70 Z"/>
      <path fill="#F5B400" d="M33,55 C33,35 45,26 57,26 C69,26 78,36 78,52 L83,55 C85,56 84,60 80,61 L31,61 C28,60 28,56 33,55 Z"/>
      <path fill="#22C55E" d="M26,78 C44,68 65,67 84,68 C67,72 47,75 26,78 Z"/>
    </svg>
    <div>
      <div class="brand-title" id="appTitle">சைட் புக்</div>
      <div class="brand-sub">SiteBook v1.0</div>
    </div>
  </div>
  <div class="top-actions">
    <button class="icon-btn" onclick="toggleLang()" id="langBtn" style="font-size:11px;font-weight:800;color:var(--gold);">EN</button>
    <button class="icon-btn" onclick="toggleTheme()">🌗</button>
  </div>
</header>

<div class="drawer-overlay" id="drawerOverlay" onclick="closeDrawer()"></div>
<aside class="drawer" id="drawer">
  <div class="drawer-head">
    <div class="brand"><div class="brand-title" id="drawerTitle">சைட் புக்</div></div>
    <button class="icon-btn" onclick="closeDrawer()">✕</button>
  </div>
  <div class="drawer-list" id="drawerList"></div>
</aside>

<!-- 1. DASHBOARD -->
<section id="page-dashboard" class="page active">
  <div class="hero-banner" onclick="navTo('projects')">
    <span class="hero-badge" data-i18n="active_site">● முதன்மை சைட்</span>
    <div style="font-size:16px;font-weight:800;color:#F5B400;" id="heroSiteName"></div>
    <div style="font-size:11px;color:#CBD5E1;margin-top:2px;" id="heroSiteLoc"></div>
  </div>

  <div class="card" onclick="openCashBreakdown()">
    <div class="sec-title">
      <span data-i18n="sup_cash">💼 சூப்பர்வைசர் பண இருப்பு</span>
      <span class="badge" data-i18n="details">விபரம் ▸</span>
    </div>
    <div class="cash-box">
      <div class="cash-pill"><div class="lbl" data-i18n="cash_in">வரவு</div><div class="val c-green" id="dashIn">₹0</div></div>
      <div class="cash-pill"><div class="lbl" data-i18n="cash_out">செலவு</div><div class="val c-red" id="dashOut">₹0</div></div>
      <div class="cash-pill"><div class="lbl" data-i18n="balance">இருப்பு</div><div class="val c-gold" id="dashBal">₹0</div></div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span data-i18n="quick_tools">⚡ விரைவு கருவிகள்</span></div>
    <div class="tools-grid">
      <div class="tool-btn" onclick="navTo('calculators')"><span>🧮</span><b data-i18n="t_calc">கால்குலேட்டர்</b></div>
      <div class="tool-btn" onclick="navTo('mbook')"><span>📏</span><b data-i18n="t_mbook">அளவு புத்தகம்</b></div>
      <div class="tool-btn" onclick="navTo('dpr')"><span>📝</span><b data-i18n="t_dpr">Daily Report</b></div>
      <div class="tool-btn" onclick="navTo('photos')"><span>📸</span><b data-i18n="t_photo">சைட் போட்டோ</b></div>
      <div class="tool-btn" onclick="navTo('reminders')"><span>🔔</span><b data-i18n="t_rem">நினைவூட்டல்</b></div>
      <div class="tool-btn" onclick="navTo('reports')"><span>📊</span><b data-i18n="t_pdf">PDF அறிக்கை</b></div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title">
      <span data-i18n="weekly_sal">💵 வார இறுதி சம்பளம்</span>
      <button class="btn btn-sm" onclick="navTo('labour')" data-i18n="nav_labour">ஆட்கள்</button>
    </div>
    <div id="dashSalarySummary"></div>
  </div>
</section>

<!-- 2. PROJECTS -->
<section id="page-projects" class="page">
  <div class="sec-title">
    <span data-i18n="p_sites">📋 சைட்டுகள்</span>
    <button class="btn btn-sm" onclick="openSiteModal(0)" data-i18n="add_site">+ புதிய சைட்</button>
  </div>
  <div id="sitesList"></div>
</section>

<!-- 3. LABOUR -->
<section id="page-labour" class="page">
  <div id="labourListView">
    <div class="sec-title">
      <span data-i18n="p_labour">👷 ஆட்கள் குழுக்கள்</span>
      <button class="btn btn-sm" onclick="openModal('modalTeam')" data-i18n="add_team">+ புதிய குழு</button>
    </div>
    <div class="cal-bar">
      <button class="btn btn-sm btn-dark" onclick="changeLabourWeek(-1)">◀</button>
      <div style="font-weight:700;font-size:12px;" id="labourWeekLabel"></div>
      <button class="btn btn-sm btn-dark" onclick="changeLabourWeek(1)">▶</button>
    </div>
    <div id="teamsList"></div>
  </div>
  <div id="labourDetailView" style="display:none;"></div>
</section>

<!-- 4. MATERIALS -->
<section id="page-materials" class="page">
  <div class="sec-title">
    <span data-i18n="p_mat">🧱 மெட்டீரியல் & வாகனங்கள்</span>
    <button class="btn btn-sm" id="addVendorBtn" onclick="openAddVendorModal()">+ புதிய கடை</button>
  </div>
  <div class="tabs">
    <button class="tab-pill active" id="matTabShops" onclick="switchMatTab('shops')" data-i18n="shops">🏪 கடைகள்</button>
    <button class="tab-pill" id="matTabVeh" onclick="switchMatTab('vehicles')" data-i18n="vehicles">🚜 வாகனங்கள்</button>
  </div>
  <div class="tabs">
    <button class="tab-pill active" onclick="setMatFilter('all', this)" data-i18n="all">அனைத்தும்</button>
    <button class="tab-pill" onclick="setMatFilter('date', this)" data-i18n="by_date">📅 தேதி தேடு</button>
  </div>
  <div id="matDateBox" style="display:none;margin-bottom:8px;">
    <input type="date" id="matFilterDate" onchange="renderMaterials()">
  </div>
  <div id="matContent"></div>
</section>

<!-- 5. ACCOUNTS -->
<section id="page-accounts" class="page">
  <div class="sec-title"><span data-i18n="p_acc">💰 அக்கவுண்ட்ஸ்</span></div>
  <div class="row" style="margin-bottom:10px;">
    <button class="btn btn-green" style="flex:1;" onclick="openAccModal('in', 0)" data-i18n="btn_in">+ வரவு (In)</button>
    <button class="btn btn-red" style="flex:1;" onclick="openAccModal('out', 0)" data-i18n="btn_out">− செலவு (Out)</button>
  </div>
  <div class="tabs">
    <button class="tab-pill active" onclick="setAccFilter('all', this)" data-i18n="all">அனைத்தும்</button>
    <button class="tab-pill" onclick="setAccFilter('today', this)" data-i18n="today">இன்று</button>
    <button class="tab-pill" onclick="setAccFilter('date', this)" data-i18n="by_date">📅 தேதி தேடு</button>
    <button class="tab-pill" onclick="setAccFilter('range', this)" data-i18n="date_range">📆 இடைவெளி</button>
  </div>
  <div id="accDateBox" style="display:none;margin-bottom:8px;" class="card">
    <input type="date" id="accSpecDate" onchange="renderAccounts()">
  </div>
  <div id="accRangeBox" style="display:none;margin-bottom:8px;" class="card">
    <div class="row">
      <input type="date" id="accFromDate" onchange="renderAccounts()">
      <input type="date" id="accToDate" onchange="renderAccounts()">
    </div>
  </div>
  <div id="accSummaryBanner" class="card" style="padding:10px;"></div>
  <div id="accList"></div>
</section>

<!-- 6. CALCULATORS -->
<section id="page-calculators" class="page">
  <div class="sec-title">
    <span data-i18n="p_calc">🧮 கால்குலேட்டர்கள் (19)</span>
    <div class="row" style="gap:4px;">
      <button class="btn btn-sm" id="unitFtBtn" onclick="setCalcUnit('ft')">ft</button>
      <button class="btn btn-sm btn-dark" id="unitMBtn" onclick="setCalcUnit('m')">m</button>
    </div>
  </div>
  <div id="calcGridWrap"><div class="tools-grid" id="calcGrid"></div></div>
  <div id="calcWorkWrap" style="display:none;">
    <button class="btn btn-sm btn-dark" style="margin-bottom:8px;" onclick="closeCalcWork()" data-i18n="back_all">← அனைத்தும்</button>
    <div class="card" id="calcWorkArea"></div>
    <div id="calcBatchArea"></div>
  </div>
</section>

<!-- 7. M-BOOK -->
<section id="page-mbook" class="page">
  <div class="sec-title">
    <span data-i18n="p_mbook">📏 அளவு புத்தகம்</span>
    <button class="btn btn-sm" onclick="openMbookModal(0)" data-i18n="add_btn">+ சேர்</button>
  </div>
  <div class="card" style="text-align:center;">
    <div class="cash-box">
      <div class="cash-pill"><div class="lbl">Sq.ft</div><div class="val c-gold" id="mbSqft">0</div></div>
      <div class="cash-pill"><div class="lbl">Cu.ft</div><div class="val c-green" id="mbCuft">0</div></div>
      <div class="cash-pill"><div class="lbl">m³</div><div class="val" style="color:var(--blue);" id="mbCum">0</div></div>
    </div>
  </div>
  <div id="mbookList"></div>
</section>

<!-- 8. DPR -->
<section id="page-dpr" class="page">
  <div class="sec-title"><span data-i18n="p_dpr">📝 தினசரி அறிக்கை (DPR)</span></div>
  <div class="card">
    <label data-i18n="lbl_site">சைட்</label><select id="dprSite"></select>
    <div class="row">
      <div style="flex:1;"><label data-i18n="lbl_date">தேதி</label><input type="date" id="dprDate"></div>
      <div style="flex:1;"><label data-i18n="lbl_weather">வானிலை</label><select id="dprWeather"><option>☀️ Sunny</option><option>⛅ Cloudy</option><option>🌧️ Rainy</option></select></div>
    </div>
    <label data-i18n="lbl_lcount">ஆட்கள் எண்ணிக்கை</label><input type="number" id="dprLabour" placeholder="0">
    <label data-i18n="lbl_work">முடிந்த வேலை</label><textarea id="dprWork" rows="3"></textarea>
    <label data-i18n="lbl_mat">மெட்டீரியல்</label><input type="text" id="dprMat">
    <div class="row" style="margin-top:10px;">
      <button class="btn" style="flex:1;" onclick="saveDpr()" data-i18n="save">💾 சேமி</button>
      <button class="btn btn-green" style="flex:1;" onclick="shareDpr()">📤 WhatsApp</button>
    </div>
  </div>
  <div id="dprHistory"></div>
</section>

<!-- 9. PHOTOS -->
<section id="page-photos" class="page">
  <div class="sec-title"><span data-i18n="p_photo">📸 சைட் போட்டோ</span></div>
  <div class="card">
    <label data-i18n="lbl_site">சைட்</label><select id="photoSite"></select>
    <label data-i18n="lbl_note">குறிப்பு</label><input type="text" id="photoNote">
    <label data-i18n="lbl_photo">போட்டோ</label><input type="file" id="photoInput" accept="image/*" capture="environment" onchange="processSitePhoto(event)">
  </div>
  <div id="photosGallery"></div>
</section>

<!-- 10. REMINDERS -->
<section id="page-reminders" class="page">
  <div class="sec-title">
    <span data-i18n="p_rem">🔔 நினைவூட்டல்கள்</span>
    <button class="btn btn-sm" onclick="openModal('modalRem')" data-i18n="add_btn">+ சேர்</button>
  </div>
  <div id="remList"></div>
</section>

<!-- 11. REPORTS -->
<section id="page-reports" class="page">
  <div class="sec-title"><span data-i18n="p_pdf">📊 PDF அறிக்கைகள்</span></div>
  <div class="card">
    <label>அறிக்கை வகை / Report Type</label>
    <select id="repType" onchange="onRepTypeChange()">
      <option value="overall">🌐 ஒட்டுமொத்த கணக்கு (Overall Accounts + Suspense + Due)</option>
      <option value="site">🏗️ தனி சைட் அறிக்கை (Site-Wise Report)</option>
      <option value="suspense">⏳ சஸ்பென்ஸ் பாஸ்புக் அறிக்கை (Suspense Report)</option>
      <option value="credit">🏪 கடை & வண்டி பாக்கி அறிக்கை (Credit Due Report)</option>
    </select>

    <div id="repSiteWrap" style="display:none;margin-top:6px;">
      <label data-i18n="lbl_site">சைட்</label>
      <select id="repSite"></select>
    </div>

    <div class="row" style="margin-top:6px;">
      <div style="flex:1;">
        <label>தொடக்கத் தேதி (From)</label>
        <input type="date" id="repFromDate">
      </div>
      <div style="flex:1;">
        <label>இறுதித் தேதி (To)</label>
        <input type="date" id="repToDate">
      </div>
    </div>

    <button class="btn btn-block" style="margin-top:12px;" onclick="generatePdfReport()" data-i18n="btn_pdf">📄 PDF அறிக்கை / Print</button>
  </div>
</section>

<!-- 12. SETTINGS -->
<section id="page-settings" class="page">
  <div class="sec-title"><span data-i18n="p_set">⚙️ அமைப்புகள் & பாதுகாப்பு</span></div>
  <div class="card">
    <label data-i18n="lbl_comp">கம்பெனி பெயர் (PDF-க்கு மட்டும்)</label><input id="setCompName">
    <label data-i18n="lbl_sup">சூப்பர்வைசர் பெயர் (PDF-க்கு மட்டும்)</label><input id="setSupName">
    <button class="btn btn-block" style="margin-top:10px;" onclick="saveSettings()" data-i18n="save">💾 சேமி</button>
  </div>

  <div class="card">
    <div class="sec-title"><span>☁️ Cloud Account &amp; Live Sync</span></div>
    <div id="authLoggedOut">
      <label>Email</label>
      <input type="email" id="authEmail" placeholder="name@gmail.com">
      <label>Password (குறைந்தது 6 எழுத்துகள்)</label>
      <input type="password" id="authPass" placeholder="••••••">
      <div class="row" style="margin-top:8px;">
        <button class="btn btn-green" style="flex:1;" onclick="sbAuthAction('login')">🔑 Login</button>
        <button class="btn btn-dark" style="flex:1;" onclick="sbAuthAction('signup')">📝 புதிய கணக்கு</button>
      </div>
    </div>
    <div id="authLoggedIn" style="display:none;">
      <div style="font-size:12px;margin-bottom:8px;">உள்நுழைந்த கணக்கு: <b id="authUserEmail" class="c-gold"></b></div>
      <div class="row">
        <button class="btn btn-green" style="flex:1;" onclick="pushSiteBookCloudNow(true)">⬆️ Sync செய்</button>
        <button class="btn btn-red" style="flex:1;" onclick="sbLogout()">🚪 Logout</button>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span data-i18n="sec_title">🛡️ பாதுகாப்பு & பர்மிஷன்கள்</span></div>
    <div class="list-item row-between">
      <span>🔒 Privacy Screen Shield</span>
      <button class="btn btn-sm" id="shieldBtn" onclick="toggleShield()">ON/OFF</button>
    </div>
    <div class="list-item row-between"><span data-i18n="perm_cam">📷 கேமரா</span><button class="btn btn-sm btn-dark" id="perm-camera" onclick="reqPerm('camera')">Allow</button></div>
    <div class="list-item row-between"><span data-i18n="perm_sto">🖼️ கேலரி / Storage</span><button class="btn btn-sm btn-dark" id="perm-storage" onclick="reqPerm('storage')">Allow</button></div>
    <button class="btn btn-dark btn-block" style="margin-top:6px;" onclick="if(window.AndroidBridge) AndroidBridge.openAppSettings()" data-i18n="app_set">⚙️ போன் App Settings</button>
  </div>

  <div class="card">
    <div class="sec-title"><span data-i18n="backup_title">💾 டேட்டா பேக்கப் (JSON Backup)</span></div>
    <div class="row">
      <button class="btn btn-green" style="flex:1;" onclick="exportBackup()">📤 Export</button>
      <button class="btn btn-dark" style="flex:1;" onclick="startFileRestore()">📥 Restore</button>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span>ℹ️ உதவி & விபரம் (Help & About)</span></div>
    <div class="list-item row-between" onclick="contactEmail()" style="cursor:pointer;">
      <span>📧 Email Support & Bug Report</span>
      <span class="badge">Send ▸</span>
    </div>
    <div class="list-item row-between" onclick="rateApp()" style="cursor:pointer;">
      <span>⭐ Rate Us on Play Store</span>
      <span class="badge">Rate ▸</span>
    </div>
    <div class="list-item row-between" onclick="openModal('modalPrivacy')" style="cursor:pointer;">
      <span>📄 Privacy Policy & About</span>
      <span class="badge">v1.0 ▸</span>
    </div>
  </div>
</section>

<!-- BOTTOM NAV -->
<nav class="bottom-nav">
  <button class="nav-btn active" id="bn-dashboard" onclick="navTo('dashboard')"><span class="ico">🏠</span><span data-i18n="nav_home">முகப்பு</span></button>
  <button class="nav-btn" id="bn-projects" onclick="navTo('projects')"><span class="ico">📋</span><span data-i18n="nav_site">சைட்</span></button>
  <button class="nav-btn" id="bn-labour" onclick="navTo('labour')"><span class="ico">👷</span><span data-i18n="nav_labour">ஆட்கள்</span></button>
  <button class="nav-btn" id="bn-materials" onclick="navTo('materials')"><span class="ico">🧱</span><span data-i18n="nav_mat">பொருள்</span></button>
  <button class="nav-btn" id="bn-accounts" onclick="navTo('accounts')"><span class="ico">💰</span><span data-i18n="nav_acc">கணக்கு</span></button>
</nav>

<!-- MODALS -->
<div class="modal" id="modalSite"><div class="modal-box">
  <div class="sec-title"><span id="siteModalTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="editSiteId" value="0">
  <label data-i18n="lbl_sname">சைட் பெயர்</label><input id="newSiteName">
  <label data-i18n="lbl_loc">இடம்</label><input id="newSiteLoc">
  <label data-i18n="lbl_bud">பட்ஜெட் (₹)</label><input type="number" step="any" id="newSiteBudget">
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveSite()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalSiteDetail"><div class="modal-box">
  <div class="sec-title"><span id="siteDetailTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <div id="siteDetailBody"></div>
</div></div>

<div class="modal" id="modalTeam"><div class="modal-box">
  <div class="sec-title"><span data-i18n="add_team">+ புதிய குழு</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <label data-i18n="lbl_trade">வேலை பிரிவு</label><select id="newTeamTrade"></select>
  <label data-i18n="lbl_tname">மேஸ்திரி / குழு பெயர்</label><input id="newTeamName">
  <button class="btn btn-block" style="margin-top:10px;" onclick="addTeam()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalDayAtt"><div class="modal-box">
  <div class="sec-title"><span id="dayAttTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="attTeamId"><input type="hidden" id="attDayKey">
  <div id="dayAttInputs"></div>
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveDayAtt()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalTeamRates"><div class="modal-box">
  <div class="sec-title"><span data-i18n="edit_rates">✏️ சம்பள ரேட்</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="rateTeamId"><div id="rateTeamInputs"></div>
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveTeamRates()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalVendor"><div class="modal-box">
  <div class="sec-title"><span id="vendorModalTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <label data-i18n="lbl_name">பெயர்</label><input id="newVendorName">
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveVendor()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalMatBuy"><div class="modal-box">
  <div class="sec-title"><span id="matBuyTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="editPurchaseId" value="0">
  <input type="hidden" id="matBuyVendorId"><input type="hidden" id="matBuyType">
  <label data-i18n="lbl_site">சைட்</label><select id="matBuySite"></select>
  <label data-i18n="lbl_date">தேதி</label><input type="date" id="matBuyDate">
  <div id="matShopFields">
    <label data-i18n="lbl_item">பொருள் (23)</label><select id="matItemSelect" onchange="onMatItemChange()"></select>
    <div id="matCustomWrap" style="display:none;"><label data-i18n="lbl_cname">பொருள் பெயர்</label><input id="matCustomName"></div>
    <div class="row">
      <div style="flex:1;"><label data-i18n="lbl_qual">குவாலிட்டி</label><select id="matQuality"></select></div>
      <div style="flex:1;"><label data-i18n="lbl_unit">அலகு</label><select id="matUnit"></select></div>
    </div>
  </div>
  <div id="matVehFields" style="display:none;">
    <label data-i18n="lbl_veh">வாகனம்</label><select id="vehSelect" onchange="onVehChange()"></select>
    <label data-i18n="lbl_mode">முறை</label><select id="vehMode"></select>
  </div>
  <div class="row">
    <div style="flex:1;"><label data-i18n="lbl_qty">அளவு</label><input type="number" step="any" id="matQty" value="1" oninput="calcMatTotal()"></div>
    <div style="flex:1;"><label data-i18n="lbl_rate">ரேட் (₹)</label><input type="number" step="any" id="matRate" value="0" oninput="calcMatTotal()"></div>
  </div>
  <label data-i18n="lbl_tot">மொத்தம் (₹)</label><input type="number" step="any" id="matTotal" value="0">
  <label data-i18n="lbl_pay">பணம் செலுத்தல்</label><select id="matPayMode"><option value="cash">Cash / கைக்காசு</option><option value="credit">Credit / கடன்</option></select>
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveMatPurchase()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalAcc"><div class="modal-box">
  <div class="sec-title"><span id="accModalTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="editAccId" value="0"><input type="hidden" id="accType">
  <label data-i18n="lbl_date">தேதி</label><input type="date" id="accDate">
  <label data-i18n="lbl_cat">வகை</label><select id="accSource" onchange="onAccSourceChange()"></select>
  <div id="accSiteWrap"><label data-i18n="lbl_site">சைட்</label><select id="accSite"></select></div>
  <label data-i18n="lbl_note">விபரம்</label><input id="accNote">
  <label data-i18n="lbl_amt">தொகை (₹)</label><input type="number" step="any" id="accAmt">
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveAccount()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalMbook"><div class="modal-box">
  <div class="sec-title"><span id="mbModalTitle"></span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <input type="hidden" id="editMbId" value="0">
  <label data-i18n="lbl_note">விபரம்</label><input id="mbDesc">
  <label data-i18n="lbl_unit">அலகு</label><select id="mbUnit"><option value="ft">Feet (ft)</option><option value="m">Meter (m)</option></select>
  <div class="row">
    <div style="flex:1;"><label>L</label><input type="number" step="any" id="mbL" value="10"></div>
    <div style="flex:1;"><label>W</label><input type="number" step="any" id="mbW" value="10"></div>
    <div style="flex:1;"><label>H</label><input type="number" step="any" id="mbH" value="0.5"></div>
  </div>
  <button class="btn btn-block" style="margin-top:10px;" onclick="saveMbook()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalRem"><div class="modal-box">
  <div class="sec-title"><span data-i18n="add_rem">+ நினைவூட்டல்</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <label data-i18n="lbl_note">விபரம்</label><input id="remText">
  <label data-i18n="lbl_date">தேதி</label><input type="date" id="remDate">
  <button class="btn btn-block" style="margin-top:10px;" onclick="addRem()" data-i18n="save">💾 சேமி</button>
</div></div>

<div class="modal" id="modalCashBreak"><div class="modal-box">
  <div class="sec-title"><span data-i18n="sup_cash">💼 பண இருப்பு விபரம்</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <div id="cashBreakBody"></div>
</div></div>

<div class="modal" id="modalExport"><div class="modal-box">
  <div class="sec-title"><span>📤 Export JSON Backup</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <p style="font-size:11px;color:var(--muted);margin-bottom:6px;" data-i18n="export_note">பாதுகாப்பிற்காக போட்டோக்கள் தவிர்த்து அனைத்து கணக்குகளும் கீழே உள்ளன:</p>
  <textarea id="exportText" rows="6" readonly></textarea>
  <button class="btn btn-green btn-block" style="margin-top:8px;" onclick="copyExportText()">📋 Copy / Share Backup</button>
</div></div>

<div class="modal" id="modalRestore"><div class="modal-box">
  <div class="sec-title"><span>📥 Restore JSON Backup</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <textarea id="restoreText" rows="5"></textarea>
  <button class="btn btn-green btn-block" style="margin-top:10px;" onclick="importBackup()">Restore</button>
</div></div>

<div class="modal" id="modalPrivacy"><div class="modal-box">
  <div class="sec-title"><span>📄 Privacy Policy & About</span><button class="icon-btn" onclick="closeModals()">✕</button></div>
  <div style="font-size:12px;line-height:1.6;color:var(--text);">
    <p><b>SiteBook v1.0</b> — Construction Site Assistant with Live Cloud Sync.</p>
    <p style="margin-top:8px;color:var(--gold);"><b>Support:</b> shreeinfotechgo@gmail.com</p>
  </div>
</div></div>
<div id="printArea"></div>

<!-- Fail-Safe Splash Auto-Hide -->
<script>
setTimeout(function() {
  var sp = document.getElementById('splash');
  if (sp) sp.classList.add('hide');
}, 1000);
</script>

<script src="js/db.js"></script>
<script src="js/main.js"></script>
<script src="js/suspense.js"></script>
<script src="js/accounts.js"></script>
<script src="js/labour.js"></script>
<script src="js/materials.js"></script>
<script src="js/calculators.js"></script>
<script src="js/themes.js"></script>
<script src="js/tools.js"></script>
<script src="js/tour.js"></script>
<script src="js/keyboard-fix.js"></script>
</body>
</html>
