const STORAGE_KEY = "MOD_OPS_ORDER_NOTICE_V2";

const DEFAULT_BENTO_LAYOUTS = {
  order: {
    order: ["tile-headers", "tile-form", "tile-preview", "tile-list"],
    tiles: {
      "tile-headers": { cols: 12, minHeight: 0, rowSpan: 1 },
      "tile-form": { cols: 7, minHeight: 0, rowSpan: 1 },
      "tile-preview": { cols: 5, minHeight: 0, rowSpan: 2 },
      "tile-list": { cols: 7, minHeight: 0, rowSpan: 1 }
    }
  },
  master: {
    order: ["tile-master-form", "tile-master-list"],
    tiles: {
      "tile-master-form": { cols: 12, minHeight: 0, rowSpan: 1 },
      "tile-master-list": { cols: 12, minHeight: 0, rowSpan: 1 }
    }
  },
  notice: {
    order: ["tile-notice-header", "tile-notice-mixing", "tile-notice-change", "tile-notice-transition"],
    tiles: {
      "tile-notice-header": { cols: 5, minHeight: 0, rowSpan: 1 },
      "tile-notice-mixing": { cols: 7, minHeight: 0, rowSpan: 1 },
      "tile-notice-change": { cols: 6, minHeight: 0, rowSpan: 1 },
      "tile-notice-transition": { cols: 6, minHeight: 0, rowSpan: 1 }
    }
  }
};

const DEFAULT_STATE = {
  theme: "light",
  sidebarCollapsed: false,
  layoutLocked: true,
  brandTitle: "MOD-OPS",
  brandSub: "생산오더 · MES 비고 · 공지 자동화",
  writerName: "모듈생산팀 임현수",
  noticeDate: getTodayLocalDateStr(),
  bomRef: "ZPPGTE0320(SAP)",
  noticeFontFamily: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
  bentoLayouts: structuredClone(DEFAULT_BENTO_LAYOUTS),
  headerNotice: [
    "모듈 C, Z급 모두 라벨에 원산지 표기 必",
    "국내향은 C급 모듈에 A급 라벨 부착",
    "",
    "Tongwei A/B/C Color 믹싱 불가 (A는 light blue / B 는 blue / C 는 Dark blue)",
    "Aiko A+B Color 믹싱 가능 / B+C Color 믹싱 가능 (A+C 믹싱 불가)",
    "JIETAI, JTPV HEP D/B/LB Color 믹싱 불가",
    "내부셀 A1+A2 믹싱 가능 (A1/A2+UL 믹싱 불가)",
    "",
    "셀 현장 투입 전 공손/클리빙 공손/원손으로 인해 고효율 셀 잔여 시 단독 투입 진행",
    "셀 현장 투입 전 공손/클리빙 공손/원손으로 인해 저효율 셀 잔여 시 고효율 셀 추가 요청"
  ].join("\n"),
  mixingPresets: ["단독", "1:1", "2:1", "3:1", "4:1", "5:1"],
  changePresets: [
    "셀 Color 변경",
    "셀 효율 변경",
    "셀 Color 및 효율 변경",
    "셀 Mixing 비율 변경",
    "변경점 없음"
  ],
  transitionPresets: [
    "셀 소진 후 오더 변경 ({현재오더} -> )",
    "시 기준 오더 변경 ({현재오더} -> )"
  ],
  materials: [
    {
      code: "MD08G0209-011",
      bom: "4832",
      prodSize: "156HC",
      cellSize: "M10R",
      bbSpec: "16BB",
      vendor: "JTPV",
      cellType1: "HEP",
      cellType2: "TOPCon",
      prodInfo: "국내향 2등급"
    },
    {
      code: "MD08G0209-013",
      bom: "4835",
      prodSize: "156HC",
      cellSize: "M10R",
      bbSpec: "16BB",
      vendor: "JTPV",
      cellType1: "HEP",
      cellType2: "TOPCon",
      prodInfo: "국내향 2등급"
    },
    {
      code: "MD06G1103-088",
      bom: "4839",
      prodSize: "156HC",
      cellSize: "M10",
      bbSpec: "12BB",
      vendor: "Aiko",
      cellType1: "Full Cell",
      cellType2: "PERC",
      prodInfo: "해외향 앙골라 Sunafrica"
    }
  ],
  orders: [
    {
      id: "ord-1",
      seq: 1,
      line: "J1",
      orderNo: "5100078751",
      materialCode: "MD06G1103-088",
      bom: "4839",
      efficiency: "23.4%+23.2%",
      mixing: "4:1",
      color: "B",
      summaryTitle: "앙골라 Sunafrica",
      changePoint: "",
      transitionText: "12/1 8시 기준 오더 변경 (5100078751 -> 5100078770)",
      extra: "",
      status: "현재 오더"
    },
    {
      id: "ord-2",
      seq: 2,
      line: "J1",
      orderNo: "5100078770",
      materialCode: "MD06G1103-088",
      bom: "4839",
      efficiency: "23.4%+23.2%",
      mixing: "4:1",
      color: "B",
      summaryTitle: "앙골라 Sunafrica 12월 시작 오더",
      changePoint: "없음",
      transitionText: "",
      extra: "",
      status: "생성 오더"
    },
    {
      id: "ord-3",
      seq: 1,
      line: "J3",
      orderNo: "5100078754",
      materialCode: "MD08G0209-011",
      bom: "4832",
      efficiency: "25.8%",
      mixing: "단독",
      color: "B",
      summaryTitle: "",
      changePoint: "변경점 없음",
      transitionText: "11/28 8시 기준 오더 변경 (5100078754 -> 5100078755)",
      extra: "",
      status: "현재 오더"
    },
    {
      id: "ord-4",
      seq: 2,
      line: "J3",
      orderNo: "5100078755",
      materialCode: "MD08G0209-011",
      bom: "4832",
      efficiency: "25.8%",
      mixing: "단독",
      color: "B",
      summaryTitle: "650W 10쏘팅 변경 오더 (11/28 토요일 8시 변경)",
      changePoint: "645W 15쏘팅 -> 650W 10쏘팅",
      transitionText: "셀 소진 후 오더 변경 (5100078755 -> 5100078768)",
      extra: "",
      status: "생성 오더"
    },
    {
      id: "ord-5",
      seq: 3,
      line: "J3",
      orderNo: "5100078768",
      materialCode: "MD08G0209-011",
      bom: "4832",
      efficiency: "25.8%",
      mixing: "단독",
      color: "L",
      summaryTitle: "",
      changePoint: "셀 Color 변경",
      transitionText: "셀 소진 후 오더 변경 (5100078768 -> 5100078766)",
      extra: "",
      status: "생성 오더"
    }
  ],
  lineNotices: {
    J1: { headerTitle: "J1(M10 12BB 156HC PERC 앙골라 Sunafrica)" },
    J2: { headerTitle: "J2(M10R 16BB 156HC TOPCon 국내향 2등급)" },
    J3: { headerTitle: "J3(M10R 16BB 156HC TOPCon 국내향 2등급)" }
  }
};

let state = loadState();
let editingOrderId = null;
let selectedLineFilter = "ALL";
let selectedTransitionTemplate = "";
let validationMap = {};
let hasManualNoticeEdits = false;

function getTodayLocalDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);

    const mergedLayouts = structuredClone(DEFAULT_BENTO_LAYOUTS);
    if (parsed.bentoLayout && !parsed.bentoLayouts) {
      mergedLayouts.order = {
        order: Array.isArray(parsed.bentoLayout.order) ? parsed.bentoLayout.order : [...DEFAULT_BENTO_LAYOUTS.order.order],
        tiles: {
          ...structuredClone(DEFAULT_BENTO_LAYOUTS.order.tiles),
          ...(parsed.bentoLayout.tiles || {})
        }
      };
    } else if (parsed.bentoLayouts) {
      ["order", "master", "notice"].forEach((key) => {
        if (parsed.bentoLayouts[key]) {
          mergedLayouts[key] = {
            order: Array.isArray(parsed.bentoLayouts[key].order) ? parsed.bentoLayouts[key].order : [...DEFAULT_BENTO_LAYOUTS[key].order],
            tiles: {
              ...structuredClone(DEFAULT_BENTO_LAYOUTS[key].tiles),
              ...(parsed.bentoLayouts[key].tiles || {})
            }
          };
        }
      });
    }

    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      noticeDate: getTodayLocalDateStr(),
      bentoLayouts: mergedLayouts,
      mixingPresets: sanitizeMixingPresets(
        Array.isArray(parsed.mixingPresets) ? parsed.mixingPresets : [...DEFAULT_STATE.mixingPresets]
      ),
      changePresets: Array.isArray(parsed.changePresets) ? parsed.changePresets : [...DEFAULT_STATE.changePresets],
      transitionPresets: Array.isArray(parsed.transitionPresets) ? parsed.transitionPresets : [...DEFAULT_STATE.transitionPresets],
      lineNotices: {
        ...structuredClone(DEFAULT_STATE.lineNotices),
        ...(parsed.lineNotices || {})
      }
    };
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  const writerEl = document.getElementById("writerName");
  const dateEl = document.getElementById("noticeDate");
  const bomEl = document.getElementById("bomRef");
  if (writerEl) state.writerName = writerEl.value.trim() || "모듈생산팀 임현수";
  if (dateEl) state.noticeDate = dateEl.value || new Date().toISOString().slice(0, 10);
  if (bomEl) state.bomRef = bomEl.value.trim() || "ZPPGTE0320(SAP)";
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function saveAllAndRender() {
  saveState();
  renderAll();
}

function showToast(msg) {
  const box = document.getElementById("toastBox");
  if (!box) return;
  box.textContent = msg;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 2000);
}

let customModalResolver = null;

function openCustomModal({ title = "알림", message = "", showCancel = false, confirmText = "확인", cancelText = "취소" }) {
  return new Promise((resolve) => {
    let backdrop = document.getElementById("customModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "customModalBackdrop";
      backdrop.className = "modal-backdrop";
      backdrop.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true">
          <div class="modal-title" id="customModalTitle"></div>
          <div class="modal-body" id="customModalBody"></div>
          <div class="modal-actions">
            <button type="button" class="btn" id="customModalCancelBtn" data-on-click='["closeCustomModal",false]'>취소</button>
            <button type="button" class="btn btn-primary" id="customModalConfirmBtn" data-on-click='["closeCustomModal",true]'>확인</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    const titleEl = document.getElementById("customModalTitle");
    const bodyEl = document.getElementById("customModalBody");
    const cancelBtn = document.getElementById("customModalCancelBtn");
    const confirmBtn = document.getElementById("customModalConfirmBtn");

    if (customModalResolver) {
      customModalResolver(false);
      customModalResolver = null;
    }

    titleEl.textContent = title;
    bodyEl.textContent = message;
    cancelBtn.style.display = showCancel ? "inline-flex" : "none";
    cancelBtn.textContent = cancelText;
    confirmBtn.textContent = confirmText;

    customModalResolver = resolve;
    backdrop.classList.add("show");
    backdrop.style.display = "flex";
    setTimeout(() => confirmBtn.focus(), 10);
  });
}

function closeCustomModal(result) {
  const backdrop = document.getElementById("customModalBackdrop");
  if (backdrop) {
    backdrop.classList.remove("show");
    backdrop.style.display = "none";
  }
  if (customModalResolver) {
    const resolver = customModalResolver;
    customModalResolver = null;
    resolver(Boolean(result));
  }
}

function showCustomAlert(title, message) {
  return openCustomModal({ title, message, showCancel: false, confirmText: "확인" });
}

function showCustomConfirm(title, message, confirmText = "확인", cancelText = "취소") {
  return openCustomModal({ title, message, showCancel: true, confirmText, cancelText });
}

document.addEventListener("keydown", (e) => {
  const backdrop = document.getElementById("customModalBackdrop");
  if (!backdrop || !backdrop.classList.contains("show")) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeCustomModal(false);
  }
});

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveState();
}

function applyTheme() {
  const isDark = state.theme === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  const iconEl = document.getElementById("themeIcon");
  const labelEl = document.getElementById("themeLabel");
  if (iconEl) iconEl.textContent = isDark ? "☀️" : "🌙";
  if (labelEl) labelEl.textContent = isDark ? "라이트 모드" : "다크 모드";
}

