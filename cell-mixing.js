let resultDataStore = [];
let remainStocksStore = [];

const defaultSampleData = [
    { eff: 23.20, qty: 10000 },
    { eff: 23.30, qty: 10000 },
    { eff: 23.40, qty: 10000 },
    { eff: 23.50, qty: 10000 },
    { eff: 23.60, qty: 10000 },
    { eff: 23.70, qty: 100000 },
    { eff: 23.80, qty: 100000 },
    { eff: 23.90, qty: 100000 },
    { eff: 24.00, qty: 100000 }
];

function initialize() {
    loadConfig();
    loadInputData();
    setupPasteEvent();
    setupCopyEvents();

    for (const id of ['minEff', 'maxEff', 'singleEff', 'cellsPerModule']) {
        document.getElementById(id).addEventListener('input', saveConfig);
    }
    for (const id of ['ratioOption', 'matchOption']) {
        document.getElementById(id).addEventListener('change', saveConfig);
    }

    document.getElementById('addRowButton').addEventListener('click', () => addRow());
    document.getElementById('deleteSelectedRowsButton').addEventListener('click', deleteSelectedRows);
    document.getElementById('resetDataButton').addEventListener('click', resetData);
    document.getElementById('runOptimizationButton').addEventListener('click', runOptimization);
    document.getElementById('downloadCsvButton').addEventListener('click', downloadCSV);
    document.getElementById('selectAll').addEventListener('change', event => toggleSelectAll(event.currentTarget));

    const tableBody = document.getElementById('inputTableBody');
    tableBody.addEventListener('input', event => {
        if (event.target.matches('.eff-input, .qty-input')) updateSummaryCards();
    });
    tableBody.addEventListener('click', event => {
        const button = event.target.closest('.delete-row');
        if (!button) return;
        button.closest('tr').remove();
        updateSummaryCards();
    });
}

let _isReloadingFromCloud = false;
function notifyParentMixingChanged() {
    if (_isReloadingFromCloud) return;
    if (window.parent && window.parent !== window) {
        try { window.parent.postMessage({ type: 'qworkflow-tool-data-changed', toolKey: 'tool_cell_mixing' }, '*'); } catch (e) {}
    }
}

// 데이터 및 설정 저장/복원 로직
function saveConfig() {
    const config = {
        minEff: document.getElementById('minEff').value,
        maxEff: document.getElementById('maxEff').value,
        singleEff: document.getElementById('singleEff').value,
        cellsPerModule: document.getElementById('cellsPerModule').value,
        ratioOption: document.getElementById('ratioOption').value,
        matchOption: document.getElementById('matchOption').value
    };
    localStorage.setItem('cellMixing_config', JSON.stringify(config));
    notifyParentMixingChanged();
}

function loadConfig() {
    const saved = localStorage.getItem('cellMixing_config');
    if (saved) {
        try {
            const config = JSON.parse(saved);
            if (config.minEff !== undefined) document.getElementById('minEff').value = config.minEff;
            if (config.maxEff !== undefined) document.getElementById('maxEff').value = config.maxEff;
            if (config.singleEff !== undefined) document.getElementById('singleEff').value = config.singleEff;
            if (config.cellsPerModule !== undefined) document.getElementById('cellsPerModule').value = config.cellsPerModule;
            if (config.ratioOption !== undefined) document.getElementById('ratioOption').value = config.ratioOption;
            if (config.matchOption !== undefined) document.getElementById('matchOption').value = config.matchOption;
        } catch(e) {}
    }
}

function saveInputData() {
    const rows = document.querySelectorAll('#inputTableBody tr');
    const data = [];
    rows.forEach(row => {
        const effVal = row.querySelector('.eff-input').value;
        const qtyVal = row.querySelector('.qty-input').value;
        if (effVal !== '' || qtyVal !== '') {
            data.push({ eff: effVal, qty: qtyVal });
        }
    });
    localStorage.setItem('cellMixing_inputs', JSON.stringify(data));
    notifyParentMixingChanged();
}

function loadInputData() {
    const saved = localStorage.getItem('cellMixing_inputs');
    document.getElementById('inputTableBody').innerHTML = '';

    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (Array.isArray(data) && data.length > 0) {
                data.forEach(d => addRow(d.eff, d.qty, false));
                updateSummaryCards();
                return;
            }
        } catch(e) {}
    }

    // 저장된 데이터가 없는 경우 기본 샘플 로드
    defaultSampleData.forEach(d => addRow(d.eff, d.qty, false));
    updateSummaryCards();
}

