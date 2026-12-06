let calcUnit = 'ft', activeCalc = 'moolamattam', calcBatch = [], lastCalcItem = null;

const CALCS = [
  {id:'moolamattam', ico:'📐', ta:'மூலமட்டம்', en:'Diagonal 90°'},
  {id:'steel', ico:'🔩', ta:'கம்பி அளவு', en:'Steel Bar'},
  {id:'concrete', ico:'🏗️', ta:'கான்கிரீட்', en:'Concrete'},
  {id:'brick', ico:'🧱', ta:'செங்கல் சுவர்', en:'Brick Wall'},
  {id:'plaster', ico:'🖌️', ta:'பூச்சு வேலை', en:'Plastering'},
  {id:'tiles', ico:'⬜', ta:'டைல்ஸ்', en:'Tiles'},
  {id:'slab', ico:'📏', ta:'ஸ்லாப்', en:'Slab'},
  {id:'beam', ico:'➖', ta:'பீம்', en:'Beam'},
  {id:'column', ico:'🏛️', ta:'காலம்', en:'Column'},
  {id:'footing', ico:'⬛', ta:'ஃபுட்டிங்', en:'Footing'},
  {id:'ring', ico:'⭕', ta:'ரிங் கம்பி', en:'Stirrup'},
  {id:'block', ico:'🧊', ta:'ஹாலோ பிளாக்', en:'Hollow Block'},
  {id:'paint', ico:'🎨', ta:'பெயிண்ட்', en:'Paint/Putty'},
  {id:'tank', ico:'💧', ta:'வாட்டர் டேங்க்', en:'Water Tank'},
  {id:'excav', ico:'⛏️', ta:'மண் தோண்டுதல்', en:'Excavation'},
  {id:'stair', ico:'🪜', ta:'படிக்கட்டு', en:'Staircase'},
  {id:'shutter', ico:'🪵', ta:'சென்டரிங்', en:'Shuttering'},
  {id:'weather', ico:'☀️', ta:'வெதரிங் ஓடு', en:'Weathering'},
  {id:'unitconv', ico:'🔄', ta:'யூனிட் மாற்றி', en:'Unit Convert'}
];

function setCalcUnit(u) {
  calcUnit = u;
  document.getElementById('unitFtBtn').className = u==='ft' ? 'btn btn-sm' : 'btn btn-sm btn-dark';
  document.getElementById('unitMBtn').className = u==='m' ? 'btn btn-sm' : 'btn btn-sm btn-dark';
  if (document.getElementById('calcWorkWrap').style.display === 'block') openCalcWork(activeCalc);
}

function renderCalcGrid() {
  const l = db.settings.lang || 'ta';
  document.getElementById('calcGrid').innerHTML = CALCS.map(c =>
    `<div class="tool-btn" onclick="openCalcWork('${c.id}')"><span>${c.ico}</span>${l==='ta'?c.ta:c.en}<small>${l==='ta'?c.en:c.ta}</small></div>`
  ).join('');
}

function closeCalcWork() {
  document.getElementById('calcWorkWrap').style.display = 'none';
  document.getElementById('calcGridWrap').style.display = 'block';
}