window.addEventListener("message", (event) => {
  if (event.data && event.data.type === "qworkflow-theme") {
    state.theme = event.data.theme === "dark" ? "dark" : "light";
    applyTheme();
    saveState();
  }
});

/* 상단 브랜드 문구 표시 */
function renderBrandHeader() {
  const titleEl = document.getElementById("brandTitleDisplay");
  const subEl = document.getElementById("brandSubDisplay");
  if (titleEl) titleEl.textContent = "MOD-OPS";
  if (subEl) subEl.textContent = "생산오더 · MES 비고 · 공지 자동화";
}

function normalizeLineGroup(line) {
  const val = String(line || "").trim().toUpperCase();
  if (val === "J01" || val === "J1") return "J1";
  if (val === "J02" || val === "J2") return "J2";
  if (val === "J03" || val === "J3") return "J3";
  return val;
}

function getNextSeqForLine(line) {
  const targetGroup = normalizeLineGroup(line);
  const lineOrders = state.orders.filter((o) => normalizeLineGroup(o.line) === targetGroup);
  return lineOrders.length + 1;
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-pane").forEach((el) => el.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });

  document.querySelectorAll(".sub-nav-btn").forEach((btn) => {
    btn.classList.toggle("active", tabId === "tab-order" && btn.dataset.lineFilter === selectedLineFilter);
  });
}

function selectOrderLineFilter(lineFilter) {
  selectedLineFilter = lineFilter;
  switchTab("tab-order");

  if (!editingOrderId && ["J1", "J2", "J3"].includes(lineFilter)) {
    document.getElementById("orderLine").value = lineFilter;
    document.getElementById("orderSeq").value = getNextSeqForLine(lineFilter);
  }
  renderAll();
}

function assembleBaseSpec(mat) {
  if (!mat) return "";
  return [
    mat.prodSize,
    mat.cellSize,
    mat.bbSpec,
    mat.vendor,
    mat.cellType1,
    mat.cellType2,
    mat.prodInfo
  ].map((v) => (v || "").trim()).filter(Boolean).join(" ");
}

function encodeMaterialOptionKey(code, bom) {
  return `${String(code || "").trim()}||${String(bom || "").trim()}`;
}

function parseMaterialOptionKey(val) {
  const raw = String(val || "");
  const sepIdx = raw.indexOf("||");
  if (sepIdx === -1) return { code: raw.trim(), bom: "" };
  return {
    code: raw.slice(0, sepIdx).trim(),
    bom: raw.slice(sepIdx + 2).trim()
  };
}

function findMaterialMaster(code, bom) {
  const c = String(code || "").trim();
  const b = String(bom || "").trim();
  if (!c) return null;
  const exact = state.materials.find((m) => m.code === c && (m.bom || "").trim() === b);
  if (exact) return exact;
  return state.materials.find((m) => m.code === c) || null;
}

function getDefaultMixingValue() {
  if (state.mixingPresets.includes("단독")) return "단독";
  return "";
}

function getOrderExtras(data) {
  if (Array.isArray(data?.extras)) {
    return data.extras.map((v) => String(v ?? "").trim()).filter(Boolean);
  }
  const single = String(data?.extra ?? "").trim();
  return single ? [single] : [];
}

function renderExtraRemarkInputs(values = [""]) {
  const container = document.getElementById("extraRemarksList");
  if (!container) return;
  const rows = Array.isArray(values) && values.length > 0 ? values : [""];
  container.innerHTML = rows
    .map(
      (val, idx) => `
      <div style="display:flex; align-items:center; gap:6px;">
        <input
          type="text"
          class="extra-remark-input"
          style="flex:1; min-width:0;"
          value="${escapeAttr(val)}"
          placeholder="예: Cybrid EVA (공백 시 생략)"
          data-on-input="updateLivePreview"
        />
        <button type="button" class="btn btn-danger" style="padding:5px 9px; font-size:11.5px;" data-on-click="${toolAction("removeExtraRemarkRow", idx)}">삭제</button>
      </div>
    `
    )
    .join("");
}

function getExtraRemarkInputValues() {
  const container = document.getElementById("extraRemarksList");
  if (!container) return [""];
  return [...container.querySelectorAll(".extra-remark-input")].map((el) => el.value);
}

function addExtraRemarkRow() {
  const current = getExtraRemarkInputValues();
  current.push("");
  renderExtraRemarkInputs(current);
  const inputs = document.querySelectorAll("#extraRemarksList .extra-remark-input");
  if (inputs.length > 0) inputs[inputs.length - 1].focus();
  updateLivePreview();
}

function removeExtraRemarkRow(idx) {
  const current = getExtraRemarkInputValues();
  current.splice(idx, 1);
  renderExtraRemarkInputs(current.length > 0 ? current : [""]);
  updateLivePreview();
}

function buildMesRemark(data) {
  const mat = findMaterialMaster(data.materialCode, data.bom);
  const base = assembleBaseSpec(mat);
  const eff = (data.efficiency || "").trim();
  const mix = (data.mixing || "").trim();
  const col = (data.color || "").trim();
  const summary = (data.summaryTitle || "").trim();
  const extraText = getOrderExtras(data).join(" ");

  const suffix = [eff, mix, col].filter(Boolean).join(" ");
  let remark = base;
  if (suffix) {
    remark = remark ? `${remark}_${suffix}` : suffix;
  }
  if (summary) {
    remark = remark ? `${remark} ${summary}` : summary;
  }
  if (extraText) {
    remark = remark ? `${remark} ${extraText}` : extraText;
  }
  return remark || "-";
}

function buildNoticeCellSpec(data) {
  const eff = (data.efficiency || "").trim();
  const mix = (data.mixing || "").trim();
  const col = (data.color || "").trim();

  if (!eff && !mix && !col) {
    return "";
  }

  const mat = findMaterialMaster(data.materialCode, data.bom);
  const vendor = (mat?.vendor || "").trim();
  const cellType1 = (mat?.cellType1 || "").trim();

  const parts = [];
  if (vendor) parts.push(vendor);
  if (cellType1 && cellType1.toLowerCase() !== "full cell") parts.push(cellType1);
  if (col) parts.push(`${col} color`);
  if (eff) parts.push(eff);
  if (mix) parts.push(mix);
  return parts.join(" ");
}

function getBomValidationIssue(materialCode, bomValue) {
  const code = String(materialCode || "").trim();
  const bom = String(bomValue || "").trim();
  if (!code) return "";

  const matched = state.materials.filter((m) => m.code === code);
  if (!matched.length) {
    return `[기준정보 미등록] 자재코드(${code})가 기준정보에 등록되어 있지 않습니다.`;
  }

  const registeredBoms = [...new Set(matched.map((m) => (m.bom || "").trim()).filter(Boolean))];
  if (!registeredBoms.length) return "";

  if (!bom) {
    return `[BOM 누락] 자재(${code}) 기준정보 BOM(${registeredBoms.join(", ")}) 대비 BOM이 비어 있습니다.`;
  }
  if (!registeredBoms.includes(bom)) {
    return `[BOM 불일치] 자재(${code}) 기준정보 BOM(${registeredBoms.join(", ")})과 입력 BOM(${bom})이 다릅니다.`;
  }
  return "";
}

/* 전체 오더 간 중복 및 오탈자 검증 엔진 */
function computeAllOrderValidations() {
  const map = {};
  const orderNoCounts = {};
  state.orders.forEach((o) => {
    const no = (o.orderNo || "").trim();
    if (no) orderNoCounts[no] = (orderNoCounts[no] || 0) + 1;
  });

  ["J1", "J2", "J3"].forEach((lineKey) => {
    const lineOrders = state.orders
      .filter((o) => normalizeLineGroup(o.line) === lineKey)
      .sort((a, b) => a.seq - b.seq);

    const seqCounts = {};
    lineOrders.forEach((o) => {
      seqCounts[o.seq] = (seqCounts[o.seq] || 0) + 1;
    });

    lineOrders.forEach((ord, idx) => {
      const issues = [];
      const prevOrd = idx > 0 ? lineOrders[idx - 1] : null;
      const nextOrd = idx < lineOrders.length - 1 ? lineOrders[idx + 1] : null;
      const orderNo = (ord.orderNo || "").trim();

      if (!/^\d{8,12}$/.test(orderNo)) {
        issues.push(`[형식 오탈자] 생산오더 번호(${orderNo || "공백"})가 8~12자리 숫자 형식이 아닙니다.`);
      }
      if (orderNo && orderNoCounts[orderNo] > 1) {
        issues.push(`[중복값] 동일한 생산오더 번호(${orderNo})가 ${orderNoCounts[orderNo]}건 등록되어 있습니다.`);
      }
      if (seqCounts[ord.seq] > 1) {
        issues.push(`[순번 중복] ${lineKey} 라인에 #${ord.seq} 순번이 중복 등록되었습니다.`);
      }
      if (ord.seq !== idx + 1) {
        issues.push(`[순번 누락] ${lineKey} 라인의 예상 순번은 #${idx + 1}이나 #${ord.seq}로 입력되었습니다.`);
      }

      const bomIssue = getBomValidationIssue(ord.materialCode, ord.bom);
      if (bomIssue) {
        issues.push(bomIssue);
      }

      const eff = (ord.efficiency || "").trim();
      if (eff) {
        if (!eff.includes("%")) {
          issues.push(`[표기 오탈자] 셀 효율(${eff})에 '%' 기호가 누락되었습니다.`);
        }
        const nums = eff.match(/\d+(\.\d+)?/g) || [];
        if (nums.some((n) => Number(n) < 15 || Number(n) > 35)) {
          issues.push(`[수치 오탈자] 셀 효율(${eff}) 수치가 정상 범위(15~35%)를 벗어났습니다.`);
        }
      }

      const col = (ord.color || "").trim();
      if (col && /[a-z]/.test(col)) {
        issues.push(`[표기 오탈자] 컬러/Grade(${col})에 소문자가 포함되어 있습니다. 대문자 표기를 권장합니다.`);
      }

      if (prevOrd) {
        const diffChanged =
          prevOrd.materialCode !== ord.materialCode ||
          (prevOrd.color || "") !== (ord.color || "") ||
          (prevOrd.efficiency || "") !== (ord.efficiency || "") ||
          (prevOrd.mixing || "").trim() !== (ord.mixing || "").trim();
        const cp = (ord.changePoint || "").trim();
        if (diffChanged && (!cp || cp === "없음" || cp === "변경점 없음")) {
          issues.push(`[변경점 누락] 직전 오더(#${prevOrd.seq})와 사양이 변경되었으나 변경점이 비어 있습니다.`);
        }
      }

      if (nextOrd) {
        const curNo = (ord.orderNo || "").trim();
        const nxtNo = (nextOrd.orderNo || "").trim();
        const tr = (ord.transitionText || "").trim();
        if (!tr) {
          issues.push(`[전환 안내 누락] 다음 오더(#${nextOrd.seq} ${nxtNo}) 전환 안내가 비어 있습니다.`);
        } else {
          const m = tr.match(/(\d{8,12})\s*->\s*(\d{8,12})?/);
          if (m && (m[1] !== curNo || (m[2] && m[2] !== nxtNo) || !m[2])) {
            issues.push(`[전환 오탈자] 전환 안내(${m[0]})가 (${curNo} -> ${nxtNo})와 일치하지 않습니다.`);
          }
        }
      }

      map[ord.id] = issues;
    });
  });

  validationMap = map;
  return map;
}