function addRow(eff = '', qty = '', autoSave = true) {
    const tbody = document.getElementById('inputTableBody');
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-800/50 transition-colors';
    tr.innerHTML = `
        <td class="p-3 text-center"><input type="checkbox" class="row-checkbox"></td>
        <td class="p-2"><input type="number" step="0.01" placeholder="예: 23.5" class="eff-input w-full bg-brand-bg border border-brand-border rounded px-2 py-1 text-white focus:outline-none focus:border-brand-accent"></td>
        <td class="p-2"><input type="number" placeholder="예: 10000" class="qty-input w-full bg-brand-bg border border-brand-border rounded px-2 py-1 text-white focus:outline-none focus:border-brand-accent"></td>
        <td class="p-3 text-center"><button type="button" class="delete-row text-rose-400 hover:text-rose-300 text-xs">삭제</button></td>
    `;
    tr.querySelector('.eff-input').value = eff;
    tr.querySelector('.qty-input').value = qty;
    tbody.appendChild(tr);
    if (autoSave) updateSummaryCards();
}

function deleteSelectedRows() {
    const checkboxes = document.querySelectorAll('.row-checkbox:checked');
    checkboxes.forEach(cb => cb.closest('tr').remove());
    document.getElementById('selectAll').checked = false;
    updateSummaryCards();
}

function toggleSelectAll(master) {
    const checkboxes = document.querySelectorAll('.row-checkbox');
    checkboxes.forEach(cb => cb.checked = master.checked);
}

function resetData() {
    if (confirm('입력된 모든 셀 데이터와 연산 결과가 초기화됩니다. 계속하시겠습니까?')) {
        document.getElementById('inputTableBody').innerHTML = '';
        document.getElementById('resultTableBody').innerHTML = `<tr><td colspan="9" class="p-6 text-center text-slate-500">데이터 입력 후 [▶ 최적화 실행] 버튼을 클릭하세요.</td></tr>`;
        document.getElementById('remainTableBody').innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-500">최적화 실행 시 잔량 현황이 표시됩니다.</td></tr>`;
        resultDataStore = [];
        remainStocksStore = [];
        localStorage.removeItem('cellMixing_inputs');
        updateSummaryCards();
    }
}

function getInputs() {
    const rows = document.querySelectorAll('#inputTableBody tr');
    const list = [];
    rows.forEach(row => {
        const eff = parseFloat(row.querySelector('.eff-input').value);
        const qty = parseInt(row.querySelector('.qty-input').value, 10);
        if (!isNaN(eff) && !isNaN(qty) && qty > 0) {
            list.push({ eff, qty });
        }
    });
    return list;
}

function updateSummaryCards() {
    saveInputData();
    const inputs = getInputs();
    const totalQty = Math.floor(inputs.reduce((acc, cur) => acc + cur.qty, 0));

    document.getElementById('cardInputCount').innerHTML = `${inputs.length} <span class="text-base font-normal text-slate-400">개</span>`;
    document.getElementById('cardTotalQty').innerHTML = `${totalQty.toLocaleString()} <span class="text-base font-normal text-slate-400">개</span>`;

    let prodQty = 0;
    if (resultDataStore.length > 0) {
        prodQty = Math.floor(resultDataStore.reduce((acc, cur) => acc + cur.totalQty, 0));
    }
    const remainQty = Math.floor(totalQty - prodQty);

    if (resultDataStore.length === 0) {
        document.getElementById('cardProdQty').innerHTML = `0 <span class="text-base font-normal text-slate-400">개</span>`;
        document.getElementById('cardRemainQty').innerHTML = `${totalQty.toLocaleString()} <span class="text-base font-normal text-slate-400">개</span>`;
    }

    document.getElementById('summaryTotal').innerText = totalQty.toLocaleString();
    document.getElementById('summaryProd').innerText = prodQty.toLocaleString();
    document.getElementById('summaryRemain').innerText = remainQty.toLocaleString();
}

function setupPasteEvent() {
    const container = document.getElementById('tableContainer');
    container.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasteData = (e.clipboardData || window.clipboardData).getData('text');
        if (!pasteData) return;

        const lines = pasteData.trim().split(/\r\n|\n|\r/);
        lines.forEach(line => {
            const cols = line.split('\t');
            if (cols.length >= 2) {
                const eff = parseFloat(cols[0].replace(/[^0-9.]/g, ''));
                const qty = parseInt(cols[1].replace(/[^0-9]/g, ''), 10);
                if (!isNaN(eff) && !isNaN(qty)) {
                    addRow(eff, qty, false);
                }
            }
        });
        updateSummaryCards();
    });
}