function openCalcWork(id) {
  activeCalc = id; calcBatch = []; lastCalcItem = null;
  document.getElementById('calcGridWrap').style.display = 'none';
  document.getElementById('calcWorkWrap').style.display = 'block';
  const l = db.settings.lang || 'ta', c = CALCS.find(x => x.id === id), u = calcUnit;
  let fields = `<label>${l==='ta'?'பகுதி பெயர் (உதா: ஹால் / அறை 1)':'Area / Label'}</label><input type="text" id="cLabel">`;

  if (id === 'moolamattam') {
    fields = `<div style="text-align:center;margin-bottom:8px;">
      <svg width="240" height="125" viewBox="0 0 240 125">
        <rect x="35" y="18" width="170" height="82" fill="rgba(245,180,0,0.08)" stroke="#F5B400" stroke-width="2"/>
        <line x1="35" y1="100" x2="205" y2="18" stroke="#22C55E" stroke-width="2.5" stroke-dasharray="5,4"/>
        <rect x="35" y="88" width="12" height="12" fill="none" stroke="#F5B400" stroke-width="1.5"/>
        <text x="112" y="116" fill="#F5B400" font-size="12" font-weight="bold">L (நீளம்)</text>
        <text x="6" y="64" fill="#3B82F6" font-size="12" font-weight="bold">W</text>
        <text x="95" y="54" fill="#22C55E" font-size="12" font-weight="bold">D (மூலமட்டம்)</text>
      </svg>
      <div style="font-size:11px;color:var(--muted);">3-4-5 விதி: L=3, W=4 → D=5 (சரியான 90° மூலை)</div>
    </div>
    <div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="10"></div><div style="flex:1;"><label>W (${u})</label><input type="number" id="cW" value="10"></div></div>`;
  } else if (id === 'steel') {
    fields += `<div class="row">
      <div style="flex:1;"><label>Dia (mm)</label><select id="cDia"><option>6</option><option selected>8</option><option>10</option><option>12</option><option>16</option><option>20</option><option>24</option><option>25</option><option>32</option></select></div>
      <div style="flex:1;"><label>1 Bar Len (${u})</label><input type="number" id="cL" value="${u==='m'?6:20}"></div>
      <div style="flex:1;"><label>Nos</label><input type="number" id="cN" value="32"></div>
    </div>`;
  } else if (['concrete','slab','beam','column','footing'].includes(id)) {
    fields += `<div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="${u==='m'?3:10}"></div><div style="flex:1;"><label>W (${u})</label><input type="number" id="cW" value="${u==='m'?3:10}"></div><div style="flex:1;"><label>H (${u})</label><input type="number" id="cH" value="${u==='m'?0.15:0.5}"></div></div>
    <div class="row"><div style="flex:1;"><label>Nos</label><input type="number" id="cN" value="1"></div><div style="flex:1;"><label>Grade</label><select id="cGrade"><option value="1,2,4">M15</option><option value="1,1.5,3" selected>M20</option><option value="1,1,2">M25</option></select></div></div>`;
  } else if (id === 'brick' || id === 'block') {
    fields += `<div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="${u==='m'?6:20}"></div><div style="flex:1;"><label>H (${u})</label><input type="number" id="cH" value="${u==='m'?3:10}"></div></div>
    <label>Thickness</label><select id="cThick"><option value="0.23">9" (230mm)</option><option value="0.115">4.5" (115mm)</option></select>`;
  } else if (id === 'plaster') {
    fields += `<div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="${u==='m'?6:20}"></div><div style="flex:1;"><label>H (${u})</label><input type="number" id="cH" value="${u==='m'?3:10}"></div></div>
    <label>Thickness</label><select id="cThick"><option value="0.012">12mm</option><option value="0.015">15mm</option></select>`;
  } else if (id === 'ring') {
    fields += `<div class="row"><div style="flex:1;"><label>B (mm)</label><input type="number" id="cL" value="230"></div><div style="flex:1;"><label>D (mm)</label><input type="number" id="cW" value="300"></div></div>
    <div class="row"><div style="flex:1;"><label>Dia (mm)</label><select id="cDia"><option selected>8</option><option>10</option></select></div><div style="flex:1;"><label>Nos</label><input type="number" id="cN" value="20"></div></div>`;
  } else if (['tiles','paint','shutter','weather'].includes(id)) {
    fields += `<div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="${u==='m'?4:12}"></div><div style="flex:1;"><label>W (${u})</label><input type="number" id="cW" value="${u==='m'?3:10}"></div></div>`;
  } else if (id === 'tank' || id === 'excav') {
    fields += `<div class="row"><div style="flex:1;"><label>L (${u})</label><input type="number" id="cL" value="${u==='m'?2:6}"></div><div style="flex:1;"><label>W (${u})</label><input type="number" id="cW" value="${u==='m'?2:6}"></div><div style="flex:1;"><label>H (${u})</label><input type="number" id="cH" value="${u==='m'?1.5:5}"></div></div>`;
  } else if (id === 'stair') {
    fields += `<div class="row"><div style="flex:1;"><label>Steps</label><input type="number" id="cN" value="16"></div><div style="flex:1;"><label>W (${u})</label><input type="number" id="cW" value="${u==='m'?1:3.5}"></div></div>`;
  } else {
    fields = `<div class="row"><div style="flex:1;"><label>Value</label><input type="number" id="cL" value="1"></div><div style="flex:1;"><label>From</label><select id="cFrom"><option value="cent">Cent</option><option value="sqft">Sq.ft</option><option value="acre">Acre</option><option value="sqm">Sq.m</option></select></div></div>`;
  }

  document.getElementById('calcWorkArea').innerHTML = `<div class="sec-title"><span>${c.ico} ${l==='ta'?c.ta:c.en}</span></div>${fields}
    <div class="row" style="margin-top:10px;">
      <button class="btn" style="flex:2;" onclick="runCalc()">${t('calc_btn')}</button>
      ${!['moolamattam','unitconv'].includes(id)?`<button class="btn btn-green" style="flex:1;" onclick="addCalcToBatch()">${t('add_batch')}</button>`:''}
    </div>
    <div id="calcRes"></div>`;
  renderCalcBatch();
}