async function autoFixValidationErrors(e) {
  if (e) e.stopPropagation();
  const confirmed = await showCustomConfirm(
    "검증 오류 자동 수정",
    "라인별 순번, 진행 구분, 대소문자 표기, 변경점 및 다음 오더 전환 연결을 자동 보정할까요?\n(기준정보 BOM 불일치는 임의 변경하지 않습니다.)"
  );
  if (!confirmed) return;

  let fixedCount = 0;

  ["J1", "J2", "J3"].forEach((lineKey) => {
    const lineOrders = state.orders
      .filter((o) => normalizeLineGroup(o.line) === lineKey)
      .sort((a, b) => a.seq - b.seq);

    lineOrders.forEach((ord, idx) => {
      const prevOrd = idx > 0 ? lineOrders[idx - 1] : null;
      const nextOrd = idx < lineOrders.length - 1 ? lineOrders[idx + 1] : null;

      if (ord.seq !== idx + 1) {
        ord.seq = idx + 1;
        fixedCount++;
      }

      const expectedStatus = idx === 0 ? "현재 오더" : "생성 오더";
      if (ord.status !== expectedStatus) {
        ord.status = expectedStatus;
        fixedCount++;
      }

      const eff = (ord.efficiency || "").trim();
      if (eff && !eff.includes("%") && /^\d+(\.\d+)?(\+\d+(\.\d+)?)?$/.test(eff)) {
        ord.efficiency = eff
          .split("+")
          .map((part) => `${part}%`)
          .join("+");
        fixedCount++;
      }

      const col = (ord.color || "").trim();
      if (col && col !== col.toUpperCase()) {
        ord.color = col.toUpperCase();
        fixedCount++;
      }

      if (prevOrd) {
        const diffReasons = [];
        if (prevOrd.materialCode !== ord.materialCode) diffReasons.push("자재 변경");
        if ((prevOrd.color || "") !== (ord.color || "")) diffReasons.push("셀 Color 변경");
        if ((prevOrd.efficiency || "") !== (ord.efficiency || "")) diffReasons.push("셀 효율 변경");
        if ((prevOrd.mixing || "").trim() !== (ord.mixing || "").trim()) diffReasons.push("셀 Mixing 비율 변경");

        const cp = (ord.changePoint || "").trim();
        if (diffReasons.length > 0 && (!cp || cp === "없음" || cp === "변경점 없음")) {
          ord.changePoint = diffReasons.join(" / ");
          fixedCount++;
        } else if (diffReasons.length === 0 && !cp) {
          ord.changePoint = "변경점 없음";
          fixedCount++;
        }
      }

      if (nextOrd) {
        const curNo = (ord.orderNo || "").trim();
        const nxtNo = (nextOrd.orderNo || "").trim();
        const tr = (ord.transitionText || "").trim();
        if (!tr) {
          ord.transitionText = `셀 소진 후 오더 변경 (${curNo} -> ${nxtNo})`;
          fixedCount++;
        } else if (/(\d{8,12})\s*->\s*(\d{8,12})?/.test(tr)) {
          const updatedTr = tr.replace(/(\d{8,12})\s*->\s*(\d{8,12})?/, `${curNo} -> ${nxtNo}`);
          if (updatedTr !== tr) {
            ord.transitionText = updatedTr;
            fixedCount++;
          }
        }
      }
    });
  });

  saveAllAndRender();
  if (fixedCount > 0) {
    showToast(`검증 항목 ${fixedCount}건이 자동 보정되었습니다.`);
    await showCustomAlert("자동 수정 완료", `총 ${fixedCount}건의 검증 오류 및 표기 형식이 자동으로 보정되었습니다.`);
  } else {
    await showCustomAlert("검증 완료", "자동 보정이 필요한 검증 오류가 없습니다.");
  }
}

function showOrderValidationDetail(id) {
  const issues = validationMap[id] || [];
  if (!issues.length) return;
  showCustomAlert("검증 상세 내역", issues.map((msg, i) => `${i + 1}. ${msg}`).join("\n"));
}

function getCurrentFormData() {
  const parsedMat = parseMaterialOptionKey(document.getElementById("materialCode").value);
  const extras = getExtraRemarkInputValues().map((v) => v.trim()).filter(Boolean);
  return {
    seq: Number(document.getElementById("orderSeq").value) || 1,
    orderNo: document.getElementById("orderNo").value.trim(),
    line: document.getElementById("orderLine").value,
    materialCode: parsedMat.code,
    bom: document.getElementById("bomCode").value.trim(),
    efficiency: document.getElementById("cellEfficiency").value.trim(),
    mixing: document.getElementById("mixingType").value,
    color: document.getElementById("cellColor").value.trim(),
    summaryTitle: document.getElementById("orderSummaryTitle").value.trim(),
    changePoint: document.getElementById("changePoint").value.trim(),
    transitionText: document.getElementById("orderTransition").value.trim(),
    extras,
    extra: extras.join(" "),
    status: document.getElementById("orderStatus").value
  };
}

function updateLivePreview() {
  const data = getCurrentFormData();
  const remark = buildMesRemark(data);
  document.getElementById("generatedRemarkBox").textContent = remark;

  const alertBox = document.getElementById("orderAlertBox");
  const messages = [];

  if (data.orderNo) {
    if (!/^\d{8,12}$/.test(data.orderNo)) {
      messages.push("[형식 오탈자] 오더번호는 숫자 8~12자리 형식을 권장합니다.");
    }
    const dup = state.orders.find((o) => o.id !== editingOrderId && (o.orderNo || "").trim() === data.orderNo);
    if (dup) {
      messages.push(`[중복값] 동일한 생산오더 번호(${data.orderNo})가 이미 ${dup.line} 라인(#${dup.seq})에 등록되어 있습니다.`);
    }
  }

  const bomIssue = getBomValidationIssue(data.materialCode, data.bom);
  if (bomIssue) {
    messages.push(bomIssue);
  }

  const lineGroup = normalizeLineGroup(data.line);
  const lineOrders = state.orders
    .filter((o) => o.id !== editingOrderId && normalizeLineGroup(o.line) === lineGroup)
    .sort((a, b) => a.seq - b.seq);

  if (lineOrders.some((o) => o.seq === data.seq)) {
    messages.push(`[순번 중복] ${lineGroup} 라인에 이미 #${data.seq} 오더가 등록되어 있습니다.`);
  }

  const prevOrd = [...lineOrders].reverse().find((o) => o.seq < data.seq);
  if (prevOrd) {
    if (
      prevOrd.materialCode === data.materialCode &&
      (prevOrd.bom || "") === data.bom &&
      (prevOrd.efficiency || "") === data.efficiency &&
      (prevOrd.mixing || "") === data.mixing &&
      (prevOrd.color || "") === data.color &&
      (prevOrd.summaryTitle || "") === data.summaryTitle
    ) {
      messages.push(`[중복 의심] 직전 오더(#${prevOrd.seq} ${prevOrd.orderNo})와 사양 및 조건이 완전히 동일합니다.`);
    }
    const diffChanged =
      prevOrd.materialCode !== data.materialCode ||
      (prevOrd.color || "") !== data.color ||
      (prevOrd.efficiency || "") !== data.efficiency ||
      (prevOrd.mixing || "").trim() !== (data.mixing || "").trim();
    if (diffChanged && !data.changePoint) {
      messages.push(`[누락 의심] 직전 오더(#${prevOrd.seq})와 사양이 변경되었으나 변경점 항목이 비어 있습니다.`);
    }
  }

  if (data.efficiency && !data.efficiency.includes("%")) {
    messages.push("[표기 오탈자] 셀 효율에 '%' 기호가 누락되었습니다.");
  }

  const arrowMatch = data.transitionText.match(/(\d{8,12})\s*->\s*(\d{8,12})?/);
  if (arrowMatch) {
    if (data.orderNo && arrowMatch[1] !== data.orderNo) {
      messages.push(`[전환 오탈자] 전환 안내 앞 번호(${arrowMatch[1]})가 현재 오더번호(${data.orderNo})와 다릅니다.`);
    }
    if (!arrowMatch[2]) {
      messages.push("[전환 미완성] 전환 안내 문구의 '->' 뒤 다음 오더번호가 비어 있습니다.");
    }
  }

  if (messages.length > 0) {
    alertBox.className = "alert-box show alert-warn";
    alertBox.innerHTML = messages.map((m) => `• ${escapeHtml(m)}`).join("<br>");
  } else {
    alertBox.className = "alert-box";
    alertBox.innerHTML = "";
  }
}

function onMaterialSelectChange() {
  const { code, bom } = parseMaterialOptionKey(document.getElementById("materialCode").value);
  const mat = findMaterialMaster(code, bom);
  if (mat && !editingOrderId) {
    document.getElementById("bomCode").value = mat.bom || "";
  }
  updateLivePreview();
}

function onOrderLineChange() {
  const selectedLine = document.getElementById("orderLine").value;
  if (!editingOrderId) {
    document.getElementById("orderSeq").value = getNextSeqForLine(selectedLine);
  }
  renderNextOrderOptions();
  updateLivePreview();
}

function onOrderNoInput() {
  const currentNo = document.getElementById("orderNo").value.trim();
  const trInput = document.getElementById("orderTransition");
  const currentVal = trInput.value;

  if (selectedTransitionTemplate) {
    const afterArrowMatch = currentVal.match(/->\s*([^)]*)\)?$/);
    const afterOrder = afterArrowMatch ? afterArrowMatch[1].trim() : "";
    let updated = selectedTransitionTemplate.replace("{현재오더}", currentNo);
    if (afterOrder) {
      updated = updated.replace(/->\s*\)/, `-> ${afterOrder})`);
    }
    trInput.value = updated;
  } else if (/^\d{8,12}$/.test(currentNo) && /\(\s*\d{0,12}\s*->/.test(currentVal)) {
    trInput.value = currentVal.replace(/\(\s*\d{0,12}\s*->/, `(${currentNo} ->`);
  }

  updateLivePreview();
}

function onChangePointSelect() {
  const sel = document.getElementById("changePointSelect");
  if (!sel.value) return;
  const input = document.getElementById("changePoint");
  input.value = sel.value;
  sel.value = "";
  input.focus();
  updateLivePreview();
}

function onTransitionTemplateSelect() {
  const sel = document.getElementById("transitionTemplateSelect");
  const tmpl = sel.value;
  if (!tmpl) return;

  selectedTransitionTemplate = tmpl;
  const currentNo = document.getElementById("orderNo").value.trim();
  const input = document.getElementById("orderTransition");

  const existingAfter = input.value.match(/->\s*([^)]*)\)?$/);
  const afterOrder = existingAfter ? existingAfter[1].trim() : "";

  let composed = tmpl.replace("{현재오더}", currentNo);
  if (afterOrder) {
    composed = composed.replace(/->\s*\)/, `-> ${afterOrder})`);
  }

  input.value = composed;
  sel.value = "";
  input.focus();

  const arrowIdx = composed.indexOf("-> ");
  if (arrowIdx !== -1 && !afterOrder) {
    const cursorPos = arrowIdx + 3;
    input.setSelectionRange(cursorPos, cursorPos);
  }
  updateLivePreview();
}

function onNextOrderSelect() {
  const sel = document.getElementById("nextOrderSelect");
  const nextNo = sel.value;
  if (!nextNo) return;

  const currentNo = document.getElementById("orderNo").value.trim();
  const input = document.getElementById("orderTransition");
  const val = input.value.trim();

  if (!val) {
    const defaultTmpl = state.transitionPresets[0] || "셀 소진 후 오더 변경 ({현재오더} -> )";
    selectedTransitionTemplate = defaultTmpl;
    input.value = defaultTmpl
      .replace("{현재오더}", currentNo)
      .replace(/->\s*\)/, `-> ${nextNo})`);
  } else if (/->\s*[^)]*\)/.test(val)) {
    input.value = val.replace(/->\s*[^)]*\)/, `-> ${nextNo})`);
  } else if (val.includes("->")) {
    input.value = val.replace(/->.*$/, `-> ${nextNo}`);
  } else {
    input.value = `${val} (${currentNo} -> ${nextNo})`;
  }

  sel.value = "";
  updateLivePreview();
}

function renderNextOrderOptions() {
  const nextSel = document.getElementById("nextOrderSelect");
  if (!nextSel) return;

  const currentLineGroup = normalizeLineGroup(document.getElementById("orderLine").value);
  const lineOrders = [...state.orders]
    .filter((o) => o.id !== editingOrderId && normalizeLineGroup(o.line) === currentLineGroup)
    .sort((a, b) => a.seq - b.seq);

  nextSel.innerHTML =
    `<option value="">다음 오더 (${currentLineGroup})...</option>` +
    lineOrders
      .map((o) => `<option value="${escapeAttr(o.orderNo)}">[${escapeHtml(o.line)} #${escapeHtml(o.seq)}] ${escapeHtml(o.orderNo)}</option>`)
      .join("");
}

