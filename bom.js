/* ===================== 테마 관리 (라이트 / 다크 모드) ===================== */
const THEME_KEY = 'bom_management_theme_v1';

function getSavedTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  const activeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', activeTheme);
  localStorage.setItem(THEME_KEY, activeTheme);

  const iconWrap = document.getElementById('themeIconWrap');
  const textEl = document.getElementById('themeText');
  if (!iconWrap || !textEl) return;

  if (activeTheme === 'dark') {
    iconWrap.innerHTML = `<svg style="color:#FBBF24;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    textEl.textContent = '라이트 모드';
  } else {
    iconWrap.innerHTML = `<svg style="color:#38BDF8;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    textEl.textContent = '다크 모드';
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'light' ? 'dark' : 'light');
}

let _isReloadingFromCloud = false;
function notifyParentBomChanged() {
  if (_isReloadingFromCloud) return;
  if (window.parent && window.parent !== window) {
    try { window.parent.postMessage({ type: 'qworkflow-tool-data-changed', toolKey: 'tool_bom' }, '*'); } catch (e) {}
  }
}

window.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'qworkflow-theme') {
    applyTheme(event.data.theme === 'dark' ? 'dark' : 'light');
  } else if (event.data.type === 'qworkflow-tool-data-reload' && event.data.toolKey === 'tool_bom') {
    _isReloadingFromCloud = true;
    try {
      DATA = loadData();
      refreshAll();
      if (currentModelId) {
        if (DATA.models.some(m => m.id === currentModelId)) showDetail(currentModelId);
        else closeDetail();
      }
    } finally {
      _isReloadingFromCloud = false;
    }
  }
});

/* ===================== 데이터 계층 ===================== */
const STORAGE_KEY = 'bom_management_data_v1';
const BACKUP_KEY = 'bom_management_backups_v1';
const IMPORT_HISTORY_KEY = 'bom_import_history_v1';

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) { try { return JSON.parse(raw); } catch(e) {} }
  return seedData();
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA));
  notifyParentBomChanged();
}
function uid() { return 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

function seedData() {
  const models = [
    { id:'m1', modelCode:'MD08G0203-008', modelName:'Q.TRON XL-G2.3/BFG/X/008 MCA', modelInfo:'MCA', bom:'4826', note:'' },
    { id:'m2', modelCode:'MD06G1103-099', modelName:'DUO XL-G11S.3/BFG/ZHCC-E/099', modelInfo:'햇빛소득마을', bom:'4830', note:'' },
    { id:'m3', modelCode:'MD08G0209-011', modelName:'Q.TRON XL-G2R.9/BFG/HJ/X/JTCC-I/011', modelInfo:'국내향 CFP 2등급', bom:'48222', note:'' },
  ];
  const materials = [
    // m1
    { id:uid(), modelId:'m1', materialCode:'CE03-0015', materialName:'T/M10R/GK/130/CN/CN/JT/CZJT-182M-16D1', unit:'PCS', qty:78, category:'CELL', supplier:'JIETAI', note:'' },
    { id:uid(), modelId:'m1', materialCode:'12100327', materialName:'Cell Con/NM/0.23T/TS/CH', unit:'KG', qty:0.023, category:'Wire', supplier:'Tonyshare', note:'' },
    { id:uid(), modelId:'m1', materialCode:'EV01-0042', materialName:'EVA Sheet 0.45T Clear', unit:'M2', qty:2.15, category:'Encapsulant', supplier:'Hangzhou First', note:'' },
    { id:uid(), modelId:'m1', materialCode:'BS02-0110', materialName:'Backsheet TPT White 0.3T', unit:'M2', qty:2.1, category:'Backsheet', supplier:'Zhejiang Sunfilm', note:'' },
    { id:uid(), modelId:'m1', materialCode:'GL01-0300', materialName:'Tempered Glass 3.2T AR-Coated', unit:'EA', qty:1, category:'Glass', supplier:'Flat Glass Group', note:'' },
    { id:uid(), modelId:'m1', materialCode:'FR03-0500', materialName:'Aluminum Frame Anodized', unit:'SET', qty:1, category:'Frame', supplier:'Xingfeng Alu', note:'' },
    { id:uid(), modelId:'m1', materialCode:'JB04-0200', materialName:'Junction Box IP68 3-Diode', unit:'EA', qty:1, category:'JBOX', supplier:'Tongling Sunny', note:'' },

    // m2
    { id:uid(), modelId:'m2', materialCode:'CE03-0021', materialName:'T/M12R/GK/144/CN/CN/JT/CZJT-166M-9D1', unit:'PCS', qty:144, category:'CELL', supplier:'JIETAI', note:'' },
    { id:uid(), modelId:'m2', materialCode:'12100401', materialName:'Ribbon Wire/0.30T/TS/CH', unit:'KG', qty:0.031, category:'Wire', supplier:'Tonyshare', note:'' },
    { id:uid(), modelId:'m2', materialCode:'EV01-0050', materialName:'EVA Sheet 0.50T Clear', unit:'M2', qty:2.35, category:'Encapsulant', supplier:'Hangzhou First', note:'' },
    { id:uid(), modelId:'m2', materialCode:'BS02-0130', materialName:'Backsheet TPT Black 0.3T', unit:'M2', qty:2.3, category:'Backsheet', supplier:'Zhejiang Sunfilm', note:'' },
    { id:uid(), modelId:'m2', materialCode:'GL01-0320', materialName:'Tempered Glass 2.0T Bifacial', unit:'EA', qty:2, category:'Glass', supplier:'Flat Glass Group', note:'양면형' },
    { id:uid(), modelId:'m2', materialCode:'JB04-0210', materialName:'Junction Box IP68 4-Diode', unit:'EA', qty:1, category:'JBOX', supplier:'Tongling Sunny', note:'' },

    // m3
    { id:uid(), modelId:'m3', materialCode:'CE03-0033', materialName:'T/M10R/GK/132/CN/CN/JT/CZJT-182M-16D2', unit:'PCS', qty:132, category:'CELL', supplier:'JIETAI', note:'' },
    { id:uid(), modelId:'m3', materialCode:'12100327', materialName:'Cell Con/NM/0.23T/TS/CH', unit:'KG', qty:0.026, category:'Wire', supplier:'Tonyshare', note:'' },
    { id:uid(), modelId:'m3', materialCode:'EV01-0045', materialName:'EVA Sheet 0.45T Clear', unit:'M2', qty:2.2, category:'Encapsulant', supplier:'Hangzhou First', note:'' },
    { id:uid(), modelId:'m3', materialCode:'BS02-0110', materialName:'Backsheet TPT White 0.3T', unit:'M2', qty:2.15, category:'Backsheet', supplier:'Zhejiang Sunfilm', note:'' },
    { id:uid(), modelId:'m3', materialCode:'GL01-0300', materialName:'Tempered Glass 3.2T AR-Coated', unit:'EA', qty:1, category:'Glass', supplier:'Flat Glass Group', note:'' },
    { id:uid(), modelId:'m3', materialCode:'FR03-0500', materialName:'Aluminum Frame Anodized', unit:'SET', qty:1, category:'Frame', supplier:'Xingfeng Alu', note:'' },
    { id:uid(), modelId:'m3', materialCode:'JB04-0200', materialName:'Junction Box IP68 3-Diode', unit:'EA', qty:1, category:'JBOX', supplier:'Tongling Sunny', note:'' },
    { id:uid(), modelId:'m3', materialCode:'SL05-0080', materialName:'Silicone Sealant Neutral', unit:'KG', qty:0.045, category:'Sealant', supplier:'Wacker', note:'' },
  ];
  return { models, materials };
}

let DATA = loadData();
let currentModelId = null;
let deleteAction = null;
let sortField = 'bom';
let sortDir = 'asc';
let pendingImportRows = null;
let pendingImportFileName = '';
let lastBomComparison = null;
if (!Array.isArray(DATA.highlightedMaterialCodes)) DATA.highlightedMaterialCodes = [];
if (!DATA.highlightedMaterialColors || typeof DATA.highlightedMaterialColors !== 'object' || Array.isArray(DATA.highlightedMaterialColors)) DATA.highlightedMaterialColors = {};
// 기존 빨간색 강조 데이터는 그대로 빨간색으로 유지
DATA.highlightedMaterialCodes.forEach(code => { if (!DATA.highlightedMaterialColors[code]) DATA.highlightedMaterialColors[code] = 'red'; });
if (!Array.isArray(DATA.models)) DATA.models = [];
if (!Array.isArray(DATA.materials)) DATA.materials = [];

function compareValues(a, b) {
  const na = Number(a), nb = Number(b);
  if (a !== '' && b !== '' && !isNaN(na) && !isNaN(nb)) return na - nb;
  return String(a ?? '').localeCompare(String(b ?? ''), 'ko');
}
function sortModelsList(models) {
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...models].sort((a, b) => compareValues(a[sortField], b[sortField]) * dir);
}
function setSort(field) {
  if (sortField === field) { sortDir = sortDir === 'asc' ? 'desc' : 'asc'; }
  else { sortField = field; sortDir = 'asc'; }
  updateSortHeaders();
  doSearch();
}
function updateSortHeaders() {
  document.querySelectorAll('.sort-ind').forEach(el => {
    el.textContent = el.dataset.field === sortField ? (sortDir === 'asc' ? '▲' : '▼') : '';
  });
}