function toM(v) { return calcUnit === 'ft' ? v * 0.3048 : v; }

function runCalc() {
  const res = document.getElementById('calcRes');
  const lblEl = document.getElementById('cLabel');
  const lbl = (lblEl && lblEl.value.trim()) || `#${calcBatch.length + 1}`;
  let item = { label: lbl, volM3: 0, sqft: 0, bags: 0, sand: 0, agg: 0, bricks: 0, kg: 0, lenM: 0, fullRods: 0, liters: 0, boxes: 0 };
  let html = '';

  if (activeCalc === 'moolamattam') {
    const L = Number(document.getElementById('cL').value)||0, W = Number(document.getElementById('cW').value)||0;
    const D = Math.sqrt(L*L + W*W);
    const ftPart = Math.floor(D), inPart = ((D - ftPart) * 12).toFixed(1);
    html = `<div class="res-box">
      <div class="res-row"><span>மூலமட்டம் (Diagonal D)</span><b class="c-green">${D.toFixed(2)} ${calcUnit}</b></div>
      ${calcUnit==='ft'?`<div class="res-row"><span>அடி & இன்ச் (ft & in)</span><b class="c-gold">${ftPart}' ${inPart}"</b></div>`:''}
    </div>`;
  } else if (activeCalc === 'steel') {
    const d = Number(document.getElementById('cDia').value);
    const lRaw = Number(document.getElementById('cL').value)||0, n = Number(document.getElementById('cN').value)||1;
    const totRaw = lRaw * n;
    item.lenM = toM(totRaw);
    item.fullRods = Math.ceil(item.lenM / 12);
    item.kg = ((d*d)/162.2) * item.lenM;
    item.label = `${lbl} (${d}mm: ${lRaw}${calcUnit} × ${n})`;
    html = `<div class="res-box">
      <div class="res-row"><span>பெருக்கல் (${lRaw}${calcUnit} × ${n})</span><b>${totRaw.toFixed(1)} ${calcUnit} (${item.lenM.toFixed(2)} m)</b></div>
      <div class="res-row"><span>முழு கம்பிகள் (12m / 40ft)</span><b class="c-gold">${item.fullRods} Rods</b></div>
      <div class="res-row"><span>மொத்த எடை (Weight)</span><b class="c-green">${item.kg.toFixed(2)} kg (${(item.kg/1000).toFixed(3)} Ton)</b></div>
    </div>`;
  } else if (['concrete','slab','beam','column','footing'].includes(activeCalc)) {
    const L = toM(Number(document.getElementById('cL').value)||0), W = toM(Number(document.getElementById('cW').value)||0), H = toM(Number(document.getElementById('cH').value)||0);
    const N = Number(document.getElementById('cN').value)||1;
    const [cR, sR, aR] = document.getElementById('cGrade').value.split(',').map(Number), sumR = cR + sR + aR;
    item.volM3 = L * W * H * N; const dryM3 = item.volM3 * 1.54;
    item.bags = Math.ceil((dryM3 * (cR/sumR)) / 0.0347);
    item.sand = ((dryM3 * (sR/sumR)) * 35.3147) / 100;
    item.agg = ((dryM3 * (aR/sumR)) * 35.3147) / 100;
    html = `<div class="res-box">
      <div style="text-align:center;font-weight:800;color:var(--green);margin-bottom:6px;">${item.volM3.toFixed(2)} m³ (${(item.volM3*35.315).toFixed(1)} Cu.ft)</div>
      <div class="cash-box">
        <div class="cash-pill"><div class="lbl">Cement</div><div class="val c-gold">${item.bags} Bags</div></div>
        <div class="cash-pill"><div class="lbl">Sand</div><div class="val">${item.sand.toFixed(2)} Unit</div></div>
        <div class="cash-pill"><div class="lbl">Aggregate</div><div class="val">${item.agg.toFixed(2)} Unit</div></div>
      </div>
    </div>`;
    } else if (activeCalc === 'brick' || activeCalc === 'block') {
    const L = toM(Number(document.getElementById('cL').value)||0), H = toM(Number(document.getElementById('cH').value)||0), T = Number(document.getElementById('cThick').value);
    item.volM3 = L * H * T; item.sqft = L * H * 10.764;
    item.bricks = activeCalc === 'brick' ? Math.ceil(item.volM3 * 500) : Math.ceil((L * H) / 0.08);
    const dryM = item.volM3 * 0.30 * 1.33; item.bags = Math.ceil((dryM * (1/7)) / 0.0347); item.sand = ((dryM * (6/7)) * 35.3147) / 100;
    html = `<div class="res-box">
      <div style="text-align:center;font-weight:800;color:var(--green);margin-bottom:6px;">${item.sqft.toFixed(1)} Sq.ft (${item.volM3.toFixed(2)} m³)</div>
      <div class="cash-box">
        <div class="cash-pill"><div class="lbl">${activeCalc==='brick'?'Bricks':'Blocks'}</div><div class="val c-gold">${item.bricks}</div></div>
        <div class="cash-pill"><div class="lbl">Cement</div><div class="val">${item.bags} Bags</div></div>
        <div class="cash-pill"><div class="lbl">Sand</div><div class="val">${item.sand.toFixed(2)} Unit</div></div>
      </div>
    </div>`;

  } else if (activeCalc === 'plaster') {
    const L = toM(Number(document.getElementById('cL').value)||0), H = toM(Number(document.getElementById('cH').value)||0), T = Number(document.getElementById('cThick').value);
    item.sqft = L * H * 10.764; const dryM = (L * H * T) * 1.33; item.bags = Math.ceil((dryM * (1/5)) / 0.0347); item.sand = ((dryM * (4/5)) * 35.3147) / 100;
    html = `<div class="res-box"><div class="res-row"><span>Area</span><b>${item.sqft.toFixed(1)} Sq.ft</b></div><div class="res-row"><span>Cement</span><b>${item.bags} Bags</b></div><div class="res-row"><span>Sand</span><b>${item.sand.toFixed(2)} Unit</b></div></div>`;
  } else if (activeCalc === 'tiles') {
    item.sqft = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * 10.764 * 1.1; item.boxes = Math.ceil(item.sqft / 16);
    html = `<div class="res-box"><div class="res-row"><span>Area (+10%)</span><b>${item.sqft.toFixed(1)} Sq.ft</b></div><div class="res-row"><span>2×2 Tiles</span><b>${Math.ceil(item.sqft/4)} Nos (${item.boxes} Boxes)</b></div></div>`;
  } else if (activeCalc === 'paint') {
    item.sqft = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * 10.764; item.liters = item.sqft / 75;
    html = `<div class="res-box"><div class="res-row"><span>Area</span><b>${item.sqft.toFixed(1)} Sq.ft</b></div><div class="res-row"><span>Putty</span><b>${Math.ceil(item.sqft/12)} kg</b></div><div class="res-row"><span>Paint</span><b>${item.liters.toFixed(1)} Ltr</b></div></div>`;
  } else if (activeCalc === 'ring') {
    const b = Number(document.getElementById('cL').value)||230, h = Number(document.getElementById('cW').value)||300, d = Number(document.getElementById('cDia').value), n = Number(document.getElementById('cN').value)||1;
    const cutM = (2*(b-50) + 2*(h-50) + 20*d) / 1000; item.lenM = cutM * n; item.kg = ((d*d)/162.2) * item.lenM; item.fullRods = Math.ceil(item.lenM / 12);
    html = `<div class="res-box"><div class="res-row"><span>1 Ring</span><b>${cutM.toFixed(2)} m</b></div><div class="res-row"><span>Total</span><b>${item.kg.toFixed(2)} kg (${item.fullRods} Rods)</b></div></div>`;
  } else if (activeCalc === 'tank') {
    item.volM3 = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * toM(Number(document.getElementById('cH').value)||0); item.liters = Math.round(item.volM3 * 1000);
    html = `<div class="res-box"><div class="res-row"><span>Capacity</span><b>${item.liters.toLocaleString('en-IN')} Ltr</b></div></div>`;
  } else if (activeCalc === 'excav') {
    item.volM3 = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * toM(Number(document.getElementById('cH').value)||0); item.sand = (item.volM3 * 35.3147) / 100;
    html = `<div class="res-box"><div class="res-row"><span>Volume</span><b>${item.volM3.toFixed(2)} m³ (${item.sand.toFixed(2)} Unit)</b></div></div>`;
  } else if (activeCalc === 'shutter') {
    item.sqft = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * 10.764;
    html = `<div class="res-box"><div class="res-row"><span>Area</span><b>${item.sqft.toFixed(1)} Sq.ft (${Math.ceil(item.sqft/32)} Sheets)</b></div></div>`;
  } else if (activeCalc === 'weather') {
    item.sqft = toM(Number(document.getElementById('cL').value)||0) * toM(Number(document.getElementById('cW').value)||0) * 10.764; item.bricks = Math.ceil(item.sqft * 1.8);
    html = `<div class="res-box"><div class="res-row"><span>Area</span><b>${item.sqft.toFixed(1)} Sq.ft (${item.bricks} Tiles)</b></div></div>`;
  } else if (activeCalc === 'stair') {
    const n = Number(document.getElementById('cN').value)||16, w = toM(Number(document.getElementById('cW').value)||1);
    item.volM3 = n * 0.065 * w; item.bags = Math.ceil(item.volM3 * 8);
    html = `<div class="res-box"><div class="res-row"><span>Concrete</span><b>${item.volM3.toFixed(2)} m³ (${item.bags} Bags)</b></div></div>`;
  } else {
    const v = Number(document.getElementById('cL').value)||0, f = document.getElementById('cFrom').value;
    let sqft = v; if (f==='cent') sqft = v*435.6; else if (f==='acre') sqft = v*43560; else if (f==='sqm') sqft = v*10.7639;
    html = `<div class="res-box">
      <div class="res-row"><span>Sq.ft</span><b>${sqft.toFixed(2)}</b></div>
      <div class="res-row"><span>Cent</span><b>${(sqft/435.6).toFixed(3)}</b></div>
      <div class="res-row"><span>Sq.m</span><b>${(sqft/10.7639).toFixed(2)}</b></div>
      <div class="res-row"><span>Acre</span><b>${(sqft/43560).toFixed(4)}</b></div>
    </div>`;
  }
  lastCalcItem = item; res.innerHTML = html;
}

function addCalcToBatch() {
  runCalc(); // எப்போதும் புதிய அளவைக் கணக்கிட்டுச் சேர்க்கும்
  if (!lastCalcItem) return;
  calcBatch.push({ ...lastCalcItem });
  const lblEl = document.getElementById('cLabel'); if (lblEl) lblEl.value = '';
  renderCalcBatch();
}
function removeBatchItem(idx) { calcBatch.splice(idx, 1); renderCalcBatch(); }

function renderCalcBatch() {
  const box = document.getElementById('calcBatchArea');
  if (!calcBatch.length) { box.innerHTML = ''; return; }
  const sum = k => calcBatch.reduce((s,x)=>s+(x[k]||0),0);
  const tVol=sum('volM3'), tSqft=sum('sqft'), tBags=sum('bags'), tSand=sum('sand'), tAgg=sum('agg'), tBricks=sum('bricks'), tKg=sum('kg'), tLen=sum('lenM'), tRods=sum('fullRods'), tBoxes=sum('boxes'), tLtr=sum('liters');
  let rows = '';
  if (tVol>0) rows += `<div class="res-row"><span>Total Volume</span><b>${tVol.toFixed(2)} m³ (${(tVol*35.315).toFixed(1)} Cu.ft)</b></div>`;
  if (tSqft>0) rows += `<div class="res-row"><span>Total Area</span><b>${tSqft.toFixed(1)} Sq.ft</b></div>`;
  if (tBricks>0) rows += `<div class="res-row"><span>Total Bricks/Tiles</span><b>${tBricks} Nos</b></div>`;
  if (tBags>0) rows += `<div class="res-row"><span>Total Cement</span><b>${tBags} Bags</b></div>`;
  if (tSand>0) rows += `<div class="res-row"><span>Total Sand</span><b>${tSand.toFixed(2)} Unit</b></div>`;
  if (tAgg>0) rows += `<div class="res-row"><span>Total Aggregate</span><b>${tAgg.toFixed(2)} Unit</b></div>`;
  if (tKg>0) rows += `<div class="res-row"><span>Total Steel Length</span><b>${tLen.toFixed(1)} m (${tRods} Rods)</b></div><div class="res-row"><span>Total Weight</span><b>${tKg.toFixed(2)} kg</b></div>`;
  if (tBoxes>0) rows += `<div class="res-row"><span>Total Boxes</span><b>${tBoxes} Boxes</b></div>`;
  if (tLtr>0) rows += `<div class="res-row"><span>Total Liters</span><b>${tLtr.toFixed(1)} Ltr</b></div>`;

  box.innerHTML = `<div class="card" style="border-color:var(--gold);">
    <div class="sec-title"><span>📋 Batch (${calcBatch.length})</span><button class="btn btn-sm btn-red" onclick="calcBatch=[];renderCalcBatch();">Clear</button></div>
    ${calcBatch.map((b,i) => `<div class="list-item row-between" style="padding:6px 10px;"><span><b>${i+1}. ${b.label}</b></span><button class="btn btn-sm btn-red" onclick="removeBatchItem(${i})">✕</button></div>`).join('')}
    <div class="res-box" style="margin-top:8px;"><div style="font-weight:800;color:var(--gold);margin-bottom:4px;">GRAND TOTAL</div>${rows}</div>
  </div>`;
}