async function saveOrderItem() {
  const data = getCurrentFormData();
  if (!data.orderNo) {
    await showCustomAlert("입력 확인", "SAP 생산오더 번호를 입력해 주세요.");
    document.getElementById("orderNo").focus();
    return;
  }
  if (!data.materialCode) {
    await showCustomAlert("입력 확인", "자재코드를 선택해 주세요.");
    return;
  }

  if (editingOrderId) {
    state.orders = state.orders.map((item) =>
      item.id === editingOrderId ? { ...item, ...data } : item
    );
    editingOrderId = null;
    document.getElementById("editModeBadge").textContent = "신규 등록 모드";
    document.getElementById("editModeBadge").className = "badge badge-ok";
    showToast("오더 정보가 수정되었습니다.");
  } else {
    state.orders.push({
      id: "ord-" + Date.now(),
      ...data
    });
    showToast("오더가 목록에 추가되었습니다.");
  }

  selectedTransitionTemplate = "";
  document.getElementById("orderNo").value = "";
  document.getElementById("orderSummaryTitle").value = "";
  document.getElementById("changePoint").value = "";
  document.getElementById("orderTransition").value = "";
  renderExtraRemarkInputs([""]);
  document.getElementById("orderStatus").value = "생성 오더";
  document.getElementById("orderSeq").value = getNextSeqForLine(data.line);
  saveAllAndRender();
}

function editOrderItem(id) {
  const target = state.orders.find((o) => o.id === id);
  if (!target) return;
  editingOrderId = id;
  selectedTransitionTemplate = "";
  document.getElementById("orderSeq").value = target.seq;
  document.getElementById("orderNo").value = target.orderNo;
  document.getElementById("orderLine").value = target.line;

  const matSel = document.getElementById("materialCode");
  const exactKey = encodeMaterialOptionKey(target.materialCode, target.bom);
  const fallbackMat = state.materials.find((m) => m.code === target.materialCode);
  if ([...matSel.options].some((opt) => opt.value === exactKey)) {
    matSel.value = exactKey;
  } else if (fallbackMat) {
    matSel.value = encodeMaterialOptionKey(fallbackMat.code, fallbackMat.bom);
  } else if (target.materialCode) {
    const opt = document.createElement("option");
    opt.value = exactKey;
    opt.textContent = `${target.materialCode} (미등록)`;
    matSel.appendChild(opt);
    matSel.value = exactKey;
  }

  document.getElementById("bomCode").value = target.bom || "";
  document.getElementById("cellEfficiency").value = target.efficiency || "";
  renderMixingDropdown(target.mixing ?? "");
  document.getElementById("cellColor").value = target.color || "";
  document.getElementById("orderSummaryTitle").value = target.summaryTitle || "";
  document.getElementById("changePoint").value = target.changePoint || "";
  document.getElementById("orderTransition").value = target.transitionText || "";
  const targetExtras = Array.isArray(target.extras)
    ? target.extras
    : getOrderExtras(target);
  renderExtraRemarkInputs(targetExtras.length > 0 ? targetExtras : [""]);
  document.getElementById("orderStatus").value = target.status || "생성 오더";

  const badge = document.getElementById("editModeBadge");
  badge.textContent = `수정 중 (#${target.seq})`;
  badge.className = "badge badge-warn";
  renderNextOrderOptions();
  updateLivePreview();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteOrderItem(id) {
  const confirmed = await showCustomConfirm("오더 삭제", "선택한 오더를 삭제하시겠습니까?");
  if (!confirmed) return;
  state.orders = state.orders.filter((o) => o.id !== id);
  if (editingOrderId === id) {
    editingOrderId = null;
    document.getElementById("editModeBadge").textContent = "신규 등록 모드";
    document.getElementById("editModeBadge").className = "badge badge-ok";
  }
  if (!editingOrderId) {
    const curLine = document.getElementById("orderLine").value;
    document.getElementById("orderSeq").value = getNextSeqForLine(curLine);
  }
  saveAllAndRender();
  showToast("오더가 삭제되었습니다.");
}

async function clearAllOrders() {
  const isFiltered = selectedLineFilter !== "ALL";
  const targetOrders = isFiltered
    ? state.orders.filter((o) => normalizeLineGroup(o.line) === selectedLineFilter)
    : state.orders;

  if (!targetOrders.length) {
    await showCustomAlert("삭제 안내", "삭제할 오더가 없습니다.");
    return;
  }
  const confirmMsg = isFiltered
    ? `${selectedLineFilter} 라인에 등록된 오더를 모두 삭제하시겠습니까?`
    : "등록된 전체 오더 목록을 모두 삭제하시겠습니까?";
  const confirmed = await showCustomConfirm("오더 일괄 삭제", confirmMsg);
  if (!confirmed) return;

  if (isFiltered) {
    state.orders = state.orders.filter((o) => normalizeLineGroup(o.line) !== selectedLineFilter);
  } else {
    state.orders = [];
  }

  editingOrderId = null;
  document.getElementById("editModeBadge").textContent = "신규 등록 모드";
  document.getElementById("editModeBadge").className = "badge badge-ok";
  const curLine = document.getElementById("orderLine").value;
  document.getElementById("orderSeq").value = getNextSeqForLine(curLine);
  saveAllAndRender();
  showToast(isFiltered ? `${selectedLineFilter} 라인 오더가 삭제되었습니다.` : "전체 오더가 삭제되었습니다.");
}

function resetOrderForm() {
  editingOrderId = null;
  selectedTransitionTemplate = "";
  document.getElementById("editModeBadge").textContent = "신규 등록 모드";
  document.getElementById("editModeBadge").className = "badge badge-ok";
  if (["J1", "J2", "J3"].includes(selectedLineFilter)) {
    document.getElementById("orderLine").value = selectedLineFilter;
  }
  const curLine = document.getElementById("orderLine").value;
  document.getElementById("orderSeq").value = getNextSeqForLine(curLine);
  document.getElementById("orderNo").value = "";
  document.getElementById("cellEfficiency").value = "";
  document.getElementById("mixingType").value = getDefaultMixingValue();
  document.getElementById("cellColor").value = "";
  document.getElementById("orderSummaryTitle").value = "";
  document.getElementById("changePoint").value = "";
  document.getElementById("orderTransition").value = "";
  renderExtraRemarkInputs([""]);
  document.getElementById("orderStatus").value = "생성 오더";
  renderNextOrderOptions();
  onMaterialSelectChange();
}

function copyGeneratedRemark() {
  const txt = document.getElementById("generatedRemarkBox").textContent;
  copyText(txt, "MES 비고 문구가 복사되었습니다.");
}

function copyFullNotice() {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;

  const selectedFont = state.noticeFontFamily || "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
  const plainText = previewEl.innerText.trim();
  if (!plainText) {
    showToast("복사할 공지문이 없습니다.");
    return;
  }

  const cloned = previewEl.cloneNode(true);
  cloned.querySelectorAll("div, p").forEach((el) => {
    if (el.classList.contains("notice-spacer") || el.textContent.replace(/\u00a0/g, "").trim() === "") {
      el.classList.remove("notice-order-title", "notice-detail-line");
      el.innerHTML = "&nbsp;<br>";
    }
  });
  cloned.querySelectorAll("font[face]").forEach((fontEl) => {
    const span = document.createElement("span");
    span.style.fontFamily = fontEl.getAttribute("face") || selectedFont;
    span.innerHTML = fontEl.innerHTML;
    fontEl.replaceWith(span);
  });
  cloned.querySelectorAll("*").forEach((el) => {
    if (!el.style.fontFamily) {
      el.style.fontFamily = selectedFont;
    }

    const bg = (el.style.backgroundColor || "").toLowerCase().replace(/\s+/g, "");
    if (bg === "rgb(254,240,138)" || bg === "#fef08a") {
      el.style.backgroundColor = "#fef08a";
    } else {
      el.style.removeProperty("background-color");
      el.style.removeProperty("background");
    }

    const col = (el.style.color || "").toLowerCase().replace(/\s+/g, "");
    if (el.classList.contains("notice-line-header")) {
      el.style.color = "#111827";
      el.style.fontSize = "16px";
      el.style.fontWeight = "800";
      el.style.marginTop = "8px";
      el.style.marginBottom = "4px";
    } else if (!col || col === "rgb(229,231,235)" || col === "#e5e7eb" || col === "rgb(30,41,59)" || col === "#1e293b") {
      el.style.color = "#111827";
    }

    if (el.classList.contains("notice-order-title")) {
      el.style.fontWeight = "600";
      el.innerHTML = "&nbsp;&nbsp;&nbsp;&nbsp;" + el.innerHTML;
    } else if (el.classList.contains("notice-detail-line")) {
      el.innerHTML = "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;" + el.innerHTML;
    }
  });

  const richHtml = `<div style="font-family:${escapeAttr(selectedFont)}; font-size:13px; line-height:1.55; color:#111827; background-color:#ffffff;">${cloned.innerHTML}</div>`;

  try {
    const hiddenContainer = document.createElement("div");
    hiddenContainer.setAttribute("contenteditable", "true");
    hiddenContainer.style.position = "fixed";
    hiddenContainer.style.left = "-9999px";
    hiddenContainer.style.top = "0";
    hiddenContainer.style.opacity = "0";
    hiddenContainer.style.fontFamily = selectedFont;
    hiddenContainer.style.backgroundColor = "#ffffff";
    hiddenContainer.style.color = "#111827";
    hiddenContainer.innerHTML = richHtml;
    document.body.appendChild(hiddenContainer);

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(hiddenContainer);
    selection.removeAllRanges();
    selection.addRange(range);

    const ok = document.execCommand("copy");
    selection.removeAllRanges();
    document.body.removeChild(hiddenContainer);

    if (ok) {
      showToast("폰트 및 서식이 포함된 전체 공지문이 복사되었습니다.");
      return;
    }
  } catch (e) {
    // 폴백 처리로 이동
  }

  copyText(plainText, "공지문 텍스트가 복사되었습니다.");
}

function copyText(text, toastMsg) {
  if (!text || text === "-") return;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(toastMsg);
  } catch (e) {
    showToast("복사에 실패했습니다. 직접 드래그하여 복사해 주세요.");
  }
  document.body.removeChild(ta);
}

function updateMasterPreview() {
  const mock = {
    prodSize: document.getElementById("mProdSize").value,
    cellSize: document.getElementById("mCellSize").value,
    bbSpec: document.getElementById("mBbSpec").value,
    vendor: document.getElementById("mVendor").value,
    cellType1: document.getElementById("mCellType1").value,
    cellType2: document.getElementById("mCellType2").value,
    prodInfo: document.getElementById("mProdInfo").value
  };
  document.getElementById("masterSpecPreview").textContent = assembleBaseSpec(mock) || "-";
}

async function saveMaterialMaster() {
  const code = document.getElementById("mCode").value.trim().toUpperCase();
  if (!code) {
    await showCustomAlert("입력 확인", "자재코드를 입력해 주세요.");
    document.getElementById("mCode").focus();
    return;
  }

  const item = {
    code,
    bom: document.getElementById("mBom").value.trim(),
    prodSize: document.getElementById("mProdSize").value.trim(),
    cellSize: document.getElementById("mCellSize").value.trim(),
    bbSpec: document.getElementById("mBbSpec").value.trim(),
    vendor: document.getElementById("mVendor").value.trim(),
    cellType1: document.getElementById("mCellType1").value.trim(),
    cellType2: document.getElementById("mCellType2").value.trim(),
    prodInfo: document.getElementById("mProdInfo").value.trim()
  };

  const idx = state.materials.findIndex((m) => m.code === code && (m.bom || "").trim() === item.bom);
  const label = item.bom ? `${code} (BOM ${item.bom})` : code;
  if (idx >= 0) {
    state.materials[idx] = item;
    showToast(`${label} 기준정보가 업데이트되었습니다.`);
  } else {
    state.materials.push(item);
    showToast(`${label} 기준정보가 등록되었습니다.`);
  }
  saveAllAndRender();
}