/* ===================== 유틸 ===================== */
function toast(msg, isError) {
  const host = document.getElementById('toastHost');
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' error' : '');
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function esc(s) { return (s===undefined||s===null) ? '' : String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function fmtQty(n) { const v = Number(n); if (isNaN(v)) return n; return v.toLocaleString('ko-KR', {maximumFractionDigits:4}); }

function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

/* ===================== 대시보드 ===================== */
function refreshDashboard() {
  const models = DATA.models;
  const materials = DATA.materials;
  const bomSet = new Set(models.map(m => m.modelCode + '||' + m.bom));
  const materialCodeSet = new Set(materials.map(mt => mt.materialCode));
  document.getElementById('kpi-models').textContent = new Set(models.map(m=>m.modelCode)).size.toLocaleString('ko-KR');
  document.getElementById('kpi-boms').textContent = bomSet.size.toLocaleString('ko-KR');
  document.getElementById('kpi-material-types').textContent = materialCodeSet.size.toLocaleString('ko-KR');
  document.getElementById('kpi-material-rows').textContent = materials.length.toLocaleString('ko-KR');
}

/* ===================== 검색 / 결과 테이블 ===================== */
function getFilters() {
  return {
    modelCode: document.getElementById('q-modelCode').value.trim().toLowerCase(),
    modelName: document.getElementById('q-modelName').value.trim().toLowerCase(),
    modelInfo: document.getElementById('q-modelInfo').value.trim().toLowerCase(),
    bom: document.getElementById('q-bom').value.trim().toLowerCase(),
    materialCode: document.getElementById('q-materialCode').value.trim().toLowerCase(),
    materialName: document.getElementById('q-materialName').value.trim().toLowerCase(),
    category: document.getElementById('q-category').value.trim().toLowerCase(),
  };
}

function buildJoinedRows() {
  const rows = [];
  DATA.models.forEach(model => {
    const mats = DATA.materials.filter(mt => mt.modelId === model.id);
    if (mats.length === 0) {
      rows.push({ model, material: null });
    } else {
      mats.forEach(mt => rows.push({ model, material: mt }));
    }
  });
  return rows;
}

function doSearch() {
  const f = getFilters();
  const rows = buildJoinedRows().filter(r => {
    const m = r.model, mt = r.material;
    if (f.modelCode && !m.modelCode.toLowerCase().includes(f.modelCode)) return false;
    if (f.modelName && !m.modelName.toLowerCase().includes(f.modelName)) return false;
    if (f.modelInfo && !(m.modelInfo||'').toLowerCase().includes(f.modelInfo)) return false;
    if (f.bom && !String(m.bom).toLowerCase().includes(f.bom)) return false;
    if (f.materialCode && !(mt && mt.materialCode.toLowerCase().includes(f.materialCode))) return false;
    if (f.materialName && !(mt && mt.materialName.toLowerCase().includes(f.materialName))) return false;
    if (f.category && !(mt && (mt.category||'').toLowerCase().includes(f.category))) return false;
    return true;
  });

  // 동일 모델(코드+BOM)은 1개만 표시 - BOM이 다르면 모두 표시
  const seen = new Set();
  const uniqueModels = [];
  rows.forEach(r => {
    if (!seen.has(r.model.id)) { seen.add(r.model.id); uniqueModels.push(r.model); }
  });
  renderResults(sortModelsList(uniqueModels));
}

function resetSearch() {
  ['q-modelCode','q-modelName','q-modelInfo','q-bom','q-materialCode','q-materialName','q-category'].forEach(id => document.getElementById(id).value = '');
  closeDetail();
  doSearch();
}

function renderResults(models) {
  const body = document.getElementById('resultBody');
  document.getElementById('resultCount').textContent = models.length.toLocaleString('ko-KR') + '건';
  if (models.length === 0) {
    body.innerHTML = '<tr class="empty-row"><td colspan="4">조회된 데이터가 없습니다.</td></tr>';
    return;
  }
  body.innerHTML = models.map(m => `<tr>
      <td><span class="model-link" data-on-click="${toolAction("showDetail", m.id)}">${esc(m.modelCode)}</span></td>
      <td>${esc(m.modelName)}</td>
      <td>${esc(m.modelInfo)}</td>
      <td>${esc(m.bom)}</td>
    </tr>`).join('');
}

/* ===================== 상세 화면 ===================== */
function showDetail(modelId) {
  currentModelId = modelId;
  const model = DATA.models.find(m => m.id === modelId);
  if (!model) return;
  document.getElementById('detailPanel').style.display = 'block';
  document.getElementById('detailHead').innerHTML = `
    <div class="item"><div class="k">모델코드</div><div class="v">${esc(model.modelCode)}</div></div>
    <div class="item"><div class="k">모델명</div><div class="v">${esc(model.modelName)}</div></div>
    <div class="item"><div class="k">BOM</div><div class="v">${esc(model.bom)}</div></div>
    <div class="item"><div class="k">모델정보</div><div class="v">${esc(model.modelInfo) || '-'}</div></div>
  `;
  renderDetailMaterials();
  document.getElementById('detailPanel').scrollIntoView({ behavior:'smooth', block:'start' });
}
function closeDetail() {
  currentModelId = null;
  document.getElementById('detailPanel').style.display = 'none';
}
let detailHeaderSort = {field:null, direction:'asc'};
function sortDetailMaterials(field) {
  if (detailHeaderSort.field === field) detailHeaderSort.direction = detailHeaderSort.direction === 'asc' ? 'desc' : 'asc';
  else detailHeaderSort = {field, direction:'asc'};
  const select = document.getElementById('materialSort');
  if (select) select.value = `${field}-${detailHeaderSort.direction}`;
  renderDetailMaterials();
}
function updateDetailHeaderSort() {
  const code = document.getElementById('detailSortCodeInd');
  const name = document.getElementById('detailSortNameInd');
  if (code) code.textContent = detailHeaderSort.field === 'materialCode' ? (detailHeaderSort.direction === 'asc' ? ' ▲' : ' ▼') : '';
  if (name) name.textContent = detailHeaderSort.field === 'materialName' ? (detailHeaderSort.direction === 'asc' ? ' ▲' : ' ▼') : '';
}

function renderDetailMaterials() {
  const allMats = DATA.materials.filter(mt => mt.modelId === currentModelId);
  const body = document.getElementById('detailMaterialBody');
  const categorySelect = document.getElementById('materialFilterCategory');
  const previousCategory = categorySelect.value;
  const categories = [...new Set(allMats.map(mt => String(mt.category || '').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
  categorySelect.innerHTML = '<option value="">전체 자재구분</option>' + categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  categorySelect.value = categories.includes(previousCategory) ? previousCategory : '';

  const query = (document.getElementById('materialFilterText').value || '').trim().toLowerCase();
  const category = categorySelect.value;
  const highlightedOnly = document.getElementById('highlightOnlyFilter').checked;
  const sortValue = document.getElementById('materialSort').value;
  if (sortValue !== 'original') { const parts = sortValue.split('-'); detailHeaderSort = {field:parts[0], direction:parts[1]}; } else { detailHeaderSort = {field:null, direction:'asc'}; }
  updateDetailHeaderSort();
  let mats = allMats.filter(mt => {
    const matchesText = !query || String(mt.materialCode||'').toLowerCase().includes(query) || String(mt.materialName||'').toLowerCase().includes(query);
    const matchesCategory = !category || String(mt.category||'') === category;
    const matchesHighlight = !highlightedOnly || !!DATA.highlightedMaterialColors[String(mt.materialCode||'')];
    return matchesText && matchesCategory && matchesHighlight;
  });
  if (sortValue !== 'original') {
    const [field, direction] = sortValue.split('-');
    mats.sort((a,b) => {
      let result;
      if (field === 'qty') result = Number(a.qty||0) - Number(b.qty||0);
      else result = String(a[field]||'').localeCompare(String(b[field]||''), 'ko', {numeric:true, sensitivity:'base'});
      return direction === 'desc' ? -result : result;
    });
  }
  document.getElementById('selectAllMaterials').checked = false;
  document.getElementById('selectAllMaterials').indeterminate = false;
  if (allMats.length === 0) {
    body.innerHTML = '<tr class="empty-row"><td colspan="9">등록된 자재가 없습니다.</td></tr>';
    updateMaterialDeleteButton();
    return;
  }
  if (mats.length === 0) {
    body.innerHTML = '<tr class="empty-row"><td colspan="9">조건에 맞는 자재가 없습니다.</td></tr>';
    updateMaterialDeleteButton();
    return;
  }
  body.innerHTML = mats.map((mt, i) => {
    const savedColor = DATA.highlightedMaterialColors[String(mt.materialCode || '')];
    const highlightColor = ['red', 'yellow'].includes(savedColor) ? savedColor : '';
    return `<tr class="${highlightColor ? `material-highlight-${highlightColor}` : ''}">
      <td><input type="checkbox" class="material-check" value="${esc(mt.id)}" data-on-change="updateMaterialDeleteButton"></td>
      <td>${i+1}</td>
      <td>${esc(mt.materialCode)}</td>
      <td>${esc(mt.materialName)}</td>
      <td>${esc(mt.unit)}</td>
      <td>${esc(fmtQty(mt.qty))}</td>
      <td>${esc(mt.category)}</td>
      <td>${esc(mt.supplier)}</td>
      <td class="row-actions">
        <button type="button" class="color-mark-btn red ${highlightColor === 'red' ? 'active' : ''}" title="빨간 글자 강조" aria-label="빨간 글자 강조" data-on-click="${toolAction("setMaterialHighlight", String(mt.materialCode || ''), "red")}"></button>
        <button type="button" class="color-mark-btn yellow ${highlightColor === 'yellow' ? 'active' : ''}" title="노란 글자 강조" aria-label="노란 글자 강조" data-on-click="${toolAction("setMaterialHighlight", String(mt.materialCode || ''), "yellow")}"></button>
        <button class="btn small" data-on-click="${toolAction("openMaterialModal", mt.id)}">수정</button>
        <button class="btn small danger" data-on-click="${toolAction("confirmDeleteMaterial", mt.id)}">삭제</button>
      </td>
    </tr>`;
  }).join('');
  updateMaterialDeleteButton();
}

function setMaterialHighlight(materialCode, color) {
  const code = String(materialCode || '');
  if (!code || !['red', 'yellow'].includes(color)) return;
  const current = DATA.highlightedMaterialColors[code];
  if (current === color) {
    delete DATA.highlightedMaterialColors[code];
    DATA.highlightedMaterialCodes = DATA.highlightedMaterialCodes.filter(item => item !== code);
    toast('자재 강조 표시를 해제했습니다.');
  } else {
    DATA.highlightedMaterialColors[code] = color;
    if (!DATA.highlightedMaterialCodes.includes(code)) DATA.highlightedMaterialCodes.push(code);
    toast(color === 'red' ? '동일 자재코드 전체를 빨간 글자로 강조했습니다.' : '동일 자재코드 전체를 노란 글자로 강조했습니다.');
  }
  saveData();
  renderDetailMaterials();
}

function toggleAllMaterials(checked) {
  document.querySelectorAll('#detailMaterialBody .material-check').forEach(cb => { cb.checked = checked; });
  updateMaterialDeleteButton();
}
function updateMaterialDeleteButton() {
  const checks = [...document.querySelectorAll('#detailMaterialBody .material-check')];
  const selected = checks.filter(cb => cb.checked).length;
  const btn = document.getElementById('deleteSelectedMaterialsBtn');
  if (btn) {
    btn.disabled = selected === 0;
    btn.textContent = selected ? `자재 삭제 (${selected})` : '자재 삭제';
  }
  const all = document.getElementById('selectAllMaterials');
  if (all) {
    all.checked = checks.length > 0 && selected === checks.length;
    all.indeterminate = selected > 0 && selected < checks.length;
  }
}
function confirmDeleteSelectedMaterials() {
  const selectedIds = [...document.querySelectorAll('#detailMaterialBody .material-check:checked')].map(cb => cb.value);
  if (!selectedIds.length) { toast('삭제할 자재를 선택해주세요.', true); return; }
  const selectedMaterials = DATA.materials.filter(mt => selectedIds.includes(mt.id));
  document.getElementById('confirmMessage').textContent = `선택한 자재 ${selectedMaterials.length}건을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`;
  document.getElementById('confirmTypeWrap').style.display = 'none';
  const btn = document.getElementById('confirmActionBtn');
  btn.disabled = false;
  btn.onclick = () => {
    DATA.materials = DATA.materials.filter(mt => !selectedIds.includes(mt.id));
    saveData();
    closeModal('confirmOverlay');
    refreshAll();
    if (currentModelId) renderDetailMaterials();
    toast(`선택한 자재 ${selectedMaterials.length}건이 삭제되었습니다.`);
  };
  openModal('confirmOverlay');
}

/* ===================== 모델 등록/수정 ===================== */
function openModelModal(editId) {
  document.getElementById('modelModalTitle').textContent = editId ? '모델 수정' : '모델 등록';
  const model = editId ? DATA.models.find(m => m.id === editId) : null;
  document.getElementById('m-modelCode').value = model ? model.modelCode : '';
  document.getElementById('m-modelName').value = model ? model.modelName : '';
  document.getElementById('m-modelInfo').value = model ? model.modelInfo : '';
  document.getElementById('m-bom').value = model ? model.bom : '';
  document.getElementById('m-note').value = model ? model.note : '';
  document.getElementById('modelOverlay').dataset.editId = editId || '';
  openModal('modelOverlay');
}
function saveModel() {
  const editId = document.getElementById('modelOverlay').dataset.editId;
  const modelCode = document.getElementById('m-modelCode').value.trim();
  const modelName = document.getElementById('m-modelName').value.trim();
  const modelInfo = document.getElementById('m-modelInfo').value.trim();
  const bom = document.getElementById('m-bom').value.trim();
  const note = document.getElementById('m-note').value.trim();

  if (!modelCode || !bom || !modelName) { toast('모델코드, 모델명, BOM 번호는 필수 입력입니다.', true); return; }

  const dup = DATA.models.find(m => m.modelCode === modelCode && String(m.bom) === bom && m.id !== editId);
  if (dup) { toast('동일한 모델코드 + BOM 번호가 이미 존재합니다.', true); return; }

  if (editId) {
    const model = DATA.models.find(m => m.id === editId);
    Object.assign(model, { modelCode, modelName, modelInfo, bom, note });
    toast('모델 정보가 수정되었습니다.');
  } else {
    DATA.models.push({ id: uid(), modelCode, modelName, modelInfo, bom, note });
    toast('모델이 등록되었습니다.');
  }
  saveData();
  closeModal('modelOverlay');
  refreshAll();
  if (editId && currentModelId === editId) showDetail(editId);
}

/* ===================== BOM 등록 (기존 모델코드 + 신규 BOM) ===================== */
function openBomModal() {
  const sel = document.getElementById('b-existingModel');
  const uniqueCodes = [...new Set(DATA.models.map(m => m.modelCode))];
  sel.innerHTML = '<option value="">-- 선택 --</option>' + uniqueCodes.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  document.getElementById('b-modelName').value = '';
  document.getElementById('b-modelInfo').value = '';
  document.getElementById('b-bom').value = '';
  document.getElementById('b-note').value = '';
  openModal('bomOverlay');
}
function prefillFromExistingModel() {
  const code = document.getElementById('b-existingModel').value;
  const ref = DATA.models.find(m => m.modelCode === code);
  if (ref) {
    document.getElementById('b-modelName').value = ref.modelName;
    document.getElementById('b-modelInfo').value = ref.modelInfo;
  }
}
function saveBom() {
  const modelCode = document.getElementById('b-existingModel').value;
  const modelName = document.getElementById('b-modelName').value.trim();
  const modelInfo = document.getElementById('b-modelInfo').value.trim();
  const bom = document.getElementById('b-bom').value.trim();
  const note = document.getElementById('b-note').value.trim();

  if (!modelCode || !bom || !modelName) { toast('모델코드, 모델명, BOM 번호는 필수 입력입니다.', true); return; }
  const dup = DATA.models.find(m => m.modelCode === modelCode && String(m.bom) === bom);
  if (dup) { toast('동일한 모델코드 + BOM 번호가 이미 존재합니다.', true); return; }

  DATA.models.push({ id: uid(), modelCode, modelName, modelInfo, bom, note });
  saveData();
  toast('신규 BOM이 등록되었습니다.');
  closeModal('bomOverlay');
  refreshAll();
}

/* ===================== 자재 등록/수정 ===================== */
function modelSelectOptions(selectedId) {
  return DATA.models.map(m =>
    `<option value="${esc(m.id)}" ${m.id===selectedId?'selected':''}>${esc(m.modelCode)} · BOM ${esc(m.bom)}</option>`
  ).join('');
}
function openMaterialModal(editId, presetModelId) {
  const material = editId ? DATA.materials.find(mt => mt.id === editId) : null;
  document.getElementById('materialModalTitle').textContent = editId ? '자재 수정' : '자재 등록';
  const modelSel = document.getElementById('mt-modelId');
  const targetModelId = material ? material.modelId : (presetModelId || currentModelId || '');
  modelSel.innerHTML = modelSelectOptions(targetModelId);
  document.getElementById('mt-materialCode').value = material ? material.materialCode : '';
  document.getElementById('mt-materialName').value = material ? material.materialName : '';
  document.getElementById('mt-unit').value = material ? material.unit : '';
  document.getElementById('mt-qty').value = material ? material.qty : '';
  document.getElementById('mt-category').value = material ? material.category : '';
  document.getElementById('mt-supplier').value = material ? material.supplier : '';
  document.getElementById('mt-note').value = material ? material.note : '';
  document.getElementById('materialOverlay').dataset.editId = editId || '';
  openModal('materialOverlay');
}
function saveMaterial() {
  const editId = document.getElementById('materialOverlay').dataset.editId;
  const modelId = document.getElementById('mt-modelId').value;
  const materialCode = document.getElementById('mt-materialCode').value.trim();
  const materialName = document.getElementById('mt-materialName').value.trim();
  const unit = document.getElementById('mt-unit').value.trim();
  const qtyRaw = document.getElementById('mt-qty').value;
  const category = document.getElementById('mt-category').value.trim();
  const supplier = document.getElementById('mt-supplier').value.trim();
  const note = document.getElementById('mt-note').value.trim();

  if (!modelId) { toast('등록 대상 모델을 선택해주세요.', true); return; }
  if (!materialCode || !materialName || !unit || qtyRaw === '') { toast('자재코드, 자재명, 단위, 소요량은 필수 입력입니다.', true); return; }
  const qty = Number(qtyRaw);
  if (isNaN(qty)) { toast('소요량은 숫자만 입력 가능합니다.', true); return; }

  if (editId) {
    const mt = DATA.materials.find(x => x.id === editId);
    Object.assign(mt, { modelId, materialCode, materialName, unit, qty, category, supplier, note });
    toast('자재 정보가 수정되었습니다.');
  } else {
    DATA.materials.push({ id: uid(), modelId, materialCode, materialName, unit, qty, category, supplier, note });
    toast('자재가 등록되었습니다.');
  }
  saveData();
  closeModal('materialOverlay');
  refreshAll();
  if (currentModelId === modelId) renderDetailMaterials();
}

/* ===================== 삭제 ===================== */
function checkConfirmTypeMatch() {
  const target = document.getElementById('confirmTypeTarget').textContent;
  const input = document.getElementById('confirmTypeInput').value.trim();
  document.getElementById('confirmActionBtn').disabled = (input !== target);
}
function confirmDeleteModel(modelId) {
  const model = DATA.models.find(m => m.id === modelId);
  if (!model) return;
  const matCount = DATA.materials.filter(mt => mt.modelId === modelId).length;
  document.getElementById('confirmMessage').textContent =
    `모델 [${model.modelCode} · BOM ${model.bom}]을(를) 삭제하면 연결된 자재 ${matCount}건도 함께 삭제됩니다. 이 작업은 되돌릴 수 없습니다.`;
  document.getElementById('confirmTypeWrap').style.display = 'block';
  document.getElementById('confirmTypeTarget').textContent = model.modelCode;
  document.getElementById('confirmTypeInput').value = '';
  const btn = document.getElementById('confirmActionBtn');
  btn.disabled = true;
  btn.onclick = () => {
    if (document.getElementById('confirmTypeInput').value.trim() !== model.modelCode) return;
    DATA.models = DATA.models.filter(m => m.id !== modelId);
    DATA.materials = DATA.materials.filter(mt => mt.modelId !== modelId);
    saveData();
    toast('모델과 연결된 자재가 삭제되었습니다.');
    closeModal('confirmOverlay');
    closeDetail();
    refreshAll();
  };
  openModal('confirmOverlay');
}
function confirmDeleteAllModels() {
  const modelCount = DATA.models.length;
  const materialCount = DATA.materials.length;

  if (modelCount === 0) {
    toast('삭제할 모델이 없습니다.', true);
    return;
  }

  document.getElementById('confirmMessage').textContent =
    `전체 모델 ${modelCount}건과 연결된 자재 ${materialCount}건을 모두 삭제합니다. 이 작업은 되돌릴 수 없습니다. 계속하려면 아래 확인 문구를 정확히 입력하세요.`;

  document.getElementById('confirmTypeWrap').style.display = 'block';
  document.getElementById('confirmTypeTarget').textContent = '전체삭제';
  document.getElementById('confirmTypeInput').value = '';

  const btn = document.getElementById('confirmActionBtn');
  btn.disabled = true;
  btn.onclick = () => {
    if (document.getElementById('confirmTypeInput').value.trim() !== '전체삭제') return;

    DATA.models = [];
    DATA.materials = [];
    saveData();

    closeModal('confirmOverlay');
    closeDetail();
    refreshAll();
    toast('전체 모델과 연결된 자재가 모두 삭제되었습니다.');
  };

  openModal('confirmOverlay');
}

function confirmDeleteMaterial(materialId) {
  const mt = DATA.materials.find(x => x.id === materialId);
  if (!mt) return;
  document.getElementById('confirmMessage').textContent = `자재 [${mt.materialCode} · ${mt.materialName}]를 삭제하시겠습니까?`;
  document.getElementById('confirmTypeWrap').style.display = 'none';
  const btn = document.getElementById('confirmActionBtn');
  btn.disabled = false;
  btn.onclick = () => {
    DATA.materials = DATA.materials.filter(x => x.id !== materialId);
    saveData();
    toast('자재가 삭제되었습니다.');
    closeModal('confirmOverlay');
    refreshAll();
    if (currentModelId) renderDetailMaterials();
  };
  openModal('confirmOverlay');
}

/* ===================== 가져오기 / 내보내기 ===================== */
function triggerImport() { document.getElementById('importFile').click(); }

function handleImportFile(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const wb = XLSX.read(e.target.result, { type:'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval:'' });
      const validRows = [];
      let skipped = 0;
      rows.forEach((row, index) => {
        const modelCode = String(row['모델코드'] ?? '').trim();
        const bom = String(row['BOM'] ?? '').trim();
        if (!modelCode || !bom) { skipped++; return; }
        validRows.push({
          sourceRow:index+2, modelCode, bom,
          modelName:String(row['모델명'] ?? '').trim(),
          modelInfo:String(row['모델정보'] ?? '').trim(),
          modelNote:String(row['비고'] ?? '').trim(),
          materialCode:String(row['자재코드'] ?? '').trim(),
          materialName:String(row['자재명'] ?? '').trim(),
          unit:String(row['단위'] ?? '').trim(),
          qty: row['소요량'] === '' || row['소요량'] == null ? 0 : Number(row['소요량']),
          category:String(row['자재구분'] ?? '').trim(),
          supplier:String(row['공급업체'] ?? '').trim(),
          materialNote:String(row['비고'] ?? '').trim()
        });
      });
      if (!validRows.length) throw new Error('유효한 모델코드와 BOM 번호가 없습니다.');
      const invalidQty = validRows.filter(r => r.materialCode && r.materialName && !Number.isFinite(r.qty));
      if (invalidQty.length) throw new Error(`소요량 숫자 오류가 ${invalidQty.length}행 있습니다. 엑셀 값을 확인해주세요.`);
      pendingImportRows = validRows;
      pendingImportFileName = file.name;
      showImportPreview(validRows, skipped);
    } catch (err) {
      toast(err.message || '파일을 읽는 중 오류가 발생했습니다. 형식을 확인해주세요.', true);
      pendingImportRows = null;
    }
    evt.target.value = '';
  };
  reader.onerror = () => { toast('파일을 읽을 수 없습니다.', true); evt.target.value=''; };
  reader.readAsArrayBuffer(file);
}

function showImportPreview(rows, skipped) {
  const bomGroups = new Map();
  rows.forEach(r => {
    if (!bomGroups.has(r.bom)) bomGroups.set(r.bom, new Map());
    const models = bomGroups.get(r.bom);
    const key = r.modelCode + '||' + r.bom;
    if (!models.has(key)) models.set(key, { modelCode:r.modelCode, modelName:r.modelName, materialRows:0 });
    if (r.materialCode && r.materialName) models.get(key).materialRows++;
  });
  const boms = [...bomGroups.keys()];
  const replaced = boms.filter(bom => DATA.models.some(m => String(m.bom) === bom)).length;
  const newBoms = boms.length - replaced;
  const modelCount = [...bomGroups.values()].reduce((n, map)=>n+map.size,0);
  const materialCount = rows.filter(r=>r.materialCode && r.materialName).length;
  document.getElementById('importPreviewMessage').textContent = `파일: ${pendingImportFileName} / BOM 번호만 기준으로 기존 데이터를 교체합니다. 동일 BOM 번호가 기존 여러 모델에 있으면 연결된 모델과 자재를 모두 교체합니다. 동일 BOM 안의 중복 자재코드 행은 각각 등록합니다. 필수값 누락 행 ${skipped}건은 제외됩니다.`;
  document.getElementById('importPreviewStats').innerHTML = `
    <div class="preview-stat"><strong>${boms.length}</strong><span>업로드 BOM 번호</span></div>
    <div class="preview-stat"><strong>${replaced}</strong><span>기존 BOM 교체</span></div>
    <div class="preview-stat"><strong>${newBoms}</strong><span>신규 BOM</span></div>
    <div class="preview-stat"><strong>${materialCount}</strong><span>등록될 자재 행</span></div>`;
  document.getElementById('importPreviewBody').innerHTML = [...bomGroups.entries()].map(([bom, models]) => {
    const exists = DATA.models.some(m=>String(m.bom)===bom);
    return [...models.values()].map(m=>`<tr><td>${esc(bom)}</td><td>${esc(m.modelCode)}</td><td>${esc(m.modelName)}</td><td>${m.materialRows}</td><td><span class="badge">${exists?'기존 BOM 교체':'신규 등록'}</span></td></tr>`).join('');
  }).join('');
  document.getElementById('applyImportBtn').disabled = false;
  openModal('importPreviewOverlay');
}

function cancelImportPreview() {
  pendingImportRows = null;
  pendingImportFileName = '';
  closeModal('importPreviewOverlay');
}

function getLocalBackups() {
  try { return JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]'); } catch(e) { return []; }
}
function createAutomaticBackup(reason) {
  const backups = getLocalBackups();
  backups.unshift({ id:uid(), createdAt:new Date().toISOString(), reason, data:JSON.parse(JSON.stringify(DATA)) });
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backups.slice(0,3)));
}
function applyImport() {
  if (!pendingImportRows || !pendingImportRows.length) return;
  let originalData = null;
  const btn = document.getElementById('applyImportBtn');
  btn.disabled = true;
  try {
    const rows = pendingImportRows;
    originalData = JSON.parse(JSON.stringify(DATA));
    const incomingBoms = new Set(rows.map(r=>r.bom));
    const replacedBomCount = [...incomingBoms].filter(bom=>DATA.models.some(m=>String(m.bom)===bom)).length;
    createAutomaticBackup('엑셀 업로드 전 자동 백업');

    // BOM 번호만 기준으로 기존 모델 및 연결 자재를 모두 제거
    const removedModelIds = new Set(DATA.models.filter(m=>incomingBoms.has(String(m.bom))).map(m=>m.id));
    DATA.models = DATA.models.filter(m=>!incomingBoms.has(String(m.bom)));
    DATA.materials = DATA.materials.filter(mt=>!removedModelIds.has(mt.modelId));

    // 업로드 파일의 모델코드+BOM 조합은 모델 1건으로 구성하고 자재 행은 중복 포함 원본 그대로 추가
    const modelMap = new Map();
    let addedMaterials = 0;
    rows.forEach(r => {
      const key = r.modelCode + '||' + r.bom;
      let model = modelMap.get(key);
      if (!model) {
        model = { id:uid(), modelCode:r.modelCode, modelName:r.modelName, modelInfo:r.modelInfo, bom:r.bom, note:r.modelNote };
        modelMap.set(key, model);
        DATA.models.push(model);
      } else {
        if (!model.modelName && r.modelName) model.modelName = r.modelName;
        if (!model.modelInfo && r.modelInfo) model.modelInfo = r.modelInfo;
        if (!model.note && r.modelNote) model.note = r.modelNote;
      }
      if (r.materialCode && r.materialName) {
        DATA.materials.push({ id:uid(), modelId:model.id, materialCode:r.materialCode, materialName:r.materialName, unit:r.unit, qty:r.qty, category:r.category, supplier:r.supplier, note:r.materialNote });
        addedMaterials++;
      }
    });
    saveData();
    let history = []; try { history = JSON.parse(localStorage.getItem(IMPORT_HISTORY_KEY) || '[]'); } catch(e) { history = []; }
    history.unshift({ date:new Date().toISOString(), fileName:pendingImportFileName, bomCount:incomingBoms.size, replacedCount:replacedBomCount, modelCount:modelMap.size, materialCount:addedMaterials });
    localStorage.setItem(IMPORT_HISTORY_KEY, JSON.stringify(history.slice(0,30)));
    notifyParentBomChanged();
    const summary = `업로드 완료: BOM ${incomingBoms.size}개 처리, 모델 ${modelMap.size}건 등록, 자재 ${addedMaterials}행 등록`;
    pendingImportRows = null; pendingImportFileName = '';
    closeModal('importPreviewOverlay');
    refreshAll();
    if (currentModelId && !DATA.models.some(m=>m.id===currentModelId)) closeDetail();
    else if (currentModelId) showDetail(currentModelId);
    toast(summary);
  } catch(err) {
    if (originalData) { DATA = originalData; try { saveData(); } catch(saveErr) {} }
    toast('업로드 중 오류가 발생했습니다: ' + err.message, true);
    btn.disabled = false;
  }
}

function downloadBackup() {
  const payload = { exportedAt:new Date().toISOString(), data:DATA };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=`BOM_백업_${new Date().toISOString().slice(0,10)}.json`; a.click();
  URL.revokeObjectURL(url);
  toast('현재 BOM 데이터 백업 파일을 다운로드했습니다.');
}
function openBackupModal() {
  const backups = getLocalBackups();
  const sel = document.getElementById('backupSelect');
  sel.innerHTML = backups.length ? backups.map((b,i)=>`<option value="${esc(b.id)}">${new Date(b.createdAt).toLocaleString('ko-KR')} · ${esc(b.reason)}</option>`).join('') : '<option value="">저장된 자동 백업이 없습니다.</option>';
  openModal('backupOverlay');
}
function restoreSelectedBackup() {
  const id = document.getElementById('backupSelect').value;
  const backup = getLocalBackups().find(b=>b.id===id);
  if (!backup || !backup.data) { toast('복원할 백업이 없습니다.', true); return; }
  const restored = validateBackup(backup.data);
  if (!restored) { toast('백업 파일 형식이 올바르지 않습니다.', true); return; }
  if (!confirm('현재 데이터를 선택한 백업 데이터로 교체하시겠습니까?')) return;
  DATA = restored;
  saveData(); closeModal('backupOverlay'); closeDetail(); refreshAll();
  toast('선택한 백업 데이터로 복원했습니다.');
}

function validateBackup(data) {
  const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
  const validText = (entry, fields) => fields.every(key => entry[key] == null || typeof entry[key] === 'string');
  if (!data || !Array.isArray(data.models) || !Array.isArray(data.materials) ||
      !data.models.every(model => model && validId(model.id) &&
        typeof model.modelCode === 'string' && validText(model, ['modelName', 'modelInfo', 'note']) &&
        ['string', 'number'].includes(typeof model.bom)) ||
      !data.materials.every(material => material && validId(material.id) && validId(material.modelId) &&
        validText(material, ['materialCode', 'materialName', 'unit', 'category', 'supplier', 'note']) &&
        ['string', 'number'].includes(typeof material.qty) && Number.isFinite(Number(material.qty)))) return null;

  const colors = data.highlightedMaterialColors;
  const highlightedMaterialCodes = Array.isArray(data.highlightedMaterialCodes)
    ? data.highlightedMaterialCodes.filter(code => typeof code === 'string') : [];
  return {
    models: data.models,
    materials: data.materials,
    highlightedMaterialCodes,
    highlightedMaterialColors: Object.fromEntries([
      ...highlightedMaterialCodes.map(code => [code, 'red']),
      ...Object.entries(colors ?? {}).filter(([, color]) => color === 'red' || color === 'yellow')
    ])
  };
}

function handleBackupFile(evt) {
  const file = evt.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const restored = validateBackup(parsed?.data ?? parsed);
      if (!restored) throw new Error('백업 파일 형식이 올바르지 않습니다.');
      createAutomaticBackup('외부 백업 복원 전 자동 백업');
      DATA = restored;
      saveData(); closeDetail(); refreshAll(); toast('백업 파일을 복원했습니다.');
    } catch(err) { toast(err.message || '백업 파일을 읽을 수 없습니다.', true); }
    evt.target.value='';
  };
  reader.readAsText(file, 'utf-8');
}
function openImportHistory() {
  let history=[]; try { history=JSON.parse(localStorage.getItem(IMPORT_HISTORY_KEY)||'[]'); } catch(e) {}
  document.getElementById('importHistoryList').innerHTML = history.length ? history.map(h=>`<div class="history-item"><b>${esc(h.fileName||'파일명 없음')}</b><br>${new Date(h.date).toLocaleString('ko-KR')}<br>BOM ${h.bomCount}개 (기존 교체 ${h.replacedCount||0}개) · 모델 ${h.modelCount}건 · 자재 ${h.materialCount}행</div>`).join('') : '<p style="color:var(--ink-muted);font-size:13px;">업로드 이력이 없습니다.</p>';
  openModal('historyOverlay');
}