function setupCopyEvents() {
    const bindTableCopy = (containerId, tableId) => {
        const container = document.getElementById(containerId);
        container.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
                const table = document.getElementById(tableId);
                if (!table) return;

                let textData = '';
                const rows = table.querySelectorAll('tr');

                rows.forEach(row => {
                    const cells = row.querySelectorAll('th, td');
                    const rowText = Array.from(cells).map(cell => cell.innerText.trim()).join('\t');
                    if (rowText.length > 0) {
                        textData += rowText + '\n';
                    }
                });

                if (textData.trim()) {
                    e.preventDefault();
                    navigator.clipboard.writeText(textData.trim()).then(() => {
                        alert('표 전체 내용이 클립보드에 복사되었습니다. (엑셀에 붙여넣기 가능)');
                    });
                }
            }
        });
    };

    bindTableCopy('resultTableContainer', 'resultTable');
    bindTableCopy('remainTableContainer', 'remainTable');
}

function runOptimization() {
    const inputs = getInputs();
    if (inputs.length === 0) {
        alert('효율 및 수량 데이터를 입력해 주세요.');
        return;
    }
    if (typeof solver === 'undefined') {
        alert('LP 솔버 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.');
        return;
    }

    const minEff = parseFloat(document.getElementById('minEff').value);
    const maxEff = parseFloat(document.getElementById('maxEff').value);
    const singleEff = parseFloat(document.getElementById('singleEff').value);
    const cellsPerMod = parseInt(document.getElementById('cellsPerModule').value, 10) || 78;
    const ratioOption = document.getElementById('ratioOption').value;
    const matchOption = document.getElementById('matchOption').value;

    const stockMap = {};
    inputs.forEach(item => {
        stockMap[item.eff] = (stockMap[item.eff] || 0) + item.qty;
    });

    let stocks = Object.keys(stockMap).map(e => ({ eff: parseFloat(e), initialQty: stockMap[e], qty: stockMap[e] }));
    const results = [];

    // 1단계: 지정한 '단일 투입 기준 효율'과 정확히 일치하는 셀 단독 투입
    stocks.forEach(item => {
        if (Math.abs(item.eff - singleEff) < 0.0001 && item.qty > 0) {
            const usedQty = Math.floor(item.qty);
            results.push({
                type: '단독 투입',
                highEffStr: item.eff.toFixed(2) + '%',
                highQty: usedQty,
                lowEffStr: '-',
                lowQty: 0,
                ratioStr: '단독',
                mixEff: item.eff,
                totalQty: usedQty,
                modules: Math.floor(usedQty / cellsPerMod)
            });
            item.qty = 0;
        }
    });

    // 비율 리스트 구성 (고:저)
    let baseRatios = [];
    if (ratioOption === 'high_base') {
        baseRatios = [
            { rHigh: 1, rLow: 1, label: '1:1' },
            { rHigh: 1, rLow: 2, label: '1:2' },
            { rHigh: 1, rLow: 3, label: '1:3' },
            { rHigh: 1, rLow: 4, label: '1:4' },
            { rHigh: 1, rLow: 5, label: '1:5' }
        ];
    } else if (ratioOption === 'low_base') {
        baseRatios = [
            { rHigh: 1, rLow: 1, label: '1:1' },
            { rHigh: 2, rLow: 1, label: '2:1' },
            { rHigh: 3, rLow: 1, label: '3:1' },
            { rHigh: 4, rLow: 1, label: '4:1' },
            { rHigh: 5, rLow: 1, label: '5:1' }
        ];
    } else {
        baseRatios = [
            { rHigh: 1, rLow: 1, label: '1:1' },
            { rHigh: 2, rLow: 1, label: '2:1' },
            { rHigh: 3, rLow: 1, label: '3:1' },
            { rHigh: 4, rLow: 1, label: '4:1' },
            { rHigh: 5, rLow: 1, label: '5:1' },
            { rHigh: 1, rLow: 2, label: '1:2' },
            { rHigh: 1, rLow: 3, label: '1:3' },
            { rHigh: 1, rLow: 4, label: '1:4' },
            { rHigh: 1, rLow: 5, label: '1:5' }
        ];
    }

    // ============================================================
    // 2단계: 선형계획법(LP) 기반 전역 최적 혼합
    // 기존 그리디(순차 매칭) 방식 대신, 가능한 모든 (효율쌍 × 비율)
    // 조합을 변수로 하는 LP 모델을 세워 "총 투입 가능 수량 최대화"를
    // 한 번에 계산합니다. → 순서에 따라 결과가 달라지던 문제 해소,
    // 항상 이론상 최대 투입량(전역 최적해)을 보장합니다.
    // (javascript-lp-solver, Dantzig 심플렉스 기반)
    // ============================================================
    let remainStocks = stocks.filter(s => s.qty > 0);

    if (remainStocks.length >= 2) {
        const effs = remainStocks.map(s => s.eff);
        const globalMaxEff = Math.max(...effs);
        const globalMinEff = Math.min(...effs);
        // 그리디 버전의 '저효율/고효율 소진 우선' 옵션을 재현하기 위한
        // 미세 가중치. 주 목적(총 투입량 최대화)의 결과를 절대
        // 역전시키지 않을 만큼 작은 값(EPS)만 부여해 동점 상황에서만
        // 우선순위가 반영되도록 함.
        const EPS = 1e-6;

        const variables = {};
        const constraints = {};
        remainStocks.forEach((s, idx) => {
            s._id = idx;
            constraints['c' + idx] = { max: s.qty }; // 각 효율별 보유량 = 공급 제약
        });

        for (let i = 0; i < remainStocks.length; i++) {
            for (let j = i + 1; j < remainStocks.length; j++) {
                const a = remainStocks[i], b = remainStocks[j];
                if (a.eff === b.eff) continue;
                const low = a.eff < b.eff ? a : b;
                const high = a.eff < b.eff ? b : a;

                baseRatios.forEach((r, k) => {
                    const mixEff = ((high.eff * r.rHigh) + (low.eff * r.rLow)) / (r.rHigh + r.rLow);
                    const feasible = (matchOption === 'max_stock')
                        ? (mixEff >= minEff - 0.0001)
                        : (mixEff >= minEff - 0.0001 && mixEff <= maxEff + 0.0001);
                    if (!feasible) return;

                    let prio = 0;
                    if (matchOption === 'low_first') {
                        prio = (globalMaxEff - low.eff) * r.rLow + (globalMaxEff - high.eff) * r.rHigh;
                    } else if (matchOption === 'high_first') {
                        prio = (high.eff - globalMinEff) * r.rHigh + (low.eff - globalMinEff) * r.rLow;
                    }

                    // 변수 v{i}_{j}_{k} = 해당 효율쌍(i,j)을 비율 k로 섞는
                    // "배치(batch)" 개수. 실제 투입량 = 배치 × 비율
                    const varName = 'v' + i + '_' + j + '_' + k;
                    const v = { obj: (r.rHigh + r.rLow) + EPS * prio };
                    v['c' + low._id] = r.rLow;
                    v['c' + high._id] = r.rHigh;
                    variables[varName] = v;
                });
            }
        }

        if (Object.keys(variables).length > 0) {
            const model = {
                optimize: 'obj',
                opType: 'max',
                constraints: constraints,
                variables: variables
            };
            const solution = solver.Solve(model);

            Object.keys(variables).forEach(varName => {
                const batches = Math.floor((solution[varName] || 0) + 1e-6);
                if (batches <= 0) return;
                const parts = varName.substring(1).split('_');
                const i = parseInt(parts[0], 10), j = parseInt(parts[1], 10), k = parseInt(parts[2], 10);
                const a = remainStocks[i], b = remainStocks[j], r = baseRatios[k];
                const low = a.eff < b.eff ? a : b;
                const high = a.eff < b.eff ? b : a;

                const usedLow = batches * r.rLow;
                const usedHigh = batches * r.rHigh;
                if (usedLow > low.qty || usedHigh > high.qty) return; // 안전장치(중복 소진 방지)
                const totalUsed = usedLow + usedHigh;
                const actualMixEff = ((low.eff * usedLow) + (high.eff * usedHigh)) / totalUsed;

                results.push({
                    type: `혼합 (${r.label})`,
                    highEffStr: high.eff.toFixed(2) + '%',
                    highQty: usedHigh,
                    lowEffStr: low.eff.toFixed(2) + '%',
                    lowQty: usedLow,
                    ratioStr: r.label,
                    mixEff: actualMixEff,
                    totalQty: totalUsed,
                    modules: Math.floor(totalUsed / cellsPerMod)
                });

                low.qty -= usedLow;
                high.qty -= usedHigh;
            });
        }
    }

    resultDataStore = results;
    remainStocksStore = stocks.sort((a, b) => a.eff - b.eff);
    renderResults();
}