function editMaterialMaster(code, bom = "") {
  const b = String(bom || "").trim();
  const target = state.materials.find((m) => m.code === code && (m.bom || "").trim() === b);
  if (!target) return;
  document.getElementById("mCode").value = target.code;
  document.getElementById("mBom").value = target.bom || "";
  document.getElementById("mProdSize").value = target.prodSize || "";
  document.getElementById("mCellSize").value = target.cellSize || "";
  document.getElementById("mBbSpec").value = target.bbSpec || "";
  document.getElementById("mVendor").value = target.vendor || "";
  document.getElementById("mCellType1").value = target.cellType1 || "";
  document.getElementById("mCellType2").value = target.cellType2 || "";
  document.getElementById("mProdInfo").value = target.prodInfo || "";
  updateMasterPreview();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteMaterialMaster(code, bom = "") {
  const b = String(bom || "").trim();
  const label = b ? `${code} / BOM ${b}` : code;
  const confirmed = await showCustomConfirm("자재코드 삭제", `자재코드 [${label}]를 삭제하시겠습니까?`);
  if (!confirmed) return;
  state.materials = state.materials.filter((m) => !(m.code === code && (m.bom || "").trim() === b));
  saveAllAndRender();
  showToast("자재코드가 삭제되었습니다.");
}

function resetMasterForm() {
  ["mCode", "mBom", "mProdSize", "mCellSize", "mBbSpec", "mVendor", "mCellType1", "mCellType2", "mProdInfo"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  updateMasterPreview();
}

function validateMixingRatio(val) {
  const trimmed = String(val || "").trim();
  if (!trimmed) return "추가할 믹싱 비율을 입력해 주세요.";
  const ratioMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*:\s*(-?\d+(?:\.\d+)?)$/);
  if (ratioMatch) {
    const left = Number(ratioMatch[1]);
    const right = Number(ratioMatch[2]);
    if (left <= 0 || right <= 0) {
      return "믹싱 비율은 0보다 큰 숫자로 입력해 주세요. (예: 1:1 ~ 5:1)";
    }
    if (left > 5 || left / right > 5) {
      return "믹싱 비율은 최대 5:1까지만 등록할 수 있습니다.";
    }
  }
  return "";
}

function sanitizeMixingPresets(list) {
  return (Array.isArray(list) ? list : [])
    .map((item) => String(item || "").trim())
    .filter((item) => item && !validateMixingRatio(item));
}

function saveHeaderNotice() {
  state.headerNotice = document.getElementById("headerNoticeEditor").value;
  hasManualNoticeEdits = false;
  saveAllAndRender();
  showToast("상단 고정 공지문이 저장되었습니다.");
}

async function addMixingPreset() {
  const input = document.getElementById("newMixingPresetInput");
  const val = input.value.trim();
  const errMsg = validateMixingRatio(val);
  if (errMsg) {
    await showCustomAlert("입력 확인", errMsg);
    input.focus();
    return;
  }
  if (!state.mixingPresets.includes(val)) {
    state.mixingPresets.push(val);
  }
  input.value = "";
  saveAllAndRender();
  showToast("믹싱 비율 목록에 추가되었습니다.");
}

async function updateMixingPreset(idx, newVal) {
  const trimmed = newVal.trim();
  if (!trimmed) {
    state.mixingPresets.splice(idx, 1);
    saveAllAndRender();
    return;
  }
  const errMsg = validateMixingRatio(trimmed);
  if (errMsg) {
    await showCustomAlert("입력 확인", errMsg);
    renderMixingPresetsTable();
    return;
  }
  state.mixingPresets[idx] = trimmed;
  saveAllAndRender();
}

function deleteMixingPreset(idx) {
  state.mixingPresets.splice(idx, 1);
  saveAllAndRender();
  showToast("믹싱 비율 항목이 삭제되었습니다.");
}

async function addChangePointPreset() {
  const input = document.getElementById("newChangePresetInput");
  const val = input.value.trim();
  if (!val) {
    await showCustomAlert("입력 확인", "추가할 변경점 문구를 입력해 주세요.");
    input.focus();
    return;
  }
  if (!state.changePresets.includes(val)) {
    state.changePresets.push(val);
  }
  input.value = "";
  saveAllAndRender();
  showToast("변경점 목록에 추가되었습니다.");
}

function updateChangePointPreset(idx, newVal) {
  const trimmed = newVal.trim();
  if (!trimmed) return;
  state.changePresets[idx] = trimmed;
  saveAllAndRender();
}

function deleteChangePointPreset(idx) {
  state.changePresets.splice(idx, 1);
  saveAllAndRender();
  showToast("변경점 문구가 삭제되었습니다.");
}

async function addTransitionPreset() {
  const input = document.getElementById("newTransitionPresetInput");
  const val = input.value.trim();
  if (!val) {
    await showCustomAlert("입력 확인", "추가할 전환 안내 문구를 입력해 주세요.");
    input.focus();
    return;
  }
  if (!state.transitionPresets.includes(val)) {
    state.transitionPresets.push(val);
  }
  input.value = "";
  saveAllAndRender();
  showToast("전환 안내 목록에 추가되었습니다.");
}

function updateTransitionPreset(idx, newVal) {
  const trimmed = newVal.trim();
  if (!trimmed) return;
  state.transitionPresets[idx] = trimmed;
  saveAllAndRender();
}

function deleteTransitionPreset(idx) {
  state.transitionPresets.splice(idx, 1);
  saveAllAndRender();
  showToast("전환 안내 문구가 삭제되었습니다.");
}

function openExcelImport(e) {
  if (e) e.stopPropagation();
  const inputEl = document.getElementById("excelFileInput");
  if (inputEl) {
    inputEl.value = "";
    inputEl.click();
  }
}

function loadSheetJsLibrary() {
  return new Promise((resolve, reject) => {
    if (window.XLSX) {
      resolve(window.XLSX);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
    script.integrity = "sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT";
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(window.XLSX);
    script.onerror = () => reject(new Error("엑셀 파서 라이브러리 로드에 실패했습니다. CSV 파일로 업로드해 주세요."));
    document.head.appendChild(script);
  });
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      row.push(cur);
      cur = "";
    } else if ((ch === "\n" || (ch === "\r" && next === "\n")) && !inQuotes) {
      if (ch === "\r") i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

function parseRemarkFields(remarkText, mat) {
  const raw = String(remarkText || "").trim();
  if (!raw) {
    return { efficiency: "", mixing: "", color: "", summaryTitle: "", extra: "" };
  }

  const underscoreIdx = raw.indexOf("_");
  const tail = underscoreIdx >= 0 ? raw.slice(underscoreIdx + 1).trim() : raw;
  const tokens = tail.split(/\s+/).filter(Boolean);

  let efficiency = "";
  let mixing = "";
  let color = "";
  const restTokens = [];

  tokens.forEach((tok) => {
    if (!efficiency && /\d+(\.\d+)?%/.test(tok)) {
      efficiency = tok;
    } else if (!mixing && (tok === "단독" || tok === "믹싱" || /^\d+:\d+$/.test(tok))) {
      mixing = tok;
    } else if (!color && /^[A-Z](\/[A-Z])*$/.test(tok) && tok.length <= 5) {
      color = tok;
    } else {
      restTokens.push(tok);
    }
  });

  const summaryTitle = restTokens.join(" ").replace(/^\/+\s*/, "").trim();

  return {
    efficiency,
    mixing,
    color,
    summaryTitle,
    extra: ""
  };
}

function ensureMaterialMasterFromRow(matCode, bomVal, remarkText) {
  const code = String(matCode || "").trim().toUpperCase();
  const bom = String(bomVal || "").trim();
  if (!code) return;
  const existing = state.materials.find((m) => m.code === code && (m.bom || "").trim() === bom);
  if (existing) return;

  const raw = String(remarkText || "").trim();
  const basePart = raw.includes("_") ? raw.split("_")[0].trim() : raw;
  const words = basePart.split(/\s+/).filter(Boolean);

  state.materials.push({
    code,
    bom,
    prodSize: words[0] || "",
    cellSize: words[1] || "",
    bbSpec: words[2] || "",
    vendor: words[3] || "",
    cellType1: words[4] || "",
    cellType2: words[5] || "",
    prodInfo: words.slice(6).join(" ")
  });
}

async function handleExcelFileUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  showToast(`'${file.name}' 파일을 분석하는 중입니다...`);

  try {
    let rows = [];
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".csv")) {
      const text = await file.text();
      rows = parseCsvRows(text);
    } else {
      const XLSX = await loadSheetJsLibrary();
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
    }

    if (!rows || rows.length < 2) {
      await showCustomAlert("엑셀/CSV 업로드", "업로드한 파일에 유효한 데이터가 없습니다.");
      return;
    }

    let headerIdx = 0;
    for (let i = 0; i < Math.min(rows.length, 15); i++) {
      const joined = rows[i].map((c) => String(c || "").trim()).join(" ");
      if (joined.includes("순번") || joined.includes("오더") || joined.includes("자재")) {
        headerIdx = i;
        break;
      }
    }

    const headers = rows[headerIdx].map((h) => String(h || "").trim());
    const findCol = (keywords, fallbackIdx) => {
      const idx = headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
      return idx >= 0 ? idx : fallbackIdx;
    };

    const colSeq = findCol(["순번", "순서"], 0);
    const colLine = findCol(["작업장", "라인"], 1);
    const colOrderNo = findCol(["생산오더", "오더번호", "오더"], 2);
    const colMatCode = findCol(["자재코드", "자재"], 3);
    const colBom = findCol(["BOM"], 4);
    const colRemark = findCol(["비고", "사양", "내역"], 5);

    const importedOrders = [];
    const lineCounters = { J1: 0, J2: 0, J3: 0 };

    for (let r = headerIdx + 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.every((cell) => String(cell || "").trim() === "")) continue;

      const seqRaw = String(row[colSeq] ?? "").trim();
      if (!seqRaw || isNaN(Number(seqRaw))) continue;

      const lineVal = normalizeLineGroup(row[colLine] || selectedLineFilter !== "ALL" ? (row[colLine] || selectedLineFilter) : "J3");
      if (!["J1", "J2", "J3"].includes(lineVal)) continue;

      const orderNo = String(row[colOrderNo] ?? "").trim();
      const materialCode = String(row[colMatCode] ?? "").trim().toUpperCase();
      const bom = String(row[colBom] ?? "").trim();
      const remarkText = String(row[colRemark] ?? "").trim();

      if (!orderNo && !materialCode) continue;

      ensureMaterialMasterFromRow(materialCode, bom, remarkText);
      const mat = findMaterialMaster(materialCode, bom);
      const parsed = parseRemarkFields(remarkText, mat);

      lineCounters[lineVal] = (lineCounters[lineVal] || 0) + 1;
      const seqNum = Number(seqRaw) || lineCounters[lineVal];

      importedOrders.push({
        id: `ord-imp-${Date.now()}-${r}`,
        seq: seqNum,
        line: lineVal,
        orderNo,
        materialCode,
        bom: bom || mat?.bom || "",
        efficiency: parsed.efficiency,
        mixing: parsed.mixing,
        color: parsed.color,
        summaryTitle: parsed.summaryTitle,
        changePoint: "",
        transitionText: "",
        extra: parsed.extra,
        status: seqNum === 1 ? "현재 오더" : "생성 오더"
      });
    }

    if (!importedOrders.length) {
      await showCustomAlert("엑셀/CSV 업로드", "순번과 오더 정보가 포함된 행을 찾지 못했습니다.");
      return;
    }

    const confirmed = await showCustomConfirm(
      "엑셀 오더 일괄 덮어쓰기",
      `순번이 부여된 오더 ${importedOrders.length}건을 찾았습니다. 기존에 등록된 오더 목록을 모두 비우고 새로 덮어쓰시겠습니까?`
    );
    if (!confirmed) return;

    const affectedLines = [...new Set(importedOrders.map((o) => o.line))];
    state.orders = [...importedOrders];

    affectedLines.forEach((lineKey) => {
      const lineList = state.orders
        .filter((o) => normalizeLineGroup(o.line) === lineKey)
        .sort((a, b) => a.seq - b.seq);

      lineList.forEach((ord, idx) => {
        const nxt = lineList[idx + 1];
        if (nxt && !ord.transitionText) {
          ord.transitionText = `셀 소진 후 오더 변경 (${ord.orderNo} -> ${nxt.orderNo})`;
        }
      });
    });

    saveAllAndRender();
    showToast(`${affectedLines.join(", ")} 라인 오더 ${importedOrders.length}건이 반영되었습니다.`);
  } catch (err) {
    await showCustomAlert("업로드 오류", "파일 업로드 중 오류가 발생했습니다:\n" + (err?.message || err));
  }
}

function exportBackupJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `MOD_OPS_기준정보_백업_${state.noticeDate}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function validateOrderBackup(backup) {
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const textFields = (record, fields) => fields.every(key => record[key] == null || typeof record[key] === "string");
  const isTextList = value => Array.isArray(value) && value.every(item => typeof item === "string");
  if (!isRecord(backup) || !Array.isArray(backup.materials) ||
      !backup.materials.every(material => isRecord(material) && typeof material.code === "string" &&
        textFields(material, ["bom", "prodSize", "cellSize", "bbSpec", "vendor", "cellType1", "cellType2", "prodInfo"]))) return false;

  if (backup.orders !== undefined && (!Array.isArray(backup.orders) ||
      !backup.orders.every(order => isRecord(order) && typeof order.id === "string" &&
        /^[A-Za-z0-9_-]+$/.test(order.id) && !Object.hasOwn(Object.prototype, order.id) &&
        ["number", "string"].includes(typeof order.seq) && Number.isFinite(Number(order.seq)) &&
        textFields(order, ["line", "orderNo", "materialCode", "bom", "efficiency", "mixing", "color", "summaryTitle", "changePoint", "transitionText", "status"]) &&
        (order.extra == null || typeof order.extra === "string")))) return false;

  return textFields(backup, ["theme", "writerName", "bomRef", "noticeFontFamily", "headerNotice"]) &&
    ["mixingPresets", "changePresets", "transitionPresets"].every(key =>
      backup[key] === undefined || isTextList(backup[key]));
}

function importBackupJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (validateOrderBackup(parsed)) {
        state = {
          ...structuredClone(DEFAULT_STATE),
          ...parsed,
          noticeDate: getTodayLocalDateStr()
        };
        saveAllAndRender();
        showToast("백업 파일을 성공적으로 불러왔습니다.");
      } else {
        await showCustomAlert("백업 불러오기 오류", "올바른 백업 JSON 파일이 아닙니다.");
      }
    } catch (err) {
      await showCustomAlert("백업 불러오기 오류", "파일을 읽는 중 오류가 발생했습니다.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function renderAll() {
  computeAllOrderValidations();
  renderBrandHeader();
  renderTopInputs();
  renderKpiAndNavCounts();
  renderMaterialDropdown();
  renderMixingDropdown();
  renderPresetDropdowns();
  renderNextOrderOptions();
  renderOrderTable();
  renderLineHeadersInputs();
  renderMasterTable();
  renderMixingPresetsTable();
  renderPresetManagementTables();
  updateLivePreview();
  buildFullNoticeOutputs();
  applyBentoLayout();
}

function renderTopInputs() {
  document.getElementById("writerName").value = state.writerName;
  document.getElementById("noticeDate").value = state.noticeDate;
  document.getElementById("bomRef").value = state.bomRef;
  document.getElementById("headerNoticeEditor").value = state.headerNotice;
}

function renderKpiAndNavCounts() {
  const allCount = state.orders.length;
  const j1Count = state.orders.filter((o) => normalizeLineGroup(o.line) === "J1").length;
  const j2Count = state.orders.filter((o) => normalizeLineGroup(o.line) === "J2").length;
  const j3Count = state.orders.filter((o) => normalizeLineGroup(o.line) === "J3").length;

  document.getElementById("navCountALL").textContent = allCount;
  document.getElementById("navCountJ1").textContent = j1Count;
  document.getElementById("navCountJ2").textContent = j2Count;
  document.getElementById("navCountJ3").textContent = j3Count;

  const filteredCount =
    selectedLineFilter === "ALL"
      ? allCount
      : selectedLineFilter === "J1"
      ? j1Count
      : selectedLineFilter === "J2"
      ? j2Count
      : j3Count;

  document.getElementById("kpiOrderCount").textContent =
    selectedLineFilter === "ALL" ? `${allCount}건` : `${selectedLineFilter}: ${filteredCount}건 (전체 ${allCount}건)`;
  document.getElementById("kpiMaterialCount").textContent = `${state.materials.length}종`;

  const invalidOrderCount = Object.values(validationMap).filter((arr) => arr.length > 0).length;
  const kpiValEl = document.getElementById("kpiValidationStatus");
  if (invalidOrderCount > 0) {
    kpiValEl.textContent = `확인 필요 ${invalidOrderCount}건`;
    kpiValEl.style.color = "#ef4444";
  } else {
    kpiValEl.textContent = "정상 (오류 0건)";
    kpiValEl.style.color = "#16a34a";
  }

  const listTitleEl = document.getElementById("orderListCardTitle");
  const clearBtnEl = document.getElementById("clearOrdersBtn");
  const headersTitleEl = document.getElementById("lineHeadersCardTitle");

  if (selectedLineFilter === "ALL") {
    listTitleEl.textContent = "3. 등록 오더 목록 (전체 라인 · 순서별 정렬)";
    clearBtnEl.textContent = "전체 삭제";
    headersTitleEl.textContent = "1. J1 ~ J3 라인별 공지 항목 입력";
  } else {
    listTitleEl.textContent = `3. ${selectedLineFilter} 라인 등록 오더 목록 (순서별 정렬)`;
    clearBtnEl.textContent = `${selectedLineFilter} 전체 삭제`;
    headersTitleEl.textContent = `1. ${selectedLineFilter} 라인 공지 헤더 제목 입력`;
  }
}

function renderMaterialDropdown() {
  const sel = document.getElementById("materialCode");
  const prevVal = sel.value;
  sel.innerHTML = state.materials
    .map((m) => {
      const optKey = encodeMaterialOptionKey(m.code, m.bom);
      const bomTag = (m.bom || "").trim() ? ` [BOM ${m.bom.trim()}]` : "";
      return `<option value="${escapeAttr(optKey)}">${escapeHtml(m.code)}${escapeHtml(bomTag)} (${escapeHtml(assembleBaseSpec(m))})</option>`;
    })
    .join("");
  if (prevVal && [...sel.options].some((opt) => opt.value === prevVal)) {
    sel.value = prevVal;
  } else if (state.materials.length > 0 && !editingOrderId) {
    sel.value = encodeMaterialOptionKey(state.materials[0].code, state.materials[0].bom);
    document.getElementById("bomCode").value = state.materials[0].bom || "";
  }
}

function renderMixingDropdown(overrideVal) {
  const sel = document.getElementById("mixingType");
  if (!sel) return;
  const desired = overrideVal !== undefined ? String(overrideVal) : sel.value;
  const presets = state.mixingPresets || [];

  const options = [`<option value="">없음 (공란)</option>`];
  presets.forEach((p) => {
    options.push(`<option value="${escapeAttr(p)}">${escapeHtml(p)}</option>`);
  });
  if (desired && !presets.includes(desired)) {
    options.push(`<option value="${escapeAttr(desired)}">${escapeHtml(desired)}</option>`);
  }

  sel.innerHTML = options.join("");
  if (desired === "" || presets.includes(desired) || desired) {
    sel.value = desired;
  }
}

function renderPresetDropdowns() {
  const cpSel = document.getElementById("changePointSelect");
  if (cpSel) {
    cpSel.innerHTML =
      `<option value="">선택 목록...</option>` +
      state.changePresets.map((p) => `<option value="${escapeAttr(p)}">${escapeHtml(p)}</option>`).join("");
  }

  const trSel = document.getElementById("transitionTemplateSelect");
  if (trSel) {
    trSel.innerHTML =
      `<option value="">전환 문구...</option>` +
      state.transitionPresets.map((p) => `<option value="${escapeAttr(p)}">${escapeHtml(p)}</option>`).join("");
  }
}

function renderOrderTable() {
  const tbody = document.getElementById("orderTableBody");
  const filtered =
    selectedLineFilter === "ALL"
      ? state.orders
      : state.orders.filter((o) => normalizeLineGroup(o.line) === selectedLineFilter);

  const sorted = [...filtered].sort((a, b) => {
    if (a.line !== b.line) return a.line.localeCompare(b.line);
    return a.seq - b.seq;
  });

  if (!sorted.length) {
    const emptyMsg =
      selectedLineFilter === "ALL"
        ? "등록된 오더가 없습니다. 위 입력란에서 오더를 추가해 주세요."
        : `${selectedLineFilter} 라인에 등록된 오더가 없습니다.`;
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted); padding:18px;">${emptyMsg}</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map((ord) => {
      const remark = buildMesRemark(ord);
      const issues = validationMap[ord.id] || [];
      const statusBadge =
        ord.status === "현재 오더"
          ? `<span class="badge badge-ok">현재 오더</span>`
          : `<span class="badge badge-warn">생성 오더</span>`;

      const validBadge =
        issues.length === 0
          ? `<span class="badge badge-ok">정상</span>`
          : `<span class="badge badge-err" style="cursor:pointer;" title="${escapeAttr(issues.join("\n"))}" data-on-click="${toolAction("showOrderValidationDetail", ord.id)}">확인필요 (${issues.length})</span>`;

      return `
        <tr>
          <td><strong>${escapeHtml(ord.line)}</strong></td>
          <td>#${escapeHtml(ord.seq)}</td>
          <td>${statusBadge}</td>
          <td><strong>${escapeHtml(ord.orderNo)}</strong></td>
          <td>${validBadge}</td>
          <td>${escapeHtml(ord.materialCode)}</td>
          <td>${escapeHtml(ord.bom || "-")}</td>
          <td style="max-width:440px; overflow:hidden; text-overflow:ellipsis;" title="${escapeAttr(remark)}">${escapeHtml(remark)}</td>
          <td>
            <button class="btn" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("editOrderItem", ord.id)}">수정</button>
            <button class="btn btn-danger" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("deleteOrderItem", ord.id)}">삭제</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderLineHeadersInputs() {
  const container = document.getElementById("lineInputsContainer");
  const targetLines = selectedLineFilter === "ALL" ? ["J1", "J2", "J3"] : [selectedLineFilter];
  container.style.gridTemplateColumns = selectedLineFilter === "ALL" ? "repeat(3, 1fr)" : "1fr";

  container.innerHTML = targetLines
    .map((lineKey) => {
      const headerVal = state.lineNotices[lineKey]?.headerTitle || "";
      return `
        <div class="line-block">
          <div class="line-block-title">${lineKey} 라인 헤더 제목</div>
          <input
            type="text"
            style="width:100%;"
            value="${escapeAttr(headerVal)}"
            placeholder="예: ${lineKey}(M10R 16BB 156HC TOPCon 국내향 2등급)"
            data-on-input="${toolAction("updateLineHeaderTitle", lineKey)}"
          />
        </div>
      `;
    })
    .join("");
}

function updateLineHeaderTitle(lineKey, value) {
  if (!state.lineNotices[lineKey]) state.lineNotices[lineKey] = {};
  state.lineNotices[lineKey].headerTitle = value;
  saveState();
  buildFullNoticeOutputs();
}

function formatKoreanDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${m}/${d}(${days[dt.getDay()]})`;
}

function onNoticeManualInput() {
  hasManualNoticeEdits = true;
}

function resetNoticeManualEdits() {
  hasManualNoticeEdits = false;
  buildFullNoticeOutputs();
  showToast("공지문 서식 및 내용이 오더 기준으로 초기화되었습니다.");
}

function execNoticeFormat(cmd, value = null) {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;
  previewEl.focus();
  document.execCommand(cmd, false, value);
  hasManualNoticeEdits = true;
}

function applyNoticeFontFamily(fontFamily) {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl || !fontFamily) return;

  const sel = window.getSelection();
  const hasRangeSelection =
    sel &&
    sel.rangeCount > 0 &&
    !sel.isCollapsed &&
    previewEl.contains(sel.anchorNode);

  if (hasRangeSelection) {
    previewEl.focus();
    document.execCommand("fontName", false, fontFamily);
    previewEl.querySelectorAll("font[face]").forEach((fontEl) => {
      const span = document.createElement("span");
      span.style.fontFamily = fontEl.getAttribute("face") || fontFamily;
      span.innerHTML = fontEl.innerHTML;
      fontEl.replaceWith(span);
    });
    hasManualNoticeEdits = true;
    showToast("선택 영역의 글꼴이 변경되었습니다.");
  } else {
    state.noticeFontFamily = fontFamily;
    previewEl.style.fontFamily = fontFamily;
    saveState();
    showToast("공지문 전체 기본 글꼴이 변경되었습니다.");
  }
}

function applyNoticeFontSize(sizePx) {
  const selEl = document.getElementById("noticeFontSizeSelect");
  if (!sizePx) return;
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;

  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !previewEl.contains(sel.anchorNode)) {
    showToast("크기를 변경할 문구를 먼저 드래그해 주세요.");
    if (selEl) selEl.value = "";
    return;
  }

  const range = sel.getRangeAt(0);
  const span = document.createElement("span");
  span.style.fontSize = sizePx;
  try {
    range.surroundContents(span);
  } catch (e) {
    const fragment = range.extractContents();
    span.appendChild(fragment);
    range.insertNode(span);
  }
  sel.removeAllRanges();
  hasManualNoticeEdits = true;
  if (selEl) selEl.value = "";
}

function applyNoticeTextColor(colorHex) {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !previewEl.contains(sel.anchorNode)) {
    showToast("색상을 변경할 문구를 먼저 드래그해 주세요.");
    return;
  }
  previewEl.focus();
  document.execCommand("foreColor", false, colorHex);
  hasManualNoticeEdits = true;
}

function applyNoticeHighlight(bgColor) {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !previewEl.contains(sel.anchorNode)) {
    showToast("강조할 문구를 먼저 드래그해 주세요.");
    return;
  }
  previewEl.focus();
  if (!document.execCommand("hiliteColor", false, bgColor)) {
    document.execCommand("backColor", false, bgColor);
  }
  hasManualNoticeEdits = true;
}

function buildFullNoticeOutputs() {
  const previewEl = document.getElementById("finalNoticeOutput");
  if (!previewEl) return;

  const fontSelectEl = document.getElementById("noticeFontFamilySelect");
  const activeFont = state.noticeFontFamily || "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
  previewEl.style.fontFamily = activeFont;
  if (fontSelectEl) fontSelectEl.value = activeFont;

  if (hasManualNoticeEdits) return;

  const dateLabel = formatKoreanDate(state.noticeDate);
  const rawWriter = (state.writerName || "").trim();
  const writerLine = !rawWriter
    ? "모듈생산팀 임현수 입니다."
    : rawWriter.endsWith("입니다.") || rawWriter.endsWith("입니다")
    ? (rawWriter.endsWith(".") ? rawWriter : `${rawWriter}.`)
    : `${rawWriter} 입니다.`;
  const htmlLines = [
    `<div>안녕하십니까.</div>`,
    `<div>${escapeHtml(writerLine)}</div>`,
    `<div class="notice-spacer">&nbsp;</div>`,
    `<div>${escapeHtml(dateLabel)} 모듈 생산오더 송부 드리오니 업무에 참고하여 주시기 바랍니다.</div>`,
    `<div class="notice-spacer">&nbsp;</div>`,
    `<div>BOM 조회 : ${escapeHtml(state.bomRef)}</div>`,
    `<div class="notice-spacer">&nbsp;</div>`,
    `<div>--------------------------------------------------------------------------------------------------------------</div>`
  ];

  (state.headerNotice || "").split(/\r?\n/).forEach((line) => {
    if (line.trim() === "") {
      htmlLines.push(`<div class="notice-spacer">&nbsp;</div>`);
    } else {
      htmlLines.push(`<div>${escapeHtml(line)}</div>`);
    }
  });

  htmlLines.push(`<div>--------------------------------------------------------------------------------------------------------------</div>`);

  ["J1", "J2", "J3"].forEach((lineKey, lineIdx) => {
    if (lineIdx > 0) {
      htmlLines.push(`<div class="notice-spacer">&nbsp;</div>`);
    }
    const headerTitle = (state.lineNotices[lineKey]?.headerTitle || `${lineKey}()`).trim();
    htmlLines.push(`<div class="notice-line-header">${escapeHtml(headerTitle)}</div>`);

    const lineOrders = state.orders
      .filter((o) => normalizeLineGroup(o.line) === lineKey)
      .sort((a, b) => a.seq - b.seq);

    lineOrders.forEach((ord, idx) => {
      if (idx > 0) {
        htmlLines.push(`<div class="notice-spacer">&nbsp;</div>`);
      }
      const statusLabel = ord.status || (idx === 0 ? "현재 오더" : "생성 오더");
      const cleanSummary = (ord.summaryTitle || "").trim().replace(/^\/+\s*/, "").trim();
      const summarySuffix = cleanSummary ? ` / ${cleanSummary}` : "";
      htmlLines.push(`<div class="notice-order-title">${idx + 1}. ${escapeHtml(statusLabel)} (${escapeHtml(ord.orderNo)})${escapeHtml(summarySuffix)}</div>`);

      if (ord.materialCode) {
        htmlLines.push(`<div class="notice-detail-line">: 모델코드 ${escapeHtml(ord.materialCode)}</div>`);
      }
      if (ord.bom) {
        htmlLines.push(`<div class="notice-detail-line">: BOM ${escapeHtml(ord.bom)}</div>`);
      }
      if ((ord.changePoint || "").trim()) {
        htmlLines.push(`<div class="notice-detail-line">: 변경점 - ${escapeHtml(ord.changePoint.trim())}</div>`);
      }

      const cellSpecLine = buildNoticeCellSpec(ord);
      if (cellSpecLine) {
        htmlLines.push(`<div class="notice-detail-line">: ${escapeHtml(cellSpecLine)}</div>`);
      }

      if ((ord.transitionText || "").trim()) {
        htmlLines.push(`<div class="notice-detail-line">: ${escapeHtml(ord.transitionText.trim())}</div>`);
      }
      getOrderExtras(ord).forEach((extraItem) => {
        htmlLines.push(`<div class="notice-detail-line">: ${escapeHtml(extraItem)}</div>`);
      });
    });
  });

  previewEl.innerHTML = htmlLines.join("");
}

function renderMasterTable() {
  const tbody = document.getElementById("masterTableBody");
  if (!state.materials.length) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:16px;">등록된 자재코드가 없습니다.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.materials
    .map(
      (m) => `
      <tr>
        <td><strong>${escapeHtml(m.code)}</strong></td>
        <td>${escapeHtml(m.bom || "-")}</td>
        <td>${escapeHtml(m.prodSize || "-")}</td>
        <td>${escapeHtml(m.cellSize || "-")}</td>
        <td>${escapeHtml(m.bbSpec || "-")}</td>
        <td>${escapeHtml(m.vendor || "-")}</td>
        <td>${escapeHtml(m.cellType1 || "-")}</td>
        <td>${escapeHtml(m.cellType2 || "-")}</td>
        <td>${escapeHtml(m.prodInfo || "-")}</td>
        <td>
          <button class="btn" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("editMaterialMaster", m.code, m.bom || "")}">수정</button>
          <button class="btn btn-danger" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("deleteMaterialMaster", m.code, m.bom || "")}">삭제</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderMixingPresetsTable() {
  const tbody = document.getElementById("mixingPresetsBody");
  if (!tbody) return;
  if (!state.mixingPresets.length) {
    tbody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:var(--text-muted); padding:14px;">등록된 믹싱 비율이 없습니다. 오더 등록 시 공란으로 표시됩니다.</td></tr>`;
    return;
  }
  tbody.innerHTML = state.mixingPresets
    .map(
      (txt, idx) => `
      <tr>
        <td>
          <input type="text" style="width:100%;" value="${escapeAttr(txt)}" data-on-change="${toolAction("updateMixingPreset", idx)}" />
        </td>
        <td>
          <button class="btn btn-danger" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("deleteMixingPreset", idx)}">삭제</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderPresetManagementTables() {
  const cpBody = document.getElementById("changePresetsBody");
  if (cpBody) {
    if (!state.changePresets.length) {
      cpBody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:var(--text-muted); padding:12px;">등록된 변경점 문구가 없습니다.</td></tr>`;
    } else {
      cpBody.innerHTML = state.changePresets
        .map(
          (txt, idx) => `
          <tr>
            <td>
              <input type="text" style="width:100%;" value="${escapeAttr(txt)}" data-on-change="${toolAction("updateChangePointPreset", idx)}" />
            </td>
            <td>
              <button class="btn btn-danger" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("deleteChangePointPreset", idx)}">삭제</button>
            </td>
          </tr>
        `
        )
        .join("");
    }
  }

  const trBody = document.getElementById("transitionPresetsBody");
  if (trBody) {
    if (!state.transitionPresets.length) {
      trBody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:var(--text-muted); padding:12px;">등록된 전환 안내 문구가 없습니다.</td></tr>`;
    } else {
      trBody.innerHTML = state.transitionPresets
        .map(
          (txt, idx) => `
          <tr>
            <td>
              <input type="text" style="width:100%;" value="${escapeAttr(txt)}" data-on-change="${toolAction("updateTransitionPreset", idx)}" />
            </td>
            <td>
              <button class="btn btn-danger" style="padding:3px 7px; font-size:11px;" data-on-click="${toolAction("deleteTransitionPreset", idx)}">삭제</button>
            </td>
          </tr>
        `
        )
        .join("");
    }
  }
}

/* 벤토 그리드 위치 이동(드래그 앤 드롭), 크기 조절 및 잠금 기능 */
let draggedTileId = null;
let draggedLayoutKey = null;

function toggleBentoLock() {
  state.layoutLocked = !state.layoutLocked;
  applyBentoLayout();
  saveState();
  showToast(state.layoutLocked ? "그리드 위치와 크기가 잠겼습니다." : "그리드 편집 잠금이 해제되었습니다.");
}

function applyBentoLayout() {
  const isLocked = Boolean(state.layoutLocked);

  document.querySelectorAll(".bento-lock-btn").forEach((btn) => {
    btn.textContent = isLocked ? "🔒 잠금 해제" : "🔓 배치 잠금";
    btn.classList.toggle("btn-warn-action", isLocked);
  });

  document.querySelectorAll(".bento-guide-text").forEach((el) => {
    el.innerHTML = isLocked
      ? "🔒 현재 <strong>그리드 배치 잠금</strong> 상태입니다. 크기 조절이나 위치 이동이 필요하면 우측 <strong>잠금 해제</strong> 버튼을 눌러주세요."
      : "💡 각 블록 상단의 <strong>⋮⋮ 이동</strong> 핸들을 드래그해 위치를 바꾸고, 우측 버튼 또는 하단 <strong>═</strong> 핸들로 <strong>너비 및 높이</strong>를 조절할 수 있습니다.";
  });

  document.querySelectorAll(".bento-grid[data-layout-key]").forEach((grid) => {
    const layoutKey = grid.dataset.layoutKey;
    const layout = state.bentoLayouts?.[layoutKey] || DEFAULT_BENTO_LAYOUTS[layoutKey];
    if (!layout) return;

    grid.classList.toggle("layout-locked", isLocked);

    (layout.order || []).forEach((tileId) => {
      const tile = grid.querySelector(`.bento-tile[data-tile-id="${tileId}"]`);
      if (tile) grid.appendChild(tile);
    });

    grid.querySelectorAll(".bento-tile").forEach((tile) => {
      const tileId = tile.dataset.tileId;
      const cfg = layout.tiles?.[tileId] || { cols: 6, minHeight: 0, rowSpan: 1 };

      tile.setAttribute("draggable", isLocked ? "false" : "true");

      tile.classList.remove("bento-col-5", "bento-col-6", "bento-col-7", "bento-col-12");
      tile.classList.add(`bento-col-${cfg.cols || 6}`);

      if (cfg.rowSpan && cfg.rowSpan > 1) {
        tile.style.gridRow = `span ${cfg.rowSpan}`;
      } else {
        tile.style.gridRow = "";
      }

      if (cfg.minHeight && cfg.minHeight > 0) {
        tile.style.height = `${cfg.minHeight}px`;
        tile.style.minHeight = `${cfg.minHeight}px`;
      } else {
        tile.style.height = "";
        tile.style.minHeight = "";
      }

      const previewArea = tile.querySelector(".notice-preview-area");
      if (previewArea) {
        previewArea.style.minHeight = "0px";
        previewArea.style.maxHeight = "none";
      }

      const tableWrap = tile.querySelector(".table-wrap");
      if (tableWrap) {
        if (cfg.minHeight && cfg.minHeight > 0) {
          tableWrap.style.maxHeight = `${Math.max(160, cfg.minHeight - 90)}px`;
        } else {
          tableWrap.style.maxHeight = "";
        }
      }

      const ctrlBox = tile.querySelector(`[data-tile-controls="${tileId}"]`);
      if (ctrlBox) {
        const hLabel = cfg.minHeight && cfg.minHeight > 0 ? `${cfg.minHeight}px` : "자동";
        ctrlBox.innerHTML = [5, 6, 7, 12]
          .map(
            (colNum) =>
              `<button type="button" class="tile-size-btn ${cfg.cols === colNum ? "active" : ""}" data-on-click="${toolAction("setBentoTileCols", layoutKey, tileId, colNum)}" title="가로 ${colNum}칸 너비로 변경">${colNum}칸</button>`
          )
          .join("") +
          `<button type="button" class="tile-size-btn" data-on-click="${toolAction("adjustBentoTileHeight", layoutKey, tileId, -100)}" title="높이 줄이기 (-100px)">H-</button>` +
          `<span style="font-size:10px; color:var(--text-muted); padding:0 2px; min-width:34px; text-align:center;" title="현재 설정 높이">${escapeHtml(hLabel)}</span>` +
          `<button type="button" class="tile-size-btn" data-on-click="${toolAction("adjustBentoTileHeight", layoutKey, tileId, 100)}" title="높이 늘리기 (+100px)">H+</button>`;
      }
    });
  });
}

