/* SiteBook - Final Bug-Free Suspense Passbook Module */
(function () {
  const expandedPersons = {};
  let activeTxn = null;
  let susFilter = 'pending';
  let susSearch = '';
  let pendingDelKey = null;
  let pendingDelTimer = null;
  let lastUid = 0;

  function uid() {
    const now = Date.now();
    lastUid = now > lastUid ? now : lastUid + 1;
    return lastUid;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function todayStr() {
    if (typeof getLocalToday === 'function') return getLocalToday();
    return typeof TODAY !== 'undefined' && TODAY ? TODAY : new Date().toISOString().split('T')[0];
  }

  function safeEsc(str) {
    if (typeof esc === 'function') return esc(str);
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function ensureSus() {
    if (typeof db === 'undefined') return false;
    if (!Array.isArray(db.suspense)) db.suspense = [];
    if (!Array.isArray(db.accounts)) db.accounts = [];
    if (!Array.isArray(db.sites)) db.sites = [];
    return true;
  }

  function calcBal(p) {
    const total = (p.txns || []).reduce((s, x) => s + (x.type === 'give' ? Number(x.amt) : -Number(x.amt)), 0);
    return round2(total);
  }

  function showErr(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg || '';
    el.style.display = msg ? 'block' : 'none';
  }

  window.getTotalPendingSuspense = function () {
    if (!ensureSus()) return 0;
    const total = db.suspense.reduce((sum, p) => sum + calcBal(p), 0);
    return round2(total);
  };

  function initUI() {
    if (!document.body) return;

    if (!document.getElementById('sb-sus-style')) {
      const style = document.createElement('style');
      style.id = 'sb-sus-style';
      style.textContent = `
        #sb-sus-overlay, #sb-sus-sub-overlay {
          display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82);
          z-index: 9999; align-items: flex-end; justify-content: center;
        }
        #sb-sus-sub-overlay { z-index: 10005; align-items: center; padding: 16px; }
        #sb-sus-overlay.open, #sb-sus-sub-overlay.open { display: flex; }
        .sb-sus-sheet {
          background: #12151c; color: #f3f4f6; width: 100%; max-width: 520px;
          max-height: 92vh; overflow-y: auto; border-top: 2px solid #f59e0b;
          border-radius: 18px 18px 0 0; padding: 16px; box-sizing: border-box;
        }
        .sb-sus-popup {
          background: #181c26; color: #f3f4f6; width: 100%; max-width: 400px;
          border: 1px solid #f59e0b; border-radius: 16px; padding: 16px; box-sizing: border-box;
        }
        .sb-sus-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
        .sb-sus-inp {
          width: 100%; box-sizing: border-box; background: #0f1218; color: #fff;
          border: 1px solid #374151; border-radius: 8px; padding: 10px; margin-bottom: 8px; font-size: 14px;
        }
        .sb-sus-err { color: #f87171; font-size: 12px; margin: -2px 0 8px; display: none; }
        .sb-sus-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
        .sb-sus-tab {
          flex: 1; padding: 7px; border-radius: 8px; border: 1px solid #2b3242;
          background: #1b202b; color: #9ca3af; font-weight: 700; font-size: 12px; cursor: pointer;
        }
        .sb-sus-tab.active { background: #f59e0b; color: #111; border-color: #f59e0b; }
        .sb-sus-card {
          background: #1b202b; border: 1px solid #2b3242; border-radius: 12px;
          padding: 12px; margin-bottom: 10px;
        }
        .sb-sus-btns { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
        .sb-sbtn {
          flex: 1; padding: 8px 6px; border: none; border-radius: 8px;
          font-weight: 700; font-size: 11px; cursor: pointer; min-width: 80px;
        }
        .sb-txn-row {
          display: flex; justify-content: space-between; align-items: center; font-size: 11px;
          padding: 6px 0; border-top: 1px solid #2b3242; color: #d1d5db; gap: 6px;
        }
        .sb-del-chip {
          color: #f87171; margin-left: 8px; cursor: pointer; padding: 2px 6px;
          border-radius: 4px; font-weight: 700;
        }
        .sb-del-chip.confirm { background: #dc2626; color: #fff; }
        .sb-quick-chip {
          display: inline-block; background: #1f2937; color: #fbbf24; border: 1px solid #f59e0b;
          border-radius: 20px; padding: 4px 10px; font-size: 11px; font-weight: 700;
          margin-bottom: 8px; cursor: pointer;
        }
        .sb-more-btn {
          width: 100%; background: transparent; border: 1px dashed #374151; color: #9ca3af;
          border-radius: 6px; padding: 5px; margin-top: 6px; font-size: 11px; cursor: pointer;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById('sb-sus-overlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'sb-sus-overlay';
      overlay.innerHTML = `
        <div class="sb-sus-sheet">
          <div class="sb-sus-hdr">
            <div style="font-size:16px;font-weight:700;color:#f59e0b;">⏳ சஸ்பென்ஸ் கணக்கு (Passbook)</div>
            <button onclick="closeSuspenseModal()" style="background:#1f2937;color:#fff;border:none;border-radius:8px;width:32px;height:32px;font-size:16px;">✕</button>
          </div>

          <div style="background:#181c26;border:1px solid #2b3242;border-radius:12px;padding:10px;margin-bottom:12px;">
            <input id="susNewPerson" class="sb-sus-inp" placeholder="நபர் பெயர் (உதா: கார்த்தி)">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input id="susNewAmt" type="number" step="any" class="sb-sus-inp" placeholder="தொகை ₹">
              <input id="susNewDate" type="date" class="sb-sus-inp">
            </div>
            <input id="susNewNote" class="sb-sus-inp" placeholder="காரணம் (உதா: டீசல் / சைட் செலவு)">
            <div id="susMainErr" class="sb-sus-err"></div>
            <button onclick="addNewSuspensePerson()" style="width:100%;background:#f59e0b;color:#111;border:none;border-radius:8px;padding:10px;font-weight:700;">+ புதிய சஸ்பென்ஸ் சேர்</button>
          </div>

          <input id="susSearchInp" class="sb-sus-inp" placeholder="🔍 நபர் பெயரைத் தேடு..." oninput="onSusSearch(this.value)">
          <div class="sb-sus-tabs">
            <button id="susTabPending" class="sb-sus-tab active" onclick="setSusFilter('pending')">நிலுவை மட்டும்</button>
            <button id="susTabAll" class="sb-sus-tab" onclick="setSusFilter('all')">அனைத்தும்</button>
          </div>

          <div id="sbSusPersonList"></div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    if (!document.getElementById('sb-sus-sub-overlay')) {
      const subOverlay = document.createElement('div');
      subOverlay.id = 'sb-sus-sub-overlay';
      subOverlay.innerHTML = `
        <div class="sb-sus-popup">
          <div class="sb-sus-hdr">
            <div id="sbSubTitle" style="font-size:15px;font-weight:700;color:#f59e0b;"></div>
            <button onclick="closeSusSubModal()" style="background:#1f2937;color:#fff;border:none;border-radius:8px;width:30px;height:30px;">✕</button>
          </div>
          <div id="sbQuickFillWrap"></div>
          <input id="sbSubAmt" type="number" step="any" class="sb-sus-inp" placeholder="தொகை ₹">
          <input id="sbSubDate" type="date" class="sb-sus-inp">
          <div id="sbSubSiteWrap" style="display:none;">
            <select id="sbSubSite" class="sb-sus-inp"></select>
          </div>
          <input id="sbSubNote" type="text" class="sb-sus-inp" placeholder="விபரம் (Note)">
          <div id="sbSubErr" class="sb-sus-err"></div>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <button onclick="closeSusSubModal()" style="flex:1;background:#374151;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:700;">ரத்து</button>
            <button onclick="saveSusSubTxn()" style="flex:1;background:#f59e0b;color:#111;border:none;border-radius:8px;padding:10px;font-weight:700;">சேமி (Save)</button>
          </div>
        </div>
      `;
      document.body.appendChild(subOverlay);
    }
  }

  function syncApp() {
    if (typeof saveDb === 'function') saveDb();
    if (typeof renderAll === 'function') renderAll();
    else if (typeof renderAccounts === 'function') renderAccounts();
  }

  window.openSuspenseModal = function () {
    initUI();
    if (!ensureSus()) return;
    pendingDelKey = null;
    document.getElementById('susNewDate').value = todayStr();
    showErr('susMainErr', '');
    document.getElementById('sb-sus-overlay').classList.add('open');
    renderSuspenseList();
  };

  window.closeSuspenseModal = function () {
    pendingDelKey = null;
    const el = document.getElementById('sb-sus-overlay');
    if (el) el.classList.remove('open');
  };

  window.setSusFilter = function (f) {
    susFilter = f;
    document.getElementById('susTabPending').classList.toggle('active', f === 'pending');
    document.getElementById('susTabAll').classList.toggle('active', f === 'all');
    renderSuspenseList();
  };

  window.onSusSearch = function (val) {
    susSearch = (val || '').trim().toLowerCase();
    renderSuspenseList();
  };

  window.addNewSuspensePerson = function () {
    if (!ensureSus()) return;
    const name = document.getElementById('susNewPerson').value.trim();
    const amt = round2(document.getElementById('susNewAmt').value);
    const date = document.getElementById('susNewDate').value || todayStr();
    const note = document.getElementById('susNewNote').value.trim() || 'சஸ்பென்ஸ் கொடுத்தது';

    if (!name) return showErr('susMainErr', 'நபர் பெயரை உள்ளிடவும்.');
    if (!amt || amt <= 0) return showErr('susMainErr', 'சரியான தொகையை உள்ளிடவும்.');
    showErr('susMainErr', '');

    let person = db.suspense.find(p => p.person.toLowerCase() === name.toLowerCase());
    if (!person) {
      person = { id: uid(), person: name, txns: [] };
      db.suspense.unshift(person);
    }
    person.txns.unshift({ id: uid(), date, type: 'give', amt, note });

    document.getElementById('susNewPerson').value = '';
    document.getElementById('susNewAmt').value = '';
    document.getElementById('susNewNote').value = '';
    syncApp();
    renderSuspenseList();
  };

  window.openSusSubModal = function (personId, type) {
    initUI();
    if (!ensureSus()) return;
    const p = db.suspense.find(x => x.id === personId);
    if (!p) return;
    activeTxn = { personId, type };
    showErr('sbSubErr', '');

    const titles = {
      give: `➕ ${p.person} — மேலும் கொடு`,
      bill: `🧾 ${p.person} — பில் செலவு கழி`,
      return: `💵 ${p.person} — ரொக்கம் திரும்ப வரவு`
    };
    document.getElementById('sbSubTitle').textContent = titles[type];
    document.getElementById('sbSubAmt').value = '';
    document.getElementById('sbSubDate').value = todayStr();
    document.getElementById('sbSubNote').value = '';

    const bal = calcBal(p);
    const qWrap = document.getElementById('sbQuickFillWrap');
    if ((type === 'bill' || type === 'return') && bal > 0) {
      qWrap.innerHTML = `<span class="sb-quick-chip" onclick="document.getElementById('sbSubAmt').value=${bal}">⚡ முழு நிலுவை: ₹${bal.toLocaleString('en-IN')}</span>`;
    } else {
      qWrap.innerHTML = '';
    }

    const siteWrap = document.getElementById('sbSubSiteWrap');
    if (type === 'bill') {
      const actSites = db.sites.filter(s => !s.completed);
      const compSites = db.sites.filter(s => !!s.completed);
      const siteOpts = [...actSites, ...compSites]
        .map(s => `<option value="${s.id}">${safeEsc(s.name)}${s.completed ? ' (✓)' : ''}</option>`).join('');
      document.getElementById('sbSubSite').innerHTML = `<option value="0">கம்பெனி செலவு / பொது</option>` + siteOpts;
      siteWrap.style.display = 'block';
    } else {
      siteWrap.style.display = 'none';
    }

    document.getElementById('sb-sus-sub-overlay').classList.add('open');
  };

  window.closeSusSubModal = function () {
    const el = document.getElementById('sb-sus-sub-overlay');
    if (el) el.classList.remove('open');
    activeTxn = null;
  };

  window.saveSusSubTxn = function () {
    if (!activeTxn || !ensureSus()) return;
    const p = db.suspense.find(x => x.id === activeTxn.personId);
    if (!p) return;

    const amt = round2(document.getElementById('sbSubAmt').value);
    const date = document.getElementById('sbSubDate').value || todayStr();
    if (!amt || amt <= 0) return showErr('sbSubErr', 'சரியான தொகையை உள்ளிடவும்.');
    showErr('sbSubErr', '');

    const defaultNote = activeTxn.type === 'give' ? 'மேலும் சஸ்பென்ஸ்' :
                        activeTxn.type === 'bill' ? 'பில் செலவு' : 'ரொக்கம் திரும்ப வரவு';
    const note = document.getElementById('sbSubNote').value.trim() || defaultNote;

    let linkedAccId = 0;
    if (activeTxn.type === 'bill') {
      linkedAccId = uid();
      const siteId = Number(document.getElementById('sbSubSite').value) || 0;
      db.accounts.unshift({
        id: linkedAccId,
        type: 'out',
        source: siteId ? 'site' : 'company',
        siteId,
        otherLabel: '',
        date,
        note: `சஸ்பென்ஸ் பில் - ${p.person} (${note})`,
        amt,
        fromSuspense: true
      });
    }

    p.txns.unshift({
      id: uid(),
      date,
      type: activeTxn.type,
      amt,
      note,
      accId: linkedAccId
    });

    closeSusSubModal();
    syncApp();
    renderSuspenseList();
  };

  window.delSusTxn = function (personId, txnId) {
    const key = `${personId}_${txnId}`;
    if (pendingDelKey !== key) {
      pendingDelKey = key;
      clearTimeout(pendingDelTimer);
      pendingDelTimer = setTimeout(() => {
        pendingDelKey = null;
        renderSuspenseList();
      }, 3500);
      renderSuspenseList();
      return;
    }

    pendingDelKey = null;
    clearTimeout(pendingDelTimer);
    if (!ensureSus()) return;

    const p = db.suspense.find(x => x.id === personId);
    if (!p) return;
    const txn = (p.txns || []).find(t => t.id === txnId);
    if (!txn) return;

    if (txn.accId) {
      db.accounts = db.accounts.filter(a => a.id !== txn.accId);
    }

    p.txns = p.txns.filter(t => t.id !== txnId);
    if (p.txns.length === 0) {
      db.suspense = db.suspense.filter(x => x.id !== personId);
    }
    syncApp();
    renderSuspenseList();
  };

  window.toggleSusHistory = function (personId) {
    expandedPersons[personId] = !expandedPersons[personId];
    renderSuspenseList();
  };

  function renderSuspenseList() {
    if (!ensureSus()) return;
    const box = document.getElementById('sbSusPersonList');
    if (!box) return;

    const filtered = db.suspense.filter(p => {
      if (susSearch && !p.person.toLowerCase().includes(susSearch)) return false;
      if (susFilter === 'pending') return calcBal(p) !== 0;
      return true;
    });

    if (filtered.length === 0) {
      box.innerHTML = `<div style="text-align:center;color:#9ca3af;padding:20px;font-size:13px;">சஸ்பென்ஸ் பதிவுகள் இல்லை</div>`;
      return;
    }

    box.innerHTML = filtered.map(p => {
      const bal = calcBal(p);
      const balColor = bal > 0 ? '#fbbf24' : (bal < 0 ? '#34d399' : '#9ca3af');
      const balLabel = bal > 0 ? `நிலுவை: ₹${bal.toLocaleString('en-IN')}` :
                       bal < 0 ? `தரவேண்டியது: ₹${Math.abs(bal).toLocaleString('en-IN')}` : 'கணக்கு முடிந்தது (₹0)';

      const isExp = !!expandedPersons[p.id];
      const txns = p.txns || [];
      const visibleTxns = isExp ? txns : txns.slice(0, 5);

      const historyHtml = visibleTxns.map(x => {
        const tag = x.type === 'give' ? '+கொடுத்தது' : (x.type === 'bill' ? '−பில்' : '−ரொக்கம்');
        const col = x.type === 'give' ? '#fbbf24' : (x.type === 'bill' ? '#f87171' : '#34d399');
        const isConfirm = pendingDelKey === `${p.id}_${x.id}`;
        return `<div class="sb-txn-row">
          <span>${x.date} • ${safeEsc(x.note)}</span>
          <span style="color:${col};font-weight:700;white-space:nowrap;">${tag} ₹${round2(x.amt).toLocaleString('en-IN')}
            <span class="sb-del-chip ${isConfirm ? 'confirm' : ''}" onclick="delSusTxn(${p.id},${x.id})">${isConfirm ? 'நீக்கவா?' : '✕'}</span>
          </span>
        </div>`;
      }).join('');

      const moreBtn = txns.length > 5
        ? `<button class="sb-more-btn" onclick="toggleSusHistory(${p.id})">${isExp ? 'சுருக்கு ▲' : `அனைத்தையும் பார் (${txns.length}) ▼`}</button>`
        : '';

      return `<div class="sb-sus-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;">👤 ${safeEsc(p.person)}</strong>
          <strong style="color:${balColor};font-size:14px;">${balLabel}</strong>
        </div>
        <div class="sb-sus-btns">
          <button class="sb-sbtn" style="background:#f59e0b;color:#111;" onclick="openSusSubModal(${p.id},'give')">+ மேலும் கொடு</button>
          <button class="sb-sbtn" style="background:#ef4444;color:#fff;" onclick="openSusSubModal(${p.id},'bill')">− பில் கழி</button>
          <button class="sb-sbtn" style="background:#10b981;color:#052e16;" onclick="openSusSubModal(${p.id},'return')">− ரொக்கம் வரவு</button>
        </div>
        <div style="margin-top:8px;">${historyHtml}${moreBtn}</div>
      </div>`;
    }).join('');
  }

  function boot() {
    initUI();
    if (typeof db !== 'undefined' && typeof renderAccounts === 'function' && document.getElementById('accSummaryBanner')) {
      renderAccounts();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