function renderResults() {
    const tbody = document.getElementById('resultTableBody');
    tbody.innerHTML = '';

    if (resultDataStore.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-slate-500">조건을 만족하는 최적 배합을 찾지 못했거나 입력 수량이 부족합니다.</td></tr>`;
        renderRemainTable();
        updateSummaryCards();
        return;
    }

    let totalProdQty = 0;

    resultDataStore.forEach(res => {
        totalProdQty += res.totalQty;
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/50 transition-colors border-b border-brand-border';
        tr.innerHTML = `
            <td class="p-3.5 font-bold text-white">${res.type}</td>
            <td class="p-3.5 text-slate-200">${res.highEffStr}</td>
            <td class="p-3.5 text-slate-200">${res.highQty.toLocaleString()}</td>
            <td class="p-3.5 text-slate-200">${res.lowEffStr}</td>
            <td class="p-3.5 text-slate-200">${res.lowQty > 0 ? res.lowQty.toLocaleString() : '-'}</td>
            <td class="p-3.5 text-slate-300">${res.ratioStr}</td>
            <td class="p-3.5 font-bold text-brand-accent">${res.mixEff.toFixed(2)}%</td>
            <td class="p-3.5 font-bold text-white">${res.totalQty.toLocaleString()}</td>
            <td class="p-3.5 font-bold text-white">${res.modules.toLocaleString()}</td>
        `;
        tbody.appendChild(tr);
    });

    const inputs = getInputs();
    const grandTotal = Math.floor(inputs.reduce((acc, cur) => acc + cur.qty, 0));
    const remain = grandTotal - Math.floor(totalProdQty);

    document.getElementById('cardProdQty').innerHTML = `${Math.floor(totalProdQty).toLocaleString()} <span class="text-base font-normal text-slate-400">개</span>`;
    document.getElementById('cardRemainQty').innerHTML = `${remain.toLocaleString()} <span class="text-base font-normal text-slate-400">개</span>`;

    renderRemainTable();
    updateSummaryCards();
}