function setBentoTileCols(layoutKey, tileId, cols) {
  if (state.layoutLocked) return;
  const layout = state.bentoLayouts?.[layoutKey];
  if (!layout) return;
  if (!layout.tiles[tileId]) layout.tiles[tileId] = { cols, minHeight: 0, rowSpan: 1 };
  layout.tiles[tileId].cols = cols;
  applyBentoLayout();
  saveState();
}

function adjustBentoTileHeight(layoutKey, tileId, delta) {
  if (state.layoutLocked) return;
  const layout = state.bentoLayouts?.[layoutKey];
  if (!layout) return;
  const tileEl = document.querySelector(`.bento-grid[data-layout-key="${layoutKey}"] .bento-tile[data-tile-id="${tileId}"]`);
  if (!layout.tiles[tileId]) layout.tiles[tileId] = { cols: 6, minHeight: 0, rowSpan: 1 };
  const currentH = layout.tiles[tileId].minHeight || (tileEl ? Math.round(tileEl.offsetHeight) : 320);
  const nextH = Math.max(180, Math.min(2400, currentH + delta));
  layout.tiles[tileId].minHeight = nextH;
  applyBentoLayout();
  saveState();
}

function resetBentoLayout(layoutKey) {
  if (state.layoutLocked) {
    showToast("배치가 잠겨 있습니다. 먼저 '잠금 해제'를 눌러주세요.");
    return;
  }
  if (layoutKey && DEFAULT_BENTO_LAYOUTS[layoutKey]) {
    state.bentoLayouts[layoutKey] = structuredClone(DEFAULT_BENTO_LAYOUTS[layoutKey]);
  } else {
    state.bentoLayouts = structuredClone(DEFAULT_BENTO_LAYOUTS);
  }
  applyBentoLayout();
  saveState();
  showToast("그리드 크기와 위치가 기본값으로 초기화되었습니다.");
}

function initBentoGridInteractions() {
  document.querySelectorAll(".bento-grid[data-layout-key]").forEach((grid) => {
    const layoutKey = grid.dataset.layoutKey;
    const tiles = grid.querySelectorAll(".bento-tile");

    tiles.forEach((tile) => {
      if (!tile.querySelector(".tile-resize-bottom")) {
        const bottomHandle = document.createElement("div");
        bottomHandle.className = "tile-resize-bottom";
        bottomHandle.title = "드래그하여 블록 높이를 상/하로 조절";
        bottomHandle.textContent = "═";
        tile.appendChild(bottomHandle);

        bottomHandle.addEventListener("mousedown", (e) => {
          if (state.layoutLocked) return;
          e.preventDefault();
          e.stopPropagation();

          const tileId = tile.dataset.tileId;
          const layout = state.bentoLayouts?.[layoutKey];
          if (!layout) return;
          if (!layout.tiles[tileId]) layout.tiles[tileId] = { cols: 6, minHeight: 0, rowSpan: 1 };

          const startY = e.clientY;
          const startHeight = tile.offsetHeight;
          bottomHandle.classList.add("active");
          document.body.style.cursor = "ns-resize";

          const onMouseMove = (moveEvt) => {
            const diffY = moveEvt.clientY - startY;
            const newHeight = Math.max(180, Math.min(2400, Math.round(startHeight + diffY)));
            layout.tiles[tileId].minHeight = newHeight;
            applyBentoLayout();
          };

          const onMouseUp = () => {
            bottomHandle.classList.remove("active");
            document.body.style.cursor = "";
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
            saveState();
          };

          window.addEventListener("mousemove", onMouseMove);
          window.addEventListener("mouseup", onMouseUp);
        });
      }

      tile.addEventListener("dragstart", (e) => {
        if (state.layoutLocked) {
          e.preventDefault();
          return;
        }
        if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(e.target.tagName)) {
          e.preventDefault();
          return;
        }
        draggedTileId = tile.dataset.tileId;
        draggedLayoutKey = layoutKey;
        tile.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedTileId);
      });

      tile.addEventListener("dragend", () => {
        tile.classList.remove("dragging");
        grid.querySelectorAll(".bento-tile").forEach((t) => t.classList.remove("drag-over"));
        draggedTileId = null;
        draggedLayoutKey = null;
      });

      tile.addEventListener("dragover", (e) => {
        if (state.layoutLocked) return;
        if (!draggedTileId || draggedLayoutKey !== layoutKey || draggedTileId === tile.dataset.tileId) return;
        e.preventDefault();
        tile.classList.add("drag-over");
      });

      tile.addEventListener("dragleave", () => {
        tile.classList.remove("drag-over");
      });

      tile.addEventListener("drop", (e) => {
        if (state.layoutLocked) return;
        e.preventDefault();
        tile.classList.remove("drag-over");
        const targetId = tile.dataset.tileId;
        if (!draggedTileId || draggedLayoutKey !== layoutKey || draggedTileId === targetId) return;

        const orderArr = [...(state.bentoLayouts[layoutKey].order || DEFAULT_BENTO_LAYOUTS[layoutKey].order)];
        const fromIdx = orderArr.indexOf(draggedTileId);
        const toIdx = orderArr.indexOf(targetId);
        if (fromIdx === -1 || toIdx === -1) return;

        orderArr.splice(fromIdx, 1);
        orderArr.splice(toIdx, 0, draggedTileId);
        state.bentoLayouts[layoutKey].order = orderArr;
        applyBentoLayout();
        saveState();
        showToast("그리드 블록 위치가 변경되었습니다.");
      });
    });
  });
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

/* 초기 실행 */
(function init() {
  applyTheme();
  initBentoGridInteractions();
  renderExtraRemarkInputs([""]);
  renderAll();
  updateMasterPreview();
  const initialLine = document.getElementById("orderLine").value;
  document.getElementById("orderSeq").value = getNextSeqForLine(initialLine);
  document.getElementById("mixingType").value = getDefaultMixingValue();
  if (state.materials.length > 0) {
    document.getElementById("bomCode").value = state.materials[0].bom || "";
  }
  updateLivePreview();
})();


bindToolActions({
  addChangePointPreset: () => addChangePointPreset(),
  addExtraRemarkRow: () => addExtraRemarkRow(),
  addMixingPreset: () => addMixingPreset(),
  addTransitionPreset: () => addTransitionPreset(),
  adjustBentoTileHeight: (event, element, args) => adjustBentoTileHeight(args[0], args[1], args[2]),
  applyCustomNoticeTextColor: (event, element) => applyNoticeTextColor(element.value),
  applyNoticeFontFamily: (event, element) => applyNoticeFontFamily(element.value),
  applyNoticeFontSize: (event, element) => applyNoticeFontSize(element.value),
  applyNoticeHighlight: (event, element, args) => applyNoticeHighlight(args[0]),
  applyNoticeTextColor: (event, element, args) => applyNoticeTextColor(args[0]),
  autoFixValidationErrors: (event) => autoFixValidationErrors(event),
  chooseBackupFile: () => document.getElementById('importFileInput').click(),
  clearAllOrders: () => clearAllOrders(),
  closeCustomModal: (event, element, args) => closeCustomModal(args[0]),
  copyFullNotice: () => copyFullNotice(),
  copyGeneratedRemark: () => copyGeneratedRemark(),
  deleteChangePointPreset: (event, element, args) => deleteChangePointPreset(args[0]),
  deleteMaterialMaster: (event, element, args) => deleteMaterialMaster(args[0], args[1]),
  deleteMixingPreset: (event, element, args) => deleteMixingPreset(args[0]),
  deleteOrderItem: (event, element, args) => deleteOrderItem(args[0]),
  deleteTransitionPreset: (event, element, args) => deleteTransitionPreset(args[0]),
  dismissOnBackdrop: (event, element) => { if (event.target === element) closeCustomModal(false); },
  editMaterialMaster: (event, element, args) => editMaterialMaster(args[0], args[1]),
  editOrderItem: (event, element, args) => editOrderItem(args[0]),
  execNoticeFormat: (event, element, args) => execNoticeFormat(args[0]),
  exportBackupJson: () => exportBackupJson(),
  handleExcelFileUpload: (event) => handleExcelFileUpload(event),
  importBackupJson: (event) => importBackupJson(event),
  keepNoticeSelection: (event) => { if (!event.target.matches('select, input')) event.preventDefault(); },
  onChangePointSelect: () => onChangePointSelect(),
  onMaterialSelectChange: () => onMaterialSelectChange(),
  onNextOrderSelect: () => onNextOrderSelect(),
  onNoticeManualInput: () => onNoticeManualInput(),
  onOrderLineChange: () => onOrderLineChange(),
  onOrderNoInput: () => onOrderNoInput(),
  onTransitionTemplateSelect: () => onTransitionTemplateSelect(),
  openExcelImport: (event) => openExcelImport(event),
  removeExtraRemarkRow: (event, element, args) => removeExtraRemarkRow(args[0]),
  resetBentoLayout: (event, element, args) => resetBentoLayout(args[0]),
  resetMasterForm: () => resetMasterForm(),
  resetNoticeManualEdits: () => resetNoticeManualEdits(),
  resetOrderForm: () => resetOrderForm(),
  saveAllAndRender: () => saveAllAndRender(),
  saveHeaderNotice: () => saveHeaderNotice(),
  saveMaterialMaster: () => saveMaterialMaster(),
  saveOrderItem: () => saveOrderItem(),
  selectOrderLineFilter: (event, element, args) => selectOrderLineFilter(args[0]),
  setBentoTileCols: (event, element, args) => setBentoTileCols(args[0], args[1], args[2]),
  showOrderValidationDetail: (event, element, args) => showOrderValidationDetail(args[0]),
  switchTab: (event, element, args) => switchTab(args[0]),
  toggleBentoLock: () => toggleBentoLock(),
  toggleTheme: () => toggleTheme(),
  updateChangePointPreset: (event, element, args) => updateChangePointPreset(args[0], element.value),
  updateLineHeaderTitle: (event, element, args) => updateLineHeaderTitle(args[0], element.value),
  updateLivePreview: () => updateLivePreview(),
  updateMasterPreview: () => updateMasterPreview(),
  updateMixingPreset: (event, element, args) => updateMixingPreset(args[0], element.value),
  updateTransitionPreset: (event, element, args) => updateTransitionPreset(args[0], element.value),
});