function exportData() {
  const rows = buildJoinedRows().map(r => ({
    '모델코드': r.model.modelCode,
    '모델명': r.model.modelName,
    '모델정보': r.model.modelInfo,
    'BOM': r.model.bom,
    '자재코드': r.material ? r.material.materialCode : '',
    '자재명': r.material ? r.material.materialName : '',
    '단위': r.material ? r.material.unit : '',
    '소요량': r.material ? r.material.qty : '',
    '자재구분': r.material ? r.material.category : '',
    '공급업체': r.material ? r.material.supplier : '',
    '비고': r.material ? r.material.note : r.model.note,
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BOM');
  XLSX.writeFile(wb, `BOM_내보내기_${new Date().toISOString().slice(0,10)}.xlsx`);
  toast('엑셀 파일로 내보냈습니다.');
}

/* ===================== BOM 비교 ===================== */
function getBomGroups() {
  const groups = new Map();
  DATA.models.forEach(model => {
    const bom = String(model.bom ?? '').trim();
    if (!bom) return;
    if (!groups.has(bom)) groups.set(bom, { bom, models: [], materials: [] });
    groups.get(bom).models.push(model);
  });
  groups.forEach(group => {
    const modelIds = new Set(group.models.map(m => m.id));
    group.materials = DATA.materials.filter(mt => modelIds.has(mt.modelId));
  });
  return [...groups.values()].sort((a,b) => a.bom.localeCompare(b.bom, 'ko', {numeric:true}));
}

function openBomCompare() {
  const groups = getBomGroups();
  const options = '<option value="">BOM 선택</option>' + groups.map(g => {
    const modelNames = [...new Set(g.models.map(m => String(m.modelName || '').trim()).filter(Boolean))];
    const label = modelNames.length ? `${g.bom} · ${modelNames.join(' / ')}` : g.bom;
    return `<option value="${esc(g.bom)}">${esc(label)}</option>`;
  }).join('');
  document.getElementById('compareBomA').innerHTML = options;
  document.getElementById('compareBomB').innerHTML = options;
  document.getElementById('compareBomA').value = '';
  document.getElementById('compareBomB').value = '';
  document.getElementById('compareSearch').value = '';
  document.getElementById('compareDiffOnly').checked = false;
  lastBomComparison = null;
  document.getElementById('compareTools').style.display = 'none';
  document.getElementById('compareSides').style.display = 'none';
  document.getElementById('compareMeta').textContent = `비교 가능한 BOM ${groups.length}개`;
  document.getElementById('compareEmpty').style.display = groups.length ? 'none' : 'block';
  document.getElementById('bomComparePanel').style.display = 'block';
  document.getElementById('bomComparePanel').scrollIntoView({behavior:'smooth', block:'start'});
}

function closeBomCompare() {
  document.getElementById('bomComparePanel').style.display = 'none';
}

function getBomCompareData(bom) {
  const group = getBomGroups().find(g => g.bom === String(bom));
  const models = group ? [...new Set(group.models.map(m => String(m.modelName || '').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')) : [];
  const materials = new Map();
  if (group) group.materials.forEach((mt, index) => {
    const code = String(mt.materialCode || '').trim();
    const key = code || `__NO_CODE__${mt.id || index}`;
    if (!materials.has(key)) materials.set(key, []);
    materials.get(key).push({key, code:code || '(자재코드 없음)', name:String(mt.materialName || '').trim()});
  });
  return {bom:String(bom), models, materials};
}

function runBomComparison() {
  const bomA = document.getElementById('compareBomA').value;
  const bomB = document.getElementById('compareBomB').value;
  if (!bomA || !bomB) { toast('기준 BOM과 비교 BOM을 모두 선택해 주세요.', true); return; }
  if (bomA === bomB) { toast('서로 다른 BOM 번호를 선택해 주세요.', true); return; }
  const A = getBomCompareData(bomA), B = getBomCompareData(bomB);
  const keys = new Set([...A.materials.keys(), ...B.materials.keys()]);
  const rows = [];
  keys.forEach(key => {
    const aItems = A.materials.get(key) || [];
    const bItems = B.materials.get(key) || [];
    const diff = !A.materials.has(key) || !B.materials.has(key);
    const count = Math.max(aItems.length, bItems.length);
    for (let i = 0; i < count; i++) {
      rows.push({key, a:aItems[i] || null, b:bItems[i] || null, diff});
    }
  });
  rows.sort((x,y)=>String((x.a||x.b).code).localeCompare(String((y.a||y.b).code),'ko',{numeric:true}));
  const modelMismatch = JSON.stringify(A.models) !== JSON.stringify(B.models);
  lastBomComparison = {bomA,bomB,A,B,rows,modelMismatch};
  compareHeaderSort = {a:{field:'code', direction:'asc'}, b:{field:'code', direction:'asc'}};
  document.getElementById('compareMeta').textContent = `기준 BOM ${bomA} ↔ 비교 BOM ${bomB} · 모델명 및 자재 존재 여부 비교`;
  document.getElementById('compareTools').style.display = 'flex';
  document.getElementById('compareSides').style.display = 'grid';
  document.getElementById('compareEmpty').style.display = 'none';
  document.getElementById('compareSideBomA').textContent = bomA;
  document.getElementById('compareSideBomB').textContent = bomB;
  renderBomComparison();
}

let compareHeaderSort = {
  a:{field:'code', direction:'asc'},
  b:{field:'code', direction:'asc'}
};
function sortCompareMaterials(side, field) {
  const state = compareHeaderSort[side];
  if (state.field === field) state.direction = state.direction === 'asc' ? 'desc' : 'asc';
  else { state.field = field; state.direction = 'asc'; }
  renderBomComparison();
}
function updateCompareSortIndicators() {
  ['a','b'].forEach(side => {
    ['code','name'].forEach(field => {
      const id = `compare${side.toUpperCase()}Sort${field === 'code' ? 'Code' : 'Name'}Ind`;
      const el = document.getElementById(id);
      if (!el) return;
      const state = compareHeaderSort[side];
      el.textContent = state.field === field ? (state.direction === 'asc' ? ' ▲' : ' ▼') : '';
    });
  });
}

function renderBomComparison() {
  if (!lastBomComparison) return;
  const query = (document.getElementById('compareSearch').value || '').trim().toLowerCase();
  const diffOnly = document.getElementById('compareDiffOnly').checked;
  const {A,B,rows,modelMismatch} = lastBomComparison;
  const modelTextA = A.models.join(' / ') || '모델명 없음';
  const modelTextB = B.models.join(' / ') || '모델명 없음';
  document.getElementById('compareModelA').innerHTML = `<span class="${modelMismatch?'diff-text':''}">${esc(modelTextA)}</span>`;
  document.getElementById('compareModelB').innerHTML = `<span class="${modelMismatch?'diff-text':''}">${esc(modelTextB)}</span>`;
  const filtered = rows.filter(r => {
    const item = r.a || r.b;
    const matches = !query || item.code.toLowerCase().includes(query) || item.name.toLowerCase().includes(query) || A.models.join(' ').toLowerCase().includes(query) || B.models.join(' ').toLowerCase().includes(query);
    return matches && (!diffOnly || r.diff);
  });
  const renderSide = side => {
    const state = compareHeaderSort[side];
    const sideRows = filtered.filter(r => r[side]).sort((x,y) => {
      const a = String(x[side][state.field] || '').toLocaleLowerCase();
      const b = String(y[side][state.field] || '').toLocaleLowerCase();
      const result = a.localeCompare(b, 'ko', {numeric:true, sensitivity:'base'});
      return state.direction === 'desc' ? -result : result;
    });
    const items = sideRows.map(r => {
      const item = r[side];
      return `<div class="compare-material-row ${r.diff?'diff-text':''}"><span>${esc(item.code)}</span><span>${esc(item.name || '-')}</span></div>`;
    }).join('');
    return items || '<div class="compare-no-data">표시할 자재가 없습니다.</div>';
  };
  document.getElementById('compareMaterialsA').innerHTML = renderSide('a');
  document.getElementById('compareMaterialsB').innerHTML = renderSide('b');
  updateCompareSortIndicators();
}

function exportBomComparison() {
  if (!lastBomComparison) { toast('먼저 BOM 비교를 실행해 주세요.', true); return; }
  if (typeof XLSX === 'undefined') { toast('엑셀 기능을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.', true); return; }
  const {A,B,rows,modelMismatch} = lastBomComparison;
  const output = rows.map(r => ({
    '기준 BOM':A.bom, '기준 모델명':A.models.join(' / '), '기준 자재코드':r.a?.code || '', '기준 자재명':r.a?.name || '',
    '비교 BOM':B.bom, '비교 모델명':B.models.join(' / '), '비교 자재코드':r.b?.code || '', '비교 자재명':r.b?.name || '',
    '자재 차이':r.diff?'한쪽에만 존재':'양쪽 존재', '모델명 차이':modelMismatch?'다름':'동일'
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(output), 'BOM비교');
  XLSX.writeFile(wb, `BOM비교_${A.bom}_${B.bom}_${new Date().toISOString().slice(0,10)}.xlsx`);
  toast('BOM 비교 결과를 엑셀로 저장했습니다.');
}

/* ===================== 자재 소진 예측 ===================== */
function localDateTimeValue(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function openDepletion() {
  const panel = document.getElementById('depletionPanel');
  panel.style.display = 'block';
  const dateInput = document.getElementById('depletionDateTime');
  if (!dateInput.value) dateInput.value = localDateTimeValue(new Date());
  panel.scrollIntoView({behavior:'smooth', block:'start'});
}
function closeDepletion() {
  document.getElementById('depletionPanel').style.display = 'none';
}
function findDepletionMaterials() {
  const code = document.getElementById('depletionMaterialCode').value.trim().toLowerCase();
  if (!code) return [];
  return DATA.materials.filter(m => String(m.materialCode || '').trim().toLowerCase() === code);
}
function getSelectedDepletionMaterial(matches) {
  if (!matches.length) return null;
  const choice = document.getElementById('depletionBomChoice').value;
  return matches.find(m => String(m.id) === choice) || matches[0];
}
function updateDepletionMaterialInfo() {
  const matches = findDepletionMaterials();
  const nameInput = document.getElementById('depletionMaterialName');
  const choiceWrap = document.getElementById('depletionBomChoiceWrap');
  const choice = document.getElementById('depletionBomChoice');
  const previousChoice = choice.value;
  if (!matches.length) {
    nameInput.value = '';
    choiceWrap.style.display = 'none';
    choice.innerHTML = '';
    document.getElementById('depletionBomQty').value = '';
    document.getElementById('depletionMaterialInfo').textContent = document.getElementById('depletionMaterialCode').value.trim()
      ? '등록된 자재코드가 없습니다. 자재코드를 확인해 주세요.'
      : '자재코드를 입력하면 등록된 자재명과 BOM 소요량을 자동으로 조회합니다. 소요량은 1,000으로 나누어 계산합니다.';
    document.getElementById('depletionOutput').style.display = 'none';
    return;
  }
  const names = [...new Set(matches.map(m => String(m.materialName || '').trim()).filter(Boolean))];
  nameInput.value = names.join(' / ') || '-';
  if (matches.length > 1) {
    choiceWrap.style.display = 'block';
    choice.innerHTML = matches.map(m => {
      const model = DATA.models.find(x => x.id === m.modelId);
      return `<option value="${esc(m.id)}">${esc(`${model ? model.modelName : '모델 정보 없음'} · BOM ${model ? model.bom : '-'} · 소요량 ${fmtQty(Number(m.qty)/1000)}`)}</option>`;
    }).join('');
    if (matches.some(m => String(m.id) === previousChoice)) choice.value = previousChoice;
  } else {
    choiceWrap.style.display = 'none';
    choice.innerHTML = '';
  }
  const material = getSelectedDepletionMaterial(matches);
  const model = material ? DATA.models.find(x => x.id === material.modelId) : null;
  document.getElementById('depletionBomQty').value = material ? fmtQty(Number(material.qty) / 1000) : '';
  document.getElementById('depletionMaterialInfo').textContent = material
    ? `조회 완료: ${material.materialCode} / ${material.materialName || '-'} · 모델: ${model ? model.modelName : '모델 정보 없음'} · BOM: ${model ? model.bom : '-'} · 계산용 소요량: ${fmtQty(Number(material.qty)/1000)}${matches.length > 1 ? ` · 동일 코드 ${matches.length}건 중 선택` : ''}`
    : '등록된 자재코드가 없습니다.';
  document.getElementById('depletionOutput').style.display = 'none';
}
function calculateDepletion() {
  const matches = findDepletionMaterials();
  const material = getSelectedDepletionMaterial(matches);
  const stock = Number(document.getElementById('depletionStock').value);
  const dailyTarget = Number(document.getElementById('depletionDailyTarget').value);
  const multiplier = Number(document.getElementById('depletionMultiplier').value);
  const dateValue = document.getElementById('depletionDateTime').value;
  const start = dateValue ? new Date(dateValue) : null;
  if (!material) { toast('등록된 자재코드를 입력해 주세요.', true); return; }
  if (document.getElementById('depletionStock').value === '' || !Number.isFinite(stock) || stock < 0) { toast('현재 잔량을 0 이상으로 입력해 주세요.', true); return; }
  if (!dateValue || !start || Number.isNaN(start.getTime())) { toast('현재 날짜와 시간을 입력해 주세요.', true); return; }
  if (document.getElementById('depletionDailyTarget').value === '' || !Number.isFinite(dailyTarget) || dailyTarget <= 0) { toast('일 목표 수량을 0보다 크게 입력해 주세요.', true); return; }
  const bomQtyInput = Number(material.qty);
  if (!Number.isFinite(bomQtyInput) || bomQtyInput < 0) { toast('선택한 BOM 소요량이 올바르지 않습니다.', true); return; }
  const actualQtyPerProduct = bomQtyInput / 1000;
  const dailyConsumption = actualQtyPerProduct * multiplier * dailyTarget;
  if (dailyConsumption <= 0) { toast('계산용 일일 자재 사용량이 0입니다. BOM 소요량을 확인해 주세요.', true); return; }
  const remainingDays = stock / dailyConsumption;
  const remainingHours = remainingDays * 24;
  const depletionDate = new Date(start.getTime() + remainingHours * 60 * 60 * 1000);
  const pad = n => String(n).padStart(2, '0');
  const formatted = `${depletionDate.getFullYear()}/${pad(depletionDate.getMonth()+1)}/${pad(depletionDate.getDate())} ${pad(depletionDate.getHours())}:${pad(depletionDate.getMinutes())}`;
  const totalMinutes = Math.max(0, Math.round(remainingHours * 60));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const duration = `${days}일 ${hours}시간 ${minutes}분`;
  const hourlyUse = dailyConsumption / 24;
  document.getElementById('depletionAt').textContent = formatted;
  document.getElementById('depletionDuration').textContent = duration;
  document.getElementById('depletionHourlyUse').textContent = fmtQty(hourlyUse);
  document.getElementById('depletionCalculationDetail').textContent = `계산 기준: 제품 1개당 BOM 소요량 ${fmtQty(actualQtyPerProduct)} · 일일 사용량 ${fmtQty(actualQtyPerProduct)} × ${multiplier} × ${fmtQty(dailyTarget)} = ${fmtQty(dailyConsumption)} · 하루 24시간 연속 생산 기준`;
  document.getElementById('depletionOutput').style.display = 'block';
}
function resetDepletion() {
  ['depletionMaterialCode','depletionMaterialName','depletionStock','depletionDailyTarget','depletionBomQty'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('depletionBomChoiceWrap').style.display = 'none';
  document.getElementById('depletionBomChoice').innerHTML = '';
  document.getElementById('depletionMaterialInfo').textContent = '자재코드를 입력하면 등록된 자재명과 BOM 소요량을 자동으로 조회합니다. 소요량은 1,000으로 나누어 계산합니다.';
  document.getElementById('depletionMultiplier').value = '1';
  document.getElementById('depletionDateTime').value = localDateTimeValue(new Date());
  updateDepletionMaterialInfo();
}

/* ===================== 새로고침 ===================== */
function refreshAll() {
  refreshDashboard();
  doSearch();
  if (document.getElementById('depletionPanel').style.display === 'block') updateDepletionMaterialInfo();
}

/* 검색창 엔터키 → 검색 실행 */
document.querySelectorAll('.search-input').forEach(el => {
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
});

/* 초기 렌더 */
applyTheme(getSavedTheme());
updateSortHeaders();
refreshAll();


bindToolActions({
  addMaterial: () => openMaterialModal(),
  addMaterialForCurrentModel: () => openMaterialModal(null, currentModelId),
  applyImport: () => applyImport(),
  calculateDepletion: () => calculateDepletion(),
  cancelImportPreview: () => cancelImportPreview(),
  checkConfirmTypeMatch: () => checkConfirmTypeMatch(),
  chooseBackupFile: () => document.getElementById('backupFile').click(),
  closeBomCompare: () => closeBomCompare(),
  closeDepletion: () => closeDepletion(),
  closeDetail: () => closeDetail(),
  closeModal: (event, element, args) => closeModal(args[0]),
  confirmDeleteAllModels: () => confirmDeleteAllModels(),
  confirmDeleteMaterial: (event, element, args) => confirmDeleteMaterial(args[0]),
  confirmDeleteSelectedMaterials: () => confirmDeleteSelectedMaterials(),
  deleteCurrentModel: () => confirmDeleteModel(currentModelId),
  doSearch: () => doSearch(),
  downloadBackup: () => downloadBackup(),
  editCurrentModel: () => openModelModal(currentModelId),
  exportBomComparison: () => exportBomComparison(),
  exportData: () => exportData(),
  handleBackupFile: (event) => handleBackupFile(event),
  handleImportFile: (event) => handleImportFile(event),
  openBackupModal: () => openBackupModal(),
  openBomCompare: () => openBomCompare(),
  openBomModal: () => openBomModal(),
  openDepletion: () => openDepletion(),
  openImportHistory: () => openImportHistory(),
  openMaterialModal: (event, element, args) => openMaterialModal(args[0]),
  openModelModal: () => openModelModal(),
  prefillFromExistingModel: () => prefillFromExistingModel(),
  renderBomComparison: () => renderBomComparison(),
  renderDetailMaterials: () => renderDetailMaterials(),
  resetDepletion: () => resetDepletion(),
  resetSearch: () => resetSearch(),
  restoreSelectedBackup: () => restoreSelectedBackup(),
  runBomComparison: () => runBomComparison(),
  saveBom: () => saveBom(),
  saveMaterial: () => saveMaterial(),
  saveModel: () => saveModel(),
  setMaterialHighlight: (event, element, args) => setMaterialHighlight(args[0], args[1]),
  setSort: (event, element, args) => setSort(args[0]),
  showDetail: (event, element, args) => showDetail(args[0]),
  sortCompareMaterials: (event, element, args) => sortCompareMaterials(args[0], args[1]),
  sortDetailMaterials: (event, element, args) => sortDetailMaterials(args[0]),
  toggleAllMaterials: (event, element) => toggleAllMaterials(element.checked),
  toggleTheme: () => toggleTheme(),
  triggerImport: () => triggerImport(),
  updateDepletionMaterialInfo: () => updateDepletionMaterialInfo(),
  updateMaterialDeleteButton: () => updateMaterialDeleteButton(),
});