function renderRemainTable() {
    const tbody = document.getElementById('remainTableBody');
    tbody.innerHTML = '';

    if (remainStocksStore.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-500">잔량 데이터가 없습니다.</td></tr>`;
        return;
    }

    remainStocksStore.forEach(s => {
        const used = Math.floor(s.initialQty - s.qty);
        const remainQty = Math.floor(s.qty);
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/50 transition-colors border-b border-brand-border';
        tr.innerHTML = `
            <td class="p-3 font-semibold text-white">${s.eff.toFixed(2)}%</td>
            <td class="p-3 text-slate-300">${s.initialQty.toLocaleString()}</td>
            <td class="p-3 text-slate-300">${used.toLocaleString()}</td>
            <td class="p-3 font-bold text-brand-accent">${remainQty.toLocaleString()}</td>
        `;
        tbody.appendChild(tr);
    });
}

function downloadCSV() {
    if (resultDataStore.length === 0) {
        alert('다운로드할 결과 데이터가 없습니다.');
        return;
    }

    let csv = '\uFEFF';
    csv += '[최적화 매칭 결과]\n';
    csv += '구분/유형,고효율(%),고효율 수량,저효율(%),저효율 수량,혼합 비율(고:저),혼합 효율(%),총 투입수,모듈수\n';

    resultDataStore.forEach(r => {
        csv += `"${r.type}","${r.highEffStr}","${r.highQty}","${r.lowEffStr}","${r.lowQty > 0 ? r.lowQty : '-'}","${r.ratioStr}",${r.mixEff.toFixed(2)},${r.totalQty},${r.modules}\n`;
    });

    csv += '\n[잔량 Cell 현황]\n';
    csv += '효율(%),초기 수량,사용 수량,잔여 수량\n';
    remainStocksStore.forEach(s => {
        const remainQty = Math.floor(s.qty);
        const usedQty = Math.floor(s.initialQty - remainQty);
        csv += `${s.eff.toFixed(2)},${s.initialQty},${usedQty},${remainQty}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Cell_Mixing_Result_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin || event.source !== window.parent || !event.data) return;
    if (event.data.type === 'qworkflow-theme') {
        document.documentElement.setAttribute('data-theme', event.data.theme === 'dark' ? 'dark' : 'light');
    } else if (event.data.type === 'qworkflow-tool-data-reload' && event.data.toolKey === 'tool_cell_mixing') {
        _isReloadingFromCloud = true;
        try {
            loadConfig();
            loadInputData();
        } finally {
            _isReloadingFromCloud = false;
        }
    }
});

initialize();
