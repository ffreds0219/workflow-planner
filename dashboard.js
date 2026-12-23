const STORAGE_KEY = 'workflow_app_data_v2_2';

const DEFAULT_BASIC_NAV_ORDER = ['all', 'today', 'upcoming', 'overdue', 'important', 'completed'];
const DEFAULT_RECORD_NAV_ORDER = ['weekly', 'monthly', 'journal', 'performance', 'memo'];
const DEFAULT_TOOL_NAV_ORDER = ['tool_bom', 'tool_cell_inbound', 'tool_cell_mixing', 'tool_prod_order', 'tool_test_plan'];
const DEFAULT_SIDEBAR_SECTION_ORDER = ['basic', 'record', 'tool', 'folder'];

const BASIC_NAV_META = {
  all: {
    label: '전체 업무',
    badgeId: 'badge-all',
    badgeClass: '',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
  },
  today: {
    label: '오늘 할 일',
    badgeId: 'badge-today',
    badgeClass: '',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
  },
  upcoming: {
    label: '예정',
    badgeId: 'badge-upcoming',
    badgeClass: '',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
  },
  overdue: {
    label: '기한초과',
    badgeId: 'badge-overdue',
    badgeClass: '',
    icon: `<svg class="icon-svg" style="color:#F87171;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
  },
  important: {
    label: '중요 업무',
    badgeId: 'badge-important',
    badgeClass: '',
    icon: `<svg class="icon-svg" style="color:#FBBF24;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
  },
  completed: {
    label: '완료',
    badgeId: 'badge-completed',
    badgeClass: '',
    icon: `<svg class="icon-svg" style="color:#34D399;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
  }
};

const RECORD_NAV_META = {
  weekly: {
    label: '주간 캘린더',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="22"/><line x1="15" y1="10" x2="15" y2="22"/></svg>`
  },
  monthly: {
    label: '월간 캘린더',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
  },
  journal: {
    label: '업무 일지',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
  },
  performance: {
    label: '성과 관리',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>`
  },
  memo: {
    label: '메모장',
    badgeId: 'badge-memo',
    icon: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="14 3 14 9 20 9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`
  }
};

const TOOL_NAV_META = {
  tool_bom: {
    label: 'BOM 관리 시스템',
    file: 'bom.html',
    icon: `<svg class="icon-svg" style="color:#38BDF8;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>`
  },
  tool_cell_inbound: {
    label: 'Cell 입고 관리',
    file: 'cell-inbound.html',
    icon: `<svg class="icon-svg" style="color:#FBBF24;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`
  },
  tool_cell_mixing: {
    label: 'Cell Mixing 최적화',
    file: 'cell-mixing.html',
    icon: `<svg class="icon-svg" style="color:#A78BFA;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  },
  tool_prod_order: {
    label: '생산오더 검증',
    file: 'production-order.html',
    icon: `<svg class="icon-svg" style="color:#F87171;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
  },
  tool_test_plan: {
    label: '테스트 플랜 회의록',
    file: 'test-plans.html',
    icon: `<svg class="icon-svg" style="color:#34D399;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`
  }
};

function getTodayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysToStr(dateStr, days) {
  const base = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  base.setDate(base.getDate() + days);
  return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
}

function addMonthsToStr(dateStr, months) {
  const base = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  base.setMonth(base.getMonth() + months);
  return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHTML(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function createInitialData() {
  const today = getTodayStr(0);
  const yesterday = getTodayStr(-1);
  const tomorrow = getTodayStr(1);
  const nextWeek = getTodayStr(4);

  return {
    theme: 'light',
    sidebarCollapsed: false,
    currentView: 'inbox',
    displayMode: 'list',
    sortBy: 'manual',
    sortDir: 'asc',
    selectedJournalDate: today,
    basicNavOrder: [...DEFAULT_BASIC_NAV_ORDER],
    recordNavOrder: [...DEFAULT_RECORD_NAV_ORDER],
    toolNavOrder: [...DEFAULT_TOOL_NAV_ORDER],
    sidebarSectionOrder: [...DEFAULT_SIDEBAR_SECTION_ORDER],
    folders: [
      { id: 'f_plan', name: '생산 계획', color: '#38BDF8', order: 0 },
      { id: 'f_mat', name: '자재/구매', color: '#10B981', order: 1 },
      { id: 'f_imp', name: '개선 과제', color: '#F59E0B', order: 2 },
      { id: 'f_gen', name: '일반 업무', color: '#A78BFA', order: 3 }
    ],
    tasks: [
      {
        id: 't_1',
        title: '신규 태양광 모듈 라인 설비 레이아웃 검토',
        folderId: 'inbox',
        stagedFolderId: 'inbox',
        status: 'todo',
        priority: 'medium',
        dueDate: tomorrow,
        recurrence: 'none',
        important: false,
        memo: '수집함에서 폴더를 지정한 뒤 [할 일 등록] 버튼을 눌러 정식 업무로 분류하세요.',
        subtasks: [
          { id: 's_1', text: '공정별 작업 동선 도면 확인', done: true },
          { id: 's_2', text: '유틸리티 배관 위치 최종 점검', done: false }
        ],
        order: 0,
        createdAt: yesterday,
        completedAt: null
      },
      {
        id: 't_2',
        title: '주간 생산 실적 및 수율 보고서 작성',
        folderId: 'f_plan',
        status: 'inprogress',
        priority: 'high',
        dueDate: today,
        recurrence: 'weekly',
        important: true,
        memo: '라인별 가동률과 핵심 불량 유형 추이를 요약하여 공유합니다.',
        subtasks: [
          { id: 's_3', text: '라인별 일일 생산량 집계', done: true },
          { id: 's_4', text: '주요 지연 사유 코멘트 정리', done: false }
        ],
        order: 1,
        createdAt: yesterday,
        completedAt: null
      },
      {
        id: 't_3',
        title: '핵심 원자재 안전재고 기준점 점검 및 발주 확인',
        folderId: 'f_mat',
        status: 'done',
        priority: 'high',
        dueDate: today,
        recurrence: 'monthly',
        important: true,
        memo: '차월 생산 계획 대비 리드타임 반영 완료.',
        subtasks: [],
        order: 2,
        createdAt: yesterday,
        completedAt: today
      },
      {
        id: 't_4',
        title: '협력사 납기 지연 건 일정 재조율 회신',
        folderId: 'f_mat',
        status: 'todo',
        priority: 'high',
        dueDate: yesterday,
        recurrence: 'none',
        important: false,
        memo: '입고 예정일 재확인 필요.',
        subtasks: [],
        order: 3,
        createdAt: getTodayStr(-3),
        completedAt: null
      },
      {
        id: 't_5',
        title: '작업 표준서(SOP) 개정 초안 검토',
        folderId: 'f_imp',
        status: 'hold',
        priority: 'low',
        dueDate: nextWeek,
        recurrence: 'none',
        important: false,
        memo: '현장 엔지니어 의견 수렴 후 확정 예정.',
        subtasks: [],
        order: 4,
        createdAt: today,
        completedAt: null
      }
    ],
    journals: {
      [today]: {
        date: today,
        folderId: 'f_plan',
        isKeyResult: true,
        mainWork: '- 주간 생산 실적 데이터 취합 및 수율 분석 완료\n- 핵심 원자재 안전재고 기준점 점검 및 발주 확정',
        issues: '일부 공정 데이터 수기 입력 지연 이슈 발견 → 표준 양식 통일로 취합 시간 단축',
        metrics: [
          { label: '주간 목표 생산 달성률', value: '102.4%' },
          { label: '데이터 취합 시간 절감', value: '30분/일' }
        ],
        nextPlan: '- 신규 라인 설비 레이아웃 유관 부서 협의'
      },
      [yesterday]: {
        date: yesterday,
        folderId: 'f_imp',
        isKeyResult: true,
        mainWork: '- 라인 전환(Model Change) 셋업 시간 단축 개선안 현장 적용',
        issues: '지그 교체 순서 표준화 및 체크리스트 부착으로 오작업 방지',
        metrics: [
          { label: '라인 전환 셋업 시간 단축', value: '18% 개선' }
        ],
        nextPlan: '- 주간 생산 실적 및 수율 보고서 작성'
      }
    },
    memos: []
  };
}

let state = null;
let activeTaskId = null;
let selectedTaskIds = new Set();
let undoSnapshot = null;
let calendarRefDate = new Date();
let dragContext = null;
let toastActionHandlers = {};

function normalizeNavOrder(savedOrder, defaultOrder) {
  if (!Array.isArray(savedOrder)) return [...defaultOrder];
  const valid = savedOrder.filter(id => defaultOrder.includes(id));
  defaultOrder.forEach(id => {
    if (!valid.includes(id)) valid.push(id);
  });
  return valid;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('workflow_app_data_v2_1') || localStorage.getItem('workflow_app_data_v3');
    if (raw) {
      state = JSON.parse(raw);
      if (typeof state.sidebarCollapsed !== 'boolean') state.sidebarCollapsed = false;
      if (!state.folders) state.folders = [];
      if (!state.tasks) state.tasks = [];
      if (!state.journals) state.journals = {};
      if (!state.memos) state.memos = [];
      state.basicNavOrder = normalizeNavOrder(state.basicNavOrder, DEFAULT_BASIC_NAV_ORDER);
      state.recordNavOrder = normalizeNavOrder(state.recordNavOrder, DEFAULT_RECORD_NAV_ORDER);
      state.toolNavOrder = normalizeNavOrder(state.toolNavOrder, DEFAULT_TOOL_NAV_ORDER);
      state.sidebarSectionOrder = normalizeNavOrder(state.sidebarSectionOrder, DEFAULT_SIDEBAR_SECTION_ORDER);
      if (state.currentView === 'tool_bom_forecast') state.currentView = 'inbox';
    } else {
      state = createInitialData();
      saveState();
    }
  } catch (e) {
    state = createInitialData();
  }
}

function saveState(nextState = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    state = nextState;
    if (window.FirebaseSync && typeof window.FirebaseSync.scheduleUpload === 'function') {
      window.FirebaseSync.scheduleUpload();
    }
    return true;
  } catch (e) {
    showToast('저장 공간이 부족합니다.');
    return false;
  }
}

function captureUndoSnapshot() {
  undoSnapshot = JSON.stringify({
    folders: state.folders,
    tasks: state.tasks,
    journals: state.journals
  });
}

function executeUndo() {
  if (!undoSnapshot) return;
  const restored = JSON.parse(undoSnapshot);
  state.folders = restored.folders;
  state.tasks = restored.tasks;
  state.journals = restored.journals;
  undoSnapshot = null;
  selectedTaskIds.clear();
  saveState();
  renderAll();
  showToast('이전 상태로 복원되었습니다.');
}

// ========================================================================
// 토스트 & 커스텀 모달
// ========================================================================
function triggerToastAction(actionId, btnEl) {
  const fn = toastActionHandlers[actionId];
  if (fn) {
    fn();
    delete toastActionHandlers[actionId];
  }
  if (btnEl && btnEl.parentElement) btnEl.parentElement.remove();
}

function showToast(message, allowUndo = false, actionLabel = '', actionFn = null) {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast-item';
  let extraBtn = '';
  if (allowUndo) {
    extraBtn = `<button class="toast-undo-btn" data-on-click="undoAndDismissToast">되돌리기</button>`;
  } else if (actionLabel && typeof actionFn === 'function') {
    const actId = uid('toast_act');
    toastActionHandlers[actId] = actionFn;
    extraBtn = `<button class="toast-undo-btn" data-on-click="${actionData("triggerToastAction", actId)}">${escapeHTML(actionLabel)}</button>`;
  }
  el.innerHTML = `<span>${escapeHTML(message)}</span>${extraBtn}`;
  bindActions(el);
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 220);
  }, (allowUndo || actionLabel) ? 4500 : 2500);
}

let modalCallback = null;
function openModal({ title, body = '', showInput = false, defaultValue = '', confirmText = '확인', onConfirm }) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = body;
  const inputWrap = document.getElementById('modalInputWrap');
  const input = document.getElementById('modalInput');
  if (showInput) {
    inputWrap.classList.remove('hidden');
    input.value = defaultValue;
    setTimeout(() => input.focus(), 40);
  } else {
    inputWrap.classList.add('hidden');
  }
  const btn = document.getElementById('modalConfirmBtn');
  btn.textContent = confirmText;
  modalCallback = onConfirm;
  btn.onclick = () => {
    if (modalCallback) modalCallback(input.value);
    closeModal();
  };
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
  modalCallback = null;
}

// ========================================================================
// 테마 & 좌측 사이드바 접기/펼치기 통합 제어
// ========================================================================
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const iconWrap = document.getElementById('themeIconWrap');
  const textEl = document.getElementById('themeText');
  if (state.theme === 'dark') {
    iconWrap.innerHTML = `<svg class="icon-sm" style="color:#FBBF24;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    textEl.textContent = '라이트 모드';
  } else {
    iconWrap.innerHTML = `<svg class="icon-sm" style="color:#38BDF8;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    textEl.textContent = '다크 모드';
  }
  syncThemeToToolIframes();
}

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  saveState();
  applyTheme();
}

function isMobileViewport() {
  return window.innerWidth <= 900;
}

function applySidebarCollapsedState() {
  const sb = document.getElementById('sidebar');
  const toggleBtn = document.getElementById('unifiedSidebarToggleBtn');
  if (state.sidebarCollapsed) {
    sb.classList.add('desktop-collapsed');
    toggleBtn.classList.remove('hide-when-expanded');
  } else {
    sb.classList.remove('desktop-collapsed');
    toggleBtn.classList.add('hide-when-expanded');
  }
}

function handleSidebarHeaderClose() {
  if (isMobileViewport()) {
    toggleMobileSidebar(false);
  } else {
    state.sidebarCollapsed = true;
    saveState();
    applySidebarCollapsedState();
  }
}

function toggleSidebarUniversal() {
  if (isMobileViewport()) {
    const sb = document.getElementById('sidebar');
    toggleMobileSidebar(!sb.classList.contains('mobile-open'));
  } else {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    saveState();
    applySidebarCollapsedState();
  }
}

function toggleMobileSidebar(open) {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('mobileBackdrop');
  if (open) {
    sb.classList.add('mobile-open');
    bd.classList.remove('hidden');
  } else {
    sb.classList.remove('mobile-open');
    bd.classList.add('hidden');
  }
}

// ========================================================================
// 뷰 전환 & 빠른 수집
// ========================================================================
function setView(viewId) {
  state.currentView = viewId;
  selectedTaskIds.clear();
  saveState();
  toggleMobileSidebar(false);
  renderAll();
}

function setDisplayMode(mode) {
  state.displayMode = mode;
  saveState();
  renderTasks();
}

function handleQuickCapture(e) {
  e.preventDefault();
  const input = document.getElementById('quickCaptureInput');
  const title = input.value.trim();
  if (!title) return;

  const minOrder = state.tasks.length ? Math.min(...state.tasks.map(t => t.order)) - 1 : 0;
  state.tasks.unshift({
    id: uid('t'),
    title,
    folderId: 'inbox',
    stagedFolderId: 'inbox',
    status: 'todo',
    priority: 'medium',
    dueDate: getTodayStr(),
    recurrence: 'none',
    important: false,
    memo: '',
    subtasks: [],
    order: minOrder,
    createdAt: getTodayStr(),
    completedAt: null
  });

  input.value = '';

  if (state.currentView === 'inbox') {
    const searchEl = document.getElementById('searchInput');
    if (searchEl && searchEl.value) {
      searchEl.value = '';
      document.getElementById('taskSearchClearBtn')?.classList.add('hidden');
    }
    state.sortBy = 'manual';
    state.sortDir = 'asc';
    saveState();
    renderAll();
    showToast('수집함에 저장되었습니다.');
  } else {
    saveState();
    renderAll();
    showToast('수집함에 저장되었습니다.', false, '바로 보기', () => setView('inbox'));
  }
}

function addNewTaskInCurrentView(presetDate = '') {
  const isFolder = state.folders.some(f => f.id === state.currentView);
  const isInbox = state.currentView === 'inbox';
  const folderId = isFolder ? state.currentView : (isInbox ? 'inbox' : (state.folders[0]?.id || 'inbox'));
  const minOrder = state.tasks.length ? Math.min(...state.tasks.map(t => t.order)) - 1 : 0;

  const presetStatus = ['todo', 'inprogress', 'hold'].includes(state.currentView)
    ? state.currentView
    : (state.currentView === 'completed' ? 'done' : 'todo');

  const newTask = {
    id: uid('t'),
    title: '새 업무',
    folderId,
    stagedFolderId: 'inbox',
    status: presetStatus,
    priority: 'medium',
    dueDate: presetDate || (state.currentView === 'today' ? getTodayStr() : ''),
    recurrence: 'none',
    important: state.currentView === 'important',
    memo: '',
    subtasks: [],
    order: minOrder,
    createdAt: getTodayStr(),
    completedAt: presetStatus === 'done' ? getTodayStr() : null
  };
  state.tasks.unshift(newTask);
  saveState();
  renderAll();
  openDetailDrawer(newTask.id);
  setTimeout(() => {
    const el = document.getElementById('detailTitle');
    el.focus();
    el.select();
  }, 60);
}

// ========================================================================
// 폴더 관리
// ========================================================================
function openFolderModal(folderId = null) {
  const folder = folderId ? state.folders.find(f => f.id === folderId) : null;
  openModal({
    title: folder ? '폴더 이름 변경' : '새 업무 폴더 추가',
    showInput: true,
    defaultValue: folder ? folder.name : '',
    confirmText: folder ? '저장' : '추가',
    onConfirm: (val) => {
      const name = val.trim();
      if (!name) return;
      if (folder) {
        folder.name = name;
        showToast('폴더 이름이 변경되었습니다.');
      } else {
        const colors = ['#38BDF8', '#10B981', '#F59E0B', '#A78BFA', '#F472B6', '#FB923C'];
        state.folders.push({
          id: uid('f'),
          name,
          color: colors[state.folders.length % colors.length],
          order: state.folders.length
        });
        showToast('새 폴더가 추가되었습니다.');
      }
      saveState();
      renderAll();
    }
  });
}

function deleteFolder(e, folderId) {
  e.stopPropagation();
  const folder = state.folders.find(f => f.id === folderId);
  if (!folder) return;
  openModal({
    title: '폴더 삭제',
    body: `<strong>${escapeHTML(folder.name)}</strong> 폴더를 삭제하시겠습니까?<br/><span style="font-size:12px;">폴더 내 업무는 삭제되지 않고 '수집함'으로 이동합니다.</span>`,
    confirmText: '삭제',
    onConfirm: () => {
      captureUndoSnapshot();
      state.tasks.forEach(t => {
        if (t.folderId === folderId) {
          t.folderId = 'inbox';
          t.stagedFolderId = 'inbox';
        }
      });
      state.folders = state.folders.filter(f => f.id !== folderId);
      if (state.currentView === folderId) state.currentView = 'inbox';
      saveState();
      showToast('폴더가 삭제되었습니다.', true);
      renderAll();
    }
  });
}

// ========================================================================
// 통합 검색 & 정렬
// ========================================================================
function handleTaskSearchInput() {
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('taskSearchClearBtn');
  if (input.value.trim().length > 0) clearBtn.classList.remove('hidden');
  else clearBtn.classList.add('hidden');
  renderTasks();
}

function clearTaskSearch() {
  const input = document.getElementById('searchInput');
  input.value = '';
  document.getElementById('taskSearchClearBtn').classList.add('hidden');
  renderTasks();
  input.focus();
}

function handleSortChange(val) {
  state.sortBy = val;
  saveState();
  renderTasks();
}

function toggleSortDir() {
  state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
  saveState();
  renderTasks();
}

function getFilteredSortedTasks() {
  const q = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
  const today = getTodayStr();

  let list = state.tasks.filter(t => {
    if (state.currentView === 'inbox') return t.folderId === 'inbox';
    if (state.currentView === 'all') return t.folderId !== 'inbox';
    if (state.currentView === 'todo') return t.folderId !== 'inbox' && t.status === 'todo';
    if (state.currentView === 'inprogress') return t.folderId !== 'inbox' && t.status === 'inprogress';
    if (state.currentView === 'hold') return t.folderId !== 'inbox' && t.status === 'hold';
    if (state.currentView === 'today') return t.folderId !== 'inbox' && (t.dueDate === today || t.status === 'inprogress') && t.status !== 'done';
    if (state.currentView === 'upcoming') return t.dueDate && t.dueDate > today && t.status !== 'done';
    if (state.currentView === 'overdue') return t.dueDate && t.dueDate < today && t.status !== 'done';
    if (state.currentView === 'important') return t.important;
    if (state.currentView === 'completed') return t.status === 'done';
    return t.folderId === state.currentView;
  });

  if (q) {
    list = list.filter(t => {
      const folderName = getFolderName(t.folderId).toLowerCase();
      const subtaskMatch = (t.subtasks || []).some(s => (s.text || '').toLowerCase().includes(q));
      return t.title.toLowerCase().includes(q) ||
        (t.memo && t.memo.toLowerCase().includes(q)) ||
        folderName.includes(q) ||
        subtaskMatch;
    });
  }

  const dir = state.sortDir === 'asc' ? 1 : -1;
  const pWeight = { high: 1, medium: 2, low: 3 };

  list.sort((a, b) => {
    if (state.sortBy === 'manual') return (a.order - b.order) * dir;
    if (state.sortBy === 'dueDate') return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31') * dir;
    if (state.sortBy === 'priority') return (pWeight[a.priority] - pWeight[b.priority]) * dir;
    if (state.sortBy === 'createdAt') return (a.createdAt || '').localeCompare(b.createdAt || '') * dir;
    if (state.sortBy === 'title') return a.title.localeCompare(b.title, 'ko') * dir;
    return 0;
  });

  return list;
}

function ensureManualSortOrder(visibleTasks) {
  if (state.sortBy !== 'manual') {
    visibleTasks.forEach((t, idx) => { t.order = idx * 10; });
    state.sortBy = 'manual';
    state.sortDir = 'asc';
    showToast("순서가 변경되어 '직접 정리' 정렬로 전환되었습니다.");
  }
}

function moveTaskOrderMobile(e, taskId, direction) {
  e.stopPropagation();
  const visible = getFilteredSortedTasks();
  ensureManualSortOrder(visible);
  const idx = visible.findIndex(t => t.id === taskId);
  const targetIdx = idx + direction;
  if (idx < 0 || targetIdx < 0 || targetIdx >= visible.length) return;

  const tempOrder = visible[idx].order;
  visible[idx].order = visible[targetIdx].order;
  visible[targetIdx].order = tempOrder;
  saveState();
  renderTasks();
}

function handleTaskCompletionSideEffects(task, becameDone) {
  if (becameDone) {
    task.completedAt = getTodayStr();
    if (task.recurrence && task.recurrence !== 'none') {
      let nextDate = task.dueDate || getTodayStr();
      if (task.recurrence === 'daily') nextDate = addDaysToStr(nextDate, 1);
      else if (task.recurrence === 'weekly') nextDate = addDaysToStr(nextDate, 7);
      else if (task.recurrence === 'monthly') nextDate = addMonthsToStr(nextDate, 1);

      const copy = {
        ...JSON.parse(JSON.stringify(task)),
        id: uid('t'),
        status: 'todo',
        dueDate: nextDate,
        createdAt: getTodayStr(),
        completedAt: null,
        order: task.order - 1
      };
      copy.subtasks.forEach(s => { s.id = uid('s'); s.done = false; });
      state.tasks.unshift(copy);
      showToast(`반복 일정(${nextDate})이 자동 생성되었습니다.`);
    }
  } else {
    task.completedAt = null;
  }
}

// ========================================================================
// 드래그 앤 드롭 (사이드바 전체 항목 + 폴더 + 업무 목록 + 보드)
// ========================================================================
function handleNavDragStart(e, group, id) {
  dragContext = { type: 'nav', group, id };
  e.currentTarget.classList.add('dragging');
}

function handleNavDragOver(e, group, targetId) {
  e.preventDefault();
  if (!dragContext) return;
  if (dragContext.type === 'task') {
    if (group === 'basic' && ['all', 'today', 'upcoming', 'important', 'completed'].includes(targetId)) {
      e.currentTarget.classList.add('drop-target');
    }
  } else if (dragContext.type === 'nav' && dragContext.group === group && dragContext.id !== targetId) {
    e.currentTarget.classList.add('drag-over-bottom');
  }
}

function handleNavDragLeave(e) {
  e.currentTarget.classList.remove('drop-target', 'drag-over-bottom');
}

function handleNavDrop(e, group, targetId) {
  e.preventDefault();
  e.currentTarget.classList.remove('drop-target', 'drag-over-bottom');
  if (!dragContext) return;

  if (dragContext.type === 'task' && group === 'basic') {
    const task = state.tasks.find(t => t.id === dragContext.id);
    if (!task) return;

    if (targetId === 'all') {
      if (task.folderId === 'inbox') {
        const defaultFolder = state.folders[0]?.id;
        if (!defaultFolder) {
          showToast('먼저 업무 폴더를 생성해 주세요.');
          return;
        }
        captureUndoSnapshot();
        task.folderId = defaultFolder;
        delete task.stagedFolderId;
        saveState();
        showToast(`[${getFolderName(defaultFolder)}] 폴더에 정식 등록되었습니다.`, true);
        renderAll();
      }
    } else if (targetId === 'today') {
      captureUndoSnapshot();
      task.dueDate = getTodayStr();
      if (task.folderId === 'inbox' && state.folders[0]?.id) {
        task.folderId = state.folders[0].id;
        delete task.stagedFolderId;
      }
      saveState();
      showToast('마감일이 오늘로 설정되었습니다.', true);
      renderAll();
    } else if (targetId === 'upcoming') {
      captureUndoSnapshot();
      task.dueDate = getTodayStr(1);
      if (task.folderId === 'inbox' && state.folders[0]?.id) {
        task.folderId = state.folders[0].id;
        delete task.stagedFolderId;
      }
      saveState();
      showToast('마감일이 내일(예정)로 설정되었습니다.', true);
      renderAll();
    } else if (targetId === 'important') {
      if (!task.important) {
        captureUndoSnapshot();
        task.important = true;
        saveState();
        showToast('중요 업무(★)로 표시되었습니다.', true);
        renderAll();
      }
    } else if (targetId === 'completed') {
      if (task.status !== 'done') {
        captureUndoSnapshot();
        task.status = 'done';
        handleTaskCompletionSideEffects(task, true);
        saveState();
        showToast('업무가 완료 처리되었습니다.', true);
        renderAll();
      }
    }
    if (activeTaskId === task.id) openDetailDrawer(task.id);
  } else if (dragContext.type === 'nav' && dragContext.group === group && dragContext.id !== targetId) {
    const arr = group === 'basic'
      ? state.basicNavOrder
      : (group === 'record' ? state.recordNavOrder : state.toolNavOrder);
    const fromIdx = arr.indexOf(dragContext.id);
    const toIdx = arr.indexOf(targetId);
    if (fromIdx > -1 && toIdx > -1) {
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      saveState();
      renderSidebar();
    }
  }
}

function handleFolderDragStart(e, folderId) {
  dragContext = { type: 'folder', id: folderId };
  e.currentTarget.classList.add('dragging');
}

function handleDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.drop-target, .drag-over-bottom, .drag-over-col')
    .forEach(el => el.classList.remove('drop-target', 'drag-over-bottom', 'drag-over-col'));
  dragContext = null;
}

function handleSectionDragStart(e, sectionId) {
  dragContext = { type: 'section', id: sectionId };
  const sectionEl = e.currentTarget.closest('.nav-section[data-section-id]');
  if (sectionEl) sectionEl.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function handleSectionDragEnd(e) {
  const sectionEl = e.currentTarget.closest('.nav-section[data-section-id]');
  if (sectionEl) sectionEl.classList.remove('dragging');
  document.querySelectorAll('.nav-section[data-section-id].drag-over-bottom')
    .forEach(el => el.classList.remove('drag-over-bottom'));
  dragContext = null;
}

function handleSectionDragOver(e, targetSectionId) {
  if (!dragContext || dragContext.type !== 'section' || dragContext.id === targetSectionId) return;
  e.preventDefault();
  e.currentTarget.classList.add('drag-over-bottom');
}

function handleSectionDragLeave(e) {
  e.currentTarget.classList.remove('drag-over-bottom');
}

function handleSectionDrop(e, targetSectionId) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over-bottom');
  if (!dragContext || dragContext.type !== 'section' || dragContext.id === targetSectionId) return;

  const arr = state.sidebarSectionOrder;
  const fromIdx = arr.indexOf(dragContext.id);
  const toIdx = arr.indexOf(targetSectionId);
  if (fromIdx > -1 && toIdx > -1) {
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    saveState();
    renderSidebarSectionOrder();
  }
}

function renderSidebarSectionOrder() {
  const container = document.getElementById('sidebarScroll');
  if (!container) return;
  const order = normalizeNavOrder(state.sidebarSectionOrder, DEFAULT_SIDEBAR_SECTION_ORDER);
  order.forEach(secId => {
    const secEl = container.querySelector(`.nav-section[data-section-id="${secId}"]`);
    if (secEl) container.appendChild(secEl);
  });
}

function handleFolderDragOver(e) {
  e.preventDefault();
  if (!dragContext) return;
  if (dragContext.type === 'task') e.currentTarget.classList.add('drop-target');
  else if (dragContext.type === 'folder') e.currentTarget.classList.add('drag-over-bottom');
}

function handleFolderDragLeave(e) {
  e.currentTarget.classList.remove('drop-target', 'drag-over-bottom');
}

function handleDropToFolder(e, targetFolderId) {
  e.preventDefault();
  e.currentTarget.classList.remove('drop-target', 'drag-over-bottom');
  if (!dragContext) return;

  if (dragContext.type === 'task') {
    const task = state.tasks.find(t => t.id === dragContext.id);
    if (task && task.folderId !== targetFolderId) {
      captureUndoSnapshot();
      task.folderId = targetFolderId;
      if (targetFolderId === 'inbox') {
        task.stagedFolderId = 'inbox';
      } else {
        delete task.stagedFolderId;
      }
      saveState();
      const fName = targetFolderId === 'inbox' ? '수집함' : (state.folders.find(f => f.id === targetFolderId)?.name || '폴더');
      showToast(`[${fName}] 폴더로 이동했습니다.`, true);
      renderAll();
      if (activeTaskId === task.id) openDetailDrawer(task.id);
    }
  } else if (dragContext.type === 'folder' && targetFolderId !== 'inbox' && dragContext.id !== targetFolderId) {
    const fromIdx = state.folders.findIndex(f => f.id === dragContext.id);
    const toIdx = state.folders.findIndex(f => f.id === targetFolderId);
    if (fromIdx > -1 && toIdx > -1) {
      const [moved] = state.folders.splice(fromIdx, 1);
      state.folders.splice(toIdx, 0, moved);
      state.folders.forEach((f, i) => f.order = i);
      saveState();
      renderSidebar();
    }
  }
}

function handleTaskDragStart(e, taskId) {
  dragContext = { type: 'task', id: taskId };
  e.currentTarget.classList.add('dragging');
}

function handleTaskDragOver(e) {
  e.preventDefault();
  if (dragContext && dragContext.type === 'task') e.currentTarget.classList.add('drag-over-bottom');
}

function handleTaskDragLeave(e) {
  e.currentTarget.classList.remove('drag-over-bottom');
}

function handleTaskDrop(e, targetTaskId) {
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.classList.remove('drag-over-bottom');
  if (!dragContext || dragContext.type !== 'task' || dragContext.id === targetTaskId) return;

  const visible = getFilteredSortedTasks();
  ensureManualSortOrder(visible);

  const dragged = state.tasks.find(t => t.id === dragContext.id);
  const target = state.tasks.find(t => t.id === targetTaskId);
  if (!dragged || !target) return;

  if (state.displayMode === 'board' && dragged.status !== target.status) {
    dragged.status = target.status;
    handleTaskCompletionSideEffects(dragged, target.status === 'done');
  }

  const ordered = getFilteredSortedTasks().filter(t => t.id !== dragged.id);
  const targetIdx = ordered.findIndex(t => t.id === targetTaskId);
  ordered.splice(targetIdx + 1, 0, dragged);
  ordered.forEach((t, idx) => { t.order = idx * 10; });

  saveState();
  renderAll();
}

function handleKanbanColDragOver(e) {
  e.preventDefault();
  if (dragContext && dragContext.type === 'task') e.currentTarget.classList.add('drag-over-col');
}
function handleKanbanColDragLeave(e) {
  e.currentTarget.classList.remove('drag-over-col');
}
function handleKanbanColDrop(e, newStatus) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over-col');
  if (!dragContext || dragContext.type !== 'task') return;
  const task = state.tasks.find(t => t.id === dragContext.id);
  if (task && task.status !== newStatus) {
    task.status = newStatus;
    handleTaskCompletionSideEffects(task, newStatus === 'done');
    saveState();
    renderAll();
    if (activeTaskId === task.id) openDetailDrawer(task.id);
  }
}

// ========================================================================
// 인라인 수정 & 수집함 2단계 등록 & 일반 업무 수집함 되돌리기
// ========================================================================
function updateTaskInline(e, taskId, field, value) {
  e.stopPropagation();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;

  if (field === 'folderId' && task.folderId === 'inbox') {
    task.stagedFolderId = value;
    saveState();
    return;
  }

  if (field === 'folderId' && value === 'inbox') {
    captureUndoSnapshot();
    task.folderId = 'inbox';
    task.stagedFolderId = 'inbox';
    saveState();
    showToast('수집함으로 되돌렸습니다.', true);
    renderAll();
    if (activeTaskId === taskId) openDetailDrawer(taskId);
    return;
  }

  task[field] = value;
  if (field === 'status') {
    handleTaskCompletionSideEffects(task, value === 'done');
  }
  saveState();
  renderAll();
  if (activeTaskId === taskId) openDetailDrawer(taskId);
}

function commitInboxTask(e, taskId) {
  e.stopPropagation();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const targetFolder = task.stagedFolderId || 'inbox';
  if (targetFolder === 'inbox') {
    showToast('이동할 업무 폴더를 먼저 선택해 주세요.');
    return;
  }
  captureUndoSnapshot();
  task.folderId = targetFolder;
  delete task.stagedFolderId;
  saveState();
  const fName = state.folders.find(f => f.id === targetFolder)?.name || '폴더';
  showToast(`[${fName}] 폴더에 정식 등록되었습니다.`, true);
  renderAll();
  if (activeTaskId === taskId) openDetailDrawer(taskId);
}

function returnTaskToInbox(e, taskId) {
  e.stopPropagation();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.folderId === 'inbox') return;
  captureUndoSnapshot();
  task.folderId = 'inbox';
  task.stagedFolderId = 'inbox';
  saveState();
  showToast('수집함으로 되돌렸습니다.', true);
  renderAll();
  if (activeTaskId === taskId) openDetailDrawer(taskId);
}

function toggleSelectTask(e, taskId, checked) {
  e.stopPropagation();
  if (checked) selectedTaskIds.add(taskId);
  else selectedTaskIds.delete(taskId);
  renderBulkBar();
}

function toggleSelectAllVisible(checked) {
  const visible = getFilteredSortedTasks();
  if (checked) visible.forEach(t => selectedTaskIds.add(t.id));
  else selectedTaskIds.clear();
  renderTasks();
}

function clearSelection() {
  selectedTaskIds.clear();
  renderTasks();
}

function renderBulkBar() {
  const bar = document.getElementById('bulkActionBar');
  if (selectedTaskIds.size === 0) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  document.getElementById('bulkSelectedCount').textContent = `${selectedTaskIds.size}개 선택됨`;
  const sel = document.getElementById('bulkFolderSelect');
  sel.innerHTML = `<option value="">폴더 일괄 이동...</option><option value="inbox">수집함</option>` +
    state.folders.map(f => `<option value="${escapeHTML(f.id)}">${escapeHTML(f.name)}</option>`).join('');
}

function bulkMoveFolder(folderId) {
  if (!folderId || !selectedTaskIds.size) return;
  captureUndoSnapshot();
  state.tasks.forEach(t => {
    if (selectedTaskIds.has(t.id)) {
      t.folderId = folderId;
      if (folderId === 'inbox') t.stagedFolderId = 'inbox';
      else delete t.stagedFolderId;
    }
  });
  selectedTaskIds.clear();
  saveState();
  showToast('선택한 항목을 일괄 이동했습니다.', true);
  renderAll();
}

function bulkSetDueDate(dateStr) {
  if (!dateStr || !selectedTaskIds.size) return;
  captureUndoSnapshot();
  state.tasks.forEach(t => { if (selectedTaskIds.has(t.id)) t.dueDate = dateStr; });
  selectedTaskIds.clear();
  saveState();
  showToast('선택한 항목의 마감일을 일괄 변경했습니다.', true);
  renderAll();
}

function bulkComplete() {
  if (!selectedTaskIds.size) return;
  captureUndoSnapshot();
  state.tasks.forEach(t => {
    if (selectedTaskIds.has(t.id) && t.status !== 'done') {
      t.status = 'done';
      handleTaskCompletionSideEffects(t, true);
    }
  });
  selectedTaskIds.clear();
  saveState();
  showToast('선택한 항목을 완료 처리했습니다.', true);
  renderAll();
}

function bulkDelete() {
  if (!selectedTaskIds.size) return;
  captureUndoSnapshot();
  state.tasks = state.tasks.filter(t => !selectedTaskIds.has(t.id));
  selectedTaskIds.clear();
  saveState();
  showToast('선택한 항목을 삭제했습니다.', true);
  renderAll();
}

// ========================================================================
// 전체 렌더링
// ========================================================================
function renderAll() {
  renderKPI();
  renderSidebar();
  renderMemoBadge();

  const mainScroll = document.getElementById('mainScroll');
  const kpiGridSection = document.getElementById('kpiGridSection');
  const isToolView = Boolean(TOOL_NAV_META[state.currentView]);

  mainScroll.classList.toggle('tool-mode', isToolView);
  kpiGridSection.classList.toggle('hidden', isToolView);

  ['tasksView', 'weeklyView', 'monthlyView', 'journalView', 'performanceView', 'memoView', 'toolView'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });

  if (isToolView) {
    document.getElementById('toolView').classList.remove('hidden');
    renderToolView(state.currentView);
  } else if (state.currentView === 'weekly') {
    document.getElementById('weeklyView').classList.remove('hidden');
    renderWeeklyCalendar();
  } else if (state.currentView === 'monthly') {
    document.getElementById('monthlyView').classList.remove('hidden');
    renderMonthlyCalendar();
  } else if (state.currentView === 'journal') {
    document.getElementById('journalView').classList.remove('hidden');
    renderJournalView();
  } else if (state.currentView === 'memo') {
    document.getElementById('memoView').classList.remove('hidden');
    renderMemoView();
  } else if (state.currentView === 'performance') {
    document.getElementById('performanceView').classList.remove('hidden');
    renderPerformance();
  } else {
    document.getElementById('tasksView').classList.remove('hidden');
    renderTasks();
  }
}

function renderToolView(toolId) {
  const meta = TOOL_NAV_META[toolId];
  if (!meta) return;

  document.getElementById('toolToolbarName').textContent = meta.label;
  document.getElementById('toolToolbarFile').textContent = meta.file;

  const host = document.getElementById('toolFrameHost');
  host.querySelectorAll('.tool-iframe').forEach(el => el.classList.add('hidden'));

  let frame = host.querySelector(`.tool-iframe[data-tool-id="${toolId}"]`);
  if (!frame) {
    frame = document.createElement('iframe');
    frame.className = 'tool-iframe';
    frame.setAttribute('data-tool-id', toolId);
    frame.title = meta.label;
    frame.src = encodeURI('./' + meta.file);
    frame.addEventListener('load', () => {
      syncThemeToSingleIframe(frame);
    });
    host.appendChild(frame);
  }

  frame.classList.remove('hidden');
  syncThemeToSingleIframe(frame);
}

function syncThemeToSingleIframe(frame) {
  if (!frame || !frame.contentWindow) return;
  try {
    frame.contentWindow.postMessage({ type: 'qworkflow-theme', theme: state.theme }, '*');
  } catch (e) { /* ignore cross-origin postMessage errors */ }
}

function syncThemeToToolIframes() {
  const host = document.getElementById('toolFrameHost');
  if (!host) return;
  host.querySelectorAll('.tool-iframe').forEach(syncThemeToSingleIframe);
}

function reloadActiveTool() {
  const meta = TOOL_NAV_META[state.currentView];
  if (!meta) return;
  const frame = document.querySelector(`#toolFrameHost .tool-iframe[data-tool-id="${state.currentView}"]`);
  if (frame) {
    frame.src = encodeURI('./' + meta.file);
    showToast(`${meta.label} 화면을 새로고침했습니다.`);
  }
}

function openActiveToolInNewTab() {
  const meta = TOOL_NAV_META[state.currentView];
  if (!meta) return;
  window.open(encodeURI('./' + meta.file), '_blank');
}

function renderKPI() {
  const today = getTodayStr();
  const formalTasks = state.tasks.filter(t => t.folderId !== 'inbox');
  const todoCnt = formalTasks.filter(t => t.status === 'todo').length;
  const inprogCnt = formalTasks.filter(t => t.status === 'inprogress').length;
  const holdCnt = formalTasks.filter(t => t.status === 'hold').length;
  const doneCnt = formalTasks.filter(t => t.status === 'done').length;
  const overdueCnt = state.tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'done').length;
  const inboxCnt = state.tasks.filter(t => t.folderId === 'inbox').length;

  document.getElementById('kpi-todo').textContent = todoCnt;
  document.getElementById('kpi-inprogress').textContent = inprogCnt;
  document.getElementById('kpi-hold').textContent = holdCnt;
  document.getElementById('kpi-done').textContent = doneCnt;
  document.getElementById('kpi-inbox').textContent = inboxCnt;

  const overdueValEl = document.getElementById('kpi-overdue');
  const overdueCardEl = document.getElementById('kpi-card-overdue');
  overdueValEl.textContent = overdueCnt;
  if (overdueCnt > 0) {
    overdueValEl.style.color = 'var(--status-ng)';
    overdueCardEl.classList.add('danger-alert');
  } else {
    overdueValEl.style.color = '';
    overdueCardEl.classList.remove('danger-alert');
  }

  const cardMap = {
    todo: 'kpi-card-todo',
    inprogress: 'kpi-card-inprogress',
    hold: 'kpi-card-hold',
    completed: 'kpi-card-completed',
    overdue: 'kpi-card-overdue',
    inbox: 'kpi-card-inbox'
  };
  Object.entries(cardMap).forEach(([viewKey, elId]) => {
    const card = document.getElementById(elId);
    if (card) card.classList.toggle('highlight', state.currentView === viewKey);
  });
}

function renderSidebar() {
  const today = getTodayStr();
  const formalTasks = state.tasks.filter(t => t.folderId !== 'inbox');
  const overdueCnt = state.tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'done').length;

  const counts = {
    inbox: state.tasks.filter(t => t.folderId === 'inbox').length,
    all: formalTasks.length,
    today: state.tasks.filter(t => t.folderId !== 'inbox' && (t.dueDate === today || t.status === 'inprogress') && t.status !== 'done').length,
    upcoming: state.tasks.filter(t => t.dueDate && t.dueDate > today && t.status !== 'done').length,
    overdue: overdueCnt,
    important: state.tasks.filter(t => t.important).length,
    completed: state.tasks.filter(t => t.status === 'done').length
  };

  document.getElementById('badge-inbox').textContent = counts.inbox;

  const basicNavList = document.getElementById('basicNavList');
  basicNavList.innerHTML = state.basicNavOrder.map(id => {
    const meta = BASIC_NAV_META[id];
    if (!meta) return '';
    const active = state.currentView === id ? 'active' : '';
    const isOverdueDanger = id === 'overdue' && counts.overdue > 0;
    const badgeCls = isOverdueDanger ? 'badge-danger' : (meta.badgeClass || '');
    return `
      <button draggable="true"
        data-on-dragstart="${actionData("handleNavDragStart", "basic", id)}"
        data-on-dragend="handleDragEnd"
        data-on-dragover="${actionData("handleNavDragOver", "basic", id)}"
        data-on-dragleave="handleNavDragLeave"
        data-on-drop="${actionData("handleNavDrop", "basic", id)}"
        data-on-click="${actionData("setView", id)}"
        data-view="${id}"
        class="nav-item ${active}">
        <span class="nav-item-left">
          ${meta.icon}
          <span class="nav-item-label">${meta.label}</span>
        </span>
        <span id="${meta.badgeId}" class="nav-badge ${badgeCls}">${counts[id] ?? 0}</span>
      </button>
    `;
  }).join('');

  bindActions(basicNavList);
  const recordNavList = document.getElementById('recordNavList');
  recordNavList.innerHTML = state.recordNavOrder.map(id => {
    const meta = RECORD_NAV_META[id];
    if (!meta) return '';
    const active = state.currentView === id ? 'active' : '';
    const badgeHtml = id === 'memo'
      ? `<span id="badge-memo" class="nav-badge">${memoList().length}</span>`
      : '';
    return `
      <button draggable="true"
        data-on-dragstart="${actionData("handleNavDragStart", "record", id)}"
        data-on-dragend="handleDragEnd"
        data-on-dragover="${actionData("handleNavDragOver", "record", id)}"
        data-on-dragleave="handleNavDragLeave"
        data-on-drop="${actionData("handleNavDrop", "record", id)}"
        data-on-click="${actionData("setView", id)}"
        data-view="${id}"
        class="nav-item ${active}">
        <span class="nav-item-left">
          ${meta.icon}
          <span class="nav-item-label">${meta.label}</span>
        </span>
        ${badgeHtml}
      </button>
    `;
  }).join('');

  bindActions(recordNavList);
  const toolNavList = document.getElementById('toolNavList');
  if (toolNavList) {
    toolNavList.innerHTML = state.toolNavOrder.map(id => {
      const meta = TOOL_NAV_META[id];
      if (!meta) return '';
      const active = state.currentView === id ? 'active' : '';
      return `
        <button draggable="true"
          data-on-dragstart="${actionData("handleNavDragStart", "tool", id)}"
          data-on-dragend="handleDragEnd"
          data-on-dragover="${actionData("handleNavDragOver", "tool", id)}"
          data-on-dragleave="handleNavDragLeave"
          data-on-drop="${actionData("handleNavDrop", "tool", id)}"
          data-on-click="${actionData("setView", id)}"
          data-view="${id}"
          class="nav-item ${active}"
          title="${meta.label} (${meta.file})">
          <span class="nav-item-left">
            ${meta.icon}
            <span class="nav-item-label">${meta.label}</span>
          </span>
        </button>
      `;
    }).join('');
    bindActions(toolNavList);
  }

  renderSidebarSectionOrder();
  document.querySelectorAll('.nav-item[data-view]').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-view') === state.currentView);
  });

  const folderList = document.getElementById('folderList');
  folderList.innerHTML = state.folders.map(f => {
    const count = state.tasks.filter(t => t.folderId === f.id).length;
    const active = state.currentView === f.id ? 'active' : '';
    return `
      <div draggable="true"
        data-on-dragstart="${actionData("handleFolderDragStart", f.id)}"
        data-on-dragend="handleDragEnd"
        data-on-dragover="handleFolderDragOver"
        data-on-dragleave="handleFolderDragLeave"
        data-on-drop="${actionData("handleDropToFolder", f.id)}"
        data-on-click="${actionData("setView", f.id)}"
        class="nav-item ${active}" style="cursor:pointer;">
        <span class="nav-item-left">
          <span style="width:9px; height:9px; border-radius:3px; background:${escapeHTML(f.color)}; flex-shrink:0;"></span>
          <span class="nav-item-label">${escapeHTML(f.name)}</span>
        </span>
        <div style="display:flex; align-items:center;">
          <div class="folder-item-actions">
            <button data-on-click="${actionData("openFolderModalAndStop", f.id)}" style="color:#CBD5E1; font-size:11px;" title="이름 변경">✎</button>
            <button data-on-click="${actionData("deleteFolder", f.id)}" style="color:#F87171; font-size:11px;" title="삭제">✕</button>
          </div>
          <span class="nav-badge">${count}</span>
        </div>
      </div>
    `;
  }).join('');
  bindActions(folderList);
}

function getFolderName(folderId) {
  if (folderId === 'inbox') return '수집함';
  return state.folders.find(f => f.id === folderId)?.name || '수집함';
}

function renderTasks() {
  const titles = {
    inbox: '수집함 (미분류)',
    all: '전체 업무',
    todo: '예정된 업무',
    inprogress: '진행 중인 업무',
    hold: '보류된 업무',
    today: '오늘 할 일',
    upcoming: '예정 (다가오는 일정)',
    overdue: '기한초과 업무',
    important: '중요 업무',
    completed: '완료된 업무'
  };
  const folder = state.folders.find(f => f.id === state.currentView);
  document.getElementById('currentViewTitle').textContent = folder ? folder.name : (titles[state.currentView] || '업무');

  document.getElementById('sortSelect').value = state.sortBy;
  document.getElementById('sortDirText').textContent = state.sortDir === 'asc' ? '↑ 오름차순' : '↓ 내림차순';

  document.getElementById('modeListBtn').classList.toggle('active', state.displayMode === 'list');
  document.getElementById('modeBoardBtn').classList.toggle('active', state.displayMode === 'board');

  const tasks = getFilteredSortedTasks();
  document.getElementById('currentViewCount').textContent = `${tasks.length}건`;
  renderBulkBar();

  const listContainer = document.getElementById('listViewContainer');
  const boardContainer = document.getElementById('boardViewContainer');

  if (state.displayMode === 'list') {
    listContainer.classList.remove('hidden');
    boardContainer.classList.add('hidden');
    renderTaskList(tasks);
  } else {
    listContainer.classList.add('hidden');
    boardContainer.classList.remove('hidden');
    renderTaskBoard(tasks);
  }
}

function renderTaskList(tasks) {
  const body = document.getElementById('taskListBody');
  const empty = document.getElementById('emptyTaskState');

  if (!tasks.length) {
    body.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  const today = getTodayStr();

  body.innerHTML = tasks.map(t => {
    const isDone = t.status === 'done';
    const isOverdue = t.dueDate && t.dueDate < today && !isDone;
    const isUnclassified = t.folderId === 'inbox';
    const subCount = t.subtasks?.length || 0;
    const subDone = t.subtasks?.filter(s => s.done).length || 0;
    const selectedClass = activeTaskId === t.id ? 'selected-row' : '';
    const folderVal = isUnclassified ? (t.stagedFolderId || 'inbox') : t.folderId;

    const folderOptions = (isUnclassified
      ? `<option value="inbox" ${folderVal === 'inbox' ? 'selected' : ''}>수집함 (미지정)</option>`
      : '') +
      state.folders.map(f => `<option value="${escapeHTML(f.id)}" ${folderVal === f.id ? 'selected' : ''}>${escapeHTML(f.name)}</option>`).join('');

    const folderActionBtn = isUnclassified
      ? `<button class="btn-register-task" data-on-click="${actionData("commitInboxTask", t.id)}" title="선택한 폴더에 할 일로 정식 등록">할 일 등록</button>`
      : `<button class="btn-return-inbox" data-on-click="${actionData("returnTaskToInbox", t.id)}" title="미분류 수집함으로 되돌리기">수집함</button>`;

    return `
      <div draggable="true"
        data-on-dragstart="${actionData("handleTaskDragStart", t.id)}"
        data-on-dragend="handleDragEnd"
        data-on-dragover="handleTaskDragOver"
        data-on-dragleave="handleTaskDragLeave"
        data-on-drop="${actionData("handleTaskDrop", t.id)}"
        data-on-click="${actionData("openDetailDrawer", t.id)}"
        class="task-item ${selectedClass}">

        <div class="task-cell-top-bar">
          <label class="bulk-select-wrap" data-on-click="stopPropagation" title="일괄 처리 선택">
            <input type="checkbox" aria-label="업무 일괄 선택" ${selectedTaskIds.has(t.id) ? 'checked' : ''} data-on-change="${actionData("toggleSelectTask", t.id)}" />
          </label>
          <div class="drag-handle" title="끌어서 순서 변경 또는 폴더로 이동">⋮⋮</div>
          <div class="mobile-top-actions" data-on-click="stopPropagation">
            <button class="mobile-star-btn ${t.important ? 'active' : ''}" data-on-click="${actionData("toggleTaskImportant", t.id)}" title="중요 표시">
              ${t.important ? '★' : '☆'}
            </button>
            <button class="order-mini-btn" data-on-click="${actionData("moveTaskOrderMobile", t.id, -1)}" title="위로">▲</button>
            <button class="order-mini-btn" data-on-click="${actionData("moveTaskOrderMobile", t.id, 1)}" title="아래로">▼</button>
          </div>
        </div>

        <div class="task-title-row">
          <button type="button"
            class="complete-square-btn ${isDone ? 'done' : ''}"
            data-on-click="${actionData("toggleTaskDoneAndStop", t.id)}"
            title="${isDone ? '완료 해제' : '완료 처리'}">✔</button>
          <div class="task-title-block">
            <div class="task-title-inline">
              <span class="task-title-text ${isDone ? 'done' : ''}">${escapeHTML(t.title)}</span>
              <button type="button"
                class="star-btn desktop-star-btn ${t.important ? 'active' : ''}"
                data-on-click="${actionData("toggleTaskImportantAndStop", t.id)}"
                title="중요 표시">${t.important ? '★' : '☆'}</button>
            </div>
            <div class="task-meta-sub">
              ${subCount ? `<span>☑ 세부 할 일 ${subDone}/${subCount}</span>` : ''}
              ${t.recurrence && t.recurrence !== 'none' ? `<span style="color:#0EA5E9;">↻ 반복</span>` : ''}
              ${isOverdue ? `<span style="color:var(--status-ng); font-weight:700;">기한초과</span>` : ''}
            </div>
          </div>
        </div>

        <div class="task-cell-folder" data-on-click="stopPropagation">
          <select class="inline-select" data-on-change="${actionData("updateTaskInline", t.id, "folderId")}">
            ${folderOptions}
          </select>
          ${folderActionBtn}
        </div>

        <div class="task-props-group" data-on-click="stopPropagation">
          <select class="inline-select" data-on-change="${actionData("updateTaskInline", t.id, "status")}">
            <option value="todo" ${t.status === 'todo' ? 'selected' : ''}>예정</option>
            <option value="inprogress" ${t.status === 'inprogress' ? 'selected' : ''}>진행 중</option>
            <option value="hold" ${t.status === 'hold' ? 'selected' : ''}>보류</option>
            <option value="done" ${t.status === 'done' ? 'selected' : ''}>완료</option>
          </select>

          <select class="inline-select" data-on-change="${actionData("updateTaskInline", t.id, "priority")}">
            <option value="high" ${t.priority === 'high' ? 'selected' : ''}>높음</option>
            <option value="medium" ${t.priority === 'medium' ? 'selected' : ''}>중</option>
            <option value="low" ${t.priority === 'low' ? 'selected' : ''}>낮음</option>
          </select>

          <input type="date" class="inline-date" value="${escapeHTML(t.dueDate)}"
            data-on-change="${actionData("updateTaskInline", t.id, "dueDate")}" />
        </div>
      </div>
    `;
  }).join('');
  bindActions(body);
}

function renderTaskBoard(tasks) {
  const cols = { todo: [], inprogress: [], done: [] };
  tasks.forEach(t => {
    if (t.status === 'done') cols.done.push(t);
    else if (t.status === 'inprogress') cols.inprogress.push(t);
    else cols.todo.push(t);
  });

  ['todo', 'inprogress', 'done'].forEach(st => {
    document.getElementById(`board-count-${st}`).textContent = cols[st].length;
    document.getElementById(`board-col-${st}`).innerHTML = cols[st].map(t => `
      <div draggable="true"
        data-on-dragstart="${actionData("handleTaskDragStart", t.id)}"
        data-on-dragend="handleDragEnd"
        data-on-dragover="handleTaskDragOver"
        data-on-dragleave="handleTaskDragLeave"
        data-on-drop="${actionData("handleTaskDrop", t.id)}"
        data-on-click="${actionData("openDetailDrawer", t.id)}"
        class="kanban-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
          <span style="font-weight:700; font-size:13px; ${t.status === 'done' ? 'text-decoration:line-through; opacity:0.6;' : ''}">${escapeHTML(t.title)}</span>
          <button data-on-click="${actionData("toggleTaskImportantAndStop", t.id)}" style="color:${t.important ? '#F59E0B' : 'var(--text-muted)'};">${t.important ? '★' : '☆'}</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:var(--text-secondary);">
          <span class="badge badge-neutral">${escapeHTML(getFolderName(t.folderId))}</span>
          <span>${escapeHTML(t.dueDate)}</span>
        </div>
      </div>
    `).join('');
    bindActions(document.getElementById(`board-col-${st}`));
  });
}

function toggleTaskDone(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  const becomingDone = t.status !== 'done';
  t.status = becomingDone ? 'done' : 'todo';
  handleTaskCompletionSideEffects(t, becomingDone);
  saveState();
  renderAll();
  if (activeTaskId === taskId) openDetailDrawer(taskId);
}

function toggleTaskImportant(taskId) {
  const t = state.tasks.find(x => x.id === taskId);
  if (!t) return;
  t.important = !t.important;
  saveState();
  renderAll();
  if (activeTaskId === taskId) openDetailDrawer(taskId);
}

// ========================================================================
// 주간 / 월간 캘린더
// ========================================================================
function resetCalendarDate() {
  calendarRefDate = new Date();
  renderAll();
}

function shiftWeek(days) {
  calendarRefDate.setDate(calendarRefDate.getDate() + days);
  renderWeeklyCalendar();
}

function shiftMonth(months) {
  calendarRefDate.setMonth(calendarRefDate.getMonth() + months);
  renderMonthlyCalendar();
}

function handleCalendarDrop(e, targetDateStr) {
  e.preventDefault();
  if (!dragContext || dragContext.type !== 'task') return;
  const task = state.tasks.find(t => t.id === dragContext.id);
  if (task) {
    task.dueDate = targetDateStr;
    saveState();
    showToast(`마감일이 ${targetDateStr}로 변경되었습니다.`);
    renderAll();
  }
}

function renderWeeklyCalendar() {
  const ref = new Date(calendarRefDate);
  const day = ref.getDay();
  const diffToMon = (day === 0 ? -6 : 1 - day);
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + diffToMon);

  const dayNames = ['월', '화', '수', '목', '금', '토', '일'];
  const today = getTodayStr();
  const colsHtml = [];
  let startStr = '', endStr = '';

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (i === 0) startStr = dateStr;
    if (i === 6) endStr = dateStr;

    const dayTasks = state.tasks.filter(t => t.dueDate === dateStr);
    colsHtml.push(`
      <div class="weekly-col ${dateStr === today ? 'today-col' : ''}"
        data-on-dragover="preventDefault" data-on-drop="${actionData("handleCalendarDrop", dateStr)}">
        <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:6px; border-bottom:1px solid var(--border-color);">
          <span style="font-size:12px; font-weight:700; ${dateStr === today ? 'color:#0EA5E9;' : ''}">${d.getMonth() + 1}/${d.getDate()} (${dayNames[i]})</span>
          <button data-on-click="${actionData("addNewTaskInCurrentView", dateStr)}" class="order-mini-btn" title="이 날짜에 업무 추가">+</button>
        </div>
        ${dayTasks.map(t => `
          <div draggable="true" data-on-dragstart="${actionData("handleTaskDragStart", t.id)}" data-on-dragend="handleDragEnd"
            data-on-click="${actionData("openDetailDrawer", t.id)}" class="cal-event-chip ${t.status === 'done' ? 'done' : ''}">
            ${escapeHTML(t.title)}
          </div>
        `).join('')}
      </div>
    `);
  }

  document.getElementById('weeklyTitle').textContent = `주간 캘린더 (${startStr} ~ ${endStr})`;
  document.getElementById('weeklyGrid').innerHTML = colsHtml.join('');
  bindActions(document.getElementById('weeklyGrid'));
}

function renderMonthlyCalendar() {
  const year = calendarRefDate.getFullYear();
  const month = calendarRefDate.getMonth();
  document.getElementById('monthlyTitle').textContent = `${year}년 ${month + 1}월`;

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const today = getTodayStr();

  const dows = ['월', '화', '수', '목', '금', '토', '일'];
  let html = dows.map(d => `<div class="monthly-dow">${d}</div>`).join('');

  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const isOther = d.getMonth() !== month;
    const dayTasks = state.tasks.filter(t => t.dueDate === dateStr);

    html += `
      <div class="monthly-cell ${isOther ? 'other-month' : ''} ${dateStr === today ? 'today-cell' : ''}"
        data-on-dragover="preventDefault" data-on-drop="${actionData("handleCalendarDrop", dateStr)}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11px; font-weight:700; ${dateStr === today ? 'color:#0EA5E9;' : ''}">${d.getDate()}</span>
          <button data-on-click="${actionData("addNewTaskInCurrentView", dateStr)}" style="font-size:11px; color:var(--text-muted);" title="추가">+</button>
        </div>
        ${dayTasks.map(t => `
          <div draggable="true" data-on-dragstart="${actionData("handleTaskDragStart", t.id)}" data-on-dragend="handleDragEnd"
            data-on-click="${actionData("openDetailDrawer", t.id)}" class="cal-event-chip ${t.status === 'done' ? 'done' : ''}">
            ${escapeHTML(t.title)}
          </div>
        `).join('')}
      </div>
    `;
  }

  document.getElementById('monthlyGrid').innerHTML = html;
  bindActions(document.getElementById('monthlyGrid'));
}

// ========================================================================
// 우측 상세 편집 드로어 & 수집함 선택 확정 / 바깥 영역 클릭 자동 닫기
// ========================================================================
function openDetailDrawer(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  activeTaskId = taskId;

  const isUnclassified = task.folderId === 'inbox';
  const stagedVal = task.stagedFolderId || 'inbox';

  document.getElementById('detailTitle').value = task.title;
  document.getElementById('detailStatus').value = task.status;
  document.getElementById('detailPriority').value = task.priority;
  document.getElementById('detailDueDate').value = task.dueDate || '';
  document.getElementById('detailRecurrence').value = task.recurrence || 'none';
  document.getElementById('detailMemo').value = task.memo || '';
  document.getElementById('detailCreatedInfo').textContent = `등록일: ${task.createdAt || '-'}`;
  document.getElementById('detailStarBtn').textContent = task.important ? '★' : '☆';

  const folderSelect = document.getElementById('detailFolder');
  folderSelect.innerHTML = `<option value="inbox">수집함 (미분류)</option>` +
    state.folders.map(f => `<option value="${escapeHTML(f.id)}">${escapeHTML(f.name)}</option>`).join('');
  folderSelect.value = isUnclassified ? stagedVal : task.folderId;

  const stagingWrap = document.getElementById('detailInboxStagingWrap');
  if (isUnclassified && stagedVal !== 'inbox') {
    stagingWrap.classList.remove('hidden');
  } else {
    stagingWrap.classList.add('hidden');
  }

  const returnInboxBtn = document.getElementById('detailReturnInboxBtn');
  if (!isUnclassified) {
    returnInboxBtn.classList.remove('hidden');
  } else {
    returnInboxBtn.classList.add('hidden');
  }

  renderSubtasks(task);
  document.getElementById('detailDrawer').classList.remove('closed');
  renderTasks();
}

function commitStagedFolderForTask(task) {
  if (!task || task.folderId !== 'inbox') return false;
  const targetFolder = task.stagedFolderId || 'inbox';
  if (targetFolder === 'inbox') return false;

  captureUndoSnapshot();
  task.folderId = targetFolder;
  delete task.stagedFolderId;
  saveState();
  const fName = state.folders.find(f => f.id === targetFolder)?.name || '폴더';
  showToast(`[${fName}] 폴더로 정식 등록되었습니다.`, true);
  return true;
}

function confirmDetailInboxStaging() {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task) return;
  if (commitStagedFolderForTask(task)) {
    renderAll();
    openDetailDrawer(task.id);
  } else {
    showToast('이동할 업무 폴더를 먼저 선택해 주세요.');
  }
}

function returnCurrentTaskToInbox() {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task || task.folderId === 'inbox') return;
  captureUndoSnapshot();
  task.folderId = 'inbox';
  task.stagedFolderId = 'inbox';
  saveState();
  showToast('수집함으로 되돌렸습니다.', true);
  renderAll();
  openDetailDrawer(task.id);
}

function closeDetailDrawer() {
  if (!activeTaskId) return;
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (task) {
    commitStagedFolderForTask(task);
  }
  activeTaskId = null;
  document.getElementById('detailDrawer').classList.add('closed');
  renderAll();
}

document.addEventListener('click', (e) => {
  if (!activeTaskId) return;
  const drawer = document.getElementById('detailDrawer');
  const modal = document.getElementById('modalOverlay');
  if (drawer.contains(e.target) || !modal.classList.contains('hidden')) return;
  if (e.target.closest('.task-item, .kanban-card, .cal-event-chip')) return;
  closeDetailDrawer();
});

function updateDetailField(field, value) {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task) return;

  if (field === 'folderId' && task.folderId === 'inbox') {
    task.stagedFolderId = value;
    saveState();
    const stagingWrap = document.getElementById('detailInboxStagingWrap');
    if (value !== 'inbox') {
      stagingWrap.classList.remove('hidden');
    } else {
      stagingWrap.classList.add('hidden');
    }
    renderTasks();
    return;
  }

  if (field === 'folderId' && value === 'inbox') {
    captureUndoSnapshot();
    task.folderId = 'inbox';
    task.stagedFolderId = 'inbox';
    saveState();
    showToast('수집함으로 되돌렸습니다.', true);
    renderAll();
    openDetailDrawer(task.id);
    return;
  }

  task[field] = value;
  if (field === 'status') {
    handleTaskCompletionSideEffects(task, value === 'done');
  }
  saveState();
  renderKPI();
  renderSidebar();
  renderTasks();
}

function toggleDetailImportant() {
  if (!activeTaskId) return;
  toggleTaskImportant(activeTaskId);
}

function renderSubtasks(task) {
  const list = document.getElementById('subtaskList');
  const subs = task.subtasks || [];
  const doneCount = subs.filter(s => s.done).length;
  document.getElementById('subtaskProgress').textContent = `${doneCount}/${subs.length}`;

  list.innerHTML = subs.map((s, idx) => `
    <div style="display:flex; align-items:center; gap:8px; padding:7px 9px; border-radius:8px; border:1px solid var(--border-color); background:var(--header-cell-bg);">
      <input type="checkbox" ${s.done ? 'checked' : ''} data-on-change="${actionData("toggleSubtask", s.id)}" style="accent-color:#10B981;" />
      <span style="flex:1; font-size:12px; ${s.done ? 'text-decoration:line-through; opacity:0.55;' : ''}">${escapeHTML(s.text)}</span>
      <button data-on-click="${actionData("moveSubtask", idx, -1)}" class="order-mini-btn">▲</button>
      <button data-on-click="${actionData("moveSubtask", idx, 1)}" class="order-mini-btn">▼</button>
      <button data-on-click="${actionData("deleteSubtask", s.id)}" style="color:var(--text-muted); font-size:12px;">✕</button>
    </div>
  `).join('');
  bindActions(list);
}

function addSubtask(e) {
  e.preventDefault();
  const input = document.getElementById('newSubtaskInput');
  const text = input.value.trim();
  if (!text || !activeTaskId) return;
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task.subtasks) task.subtasks = [];
  task.subtasks.push({ id: uid('s'), text, done: false });
  input.value = '';
  saveState();
  renderSubtasks(task);
  renderTasks();
}

function toggleSubtask(subId) {
  const task = state.tasks.find(t => t.id === activeTaskId);
  const sub = task?.subtasks?.find(s => s.id === subId);
  if (!sub) return;
  sub.done = !sub.done;
  saveState();
  renderSubtasks(task);
  renderTasks();
}

function moveSubtask(idx, dir) {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task || !task.subtasks) return;
  const target = idx + dir;
  if (target < 0 || target >= task.subtasks.length) return;
  const [moved] = task.subtasks.splice(idx, 1);
  task.subtasks.splice(target, 0, moved);
  saveState();
  renderSubtasks(task);
}

function deleteSubtask(subId) {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task) return;
  task.subtasks = task.subtasks.filter(s => s.id !== subId);
  saveState();
  renderSubtasks(task);
  renderTasks();
}

function confirmDeleteCurrentTask() {
  const task = state.tasks.find(t => t.id === activeTaskId);
  if (!task) return;
  openModal({
    title: '업무 삭제',
    body: `<strong>${escapeHTML(task.title)}</strong> 항목을 삭제하시겠습니까?`,
    confirmText: '삭제',
    onConfirm: () => {
      captureUndoSnapshot();
      state.tasks = state.tasks.filter(t => t.id !== activeTaskId);
      activeTaskId = null;
      document.getElementById('detailDrawer').classList.add('closed');
      saveState();
      showToast('업무가 삭제되었습니다.', true);
      renderAll();
    }
  });
}

// ========================================================================
// 업무 일지 & 성과 관리
// ========================================================================
function handleJournalSearchInput() {
  const input = document.getElementById('journalSearchInput');
  const clearBtn = document.getElementById('journalSearchClearBtn');
  if (input.value.trim().length > 0) clearBtn.classList.remove('hidden');
  else clearBtn.classList.add('hidden');
  renderRecentJournals(state.selectedJournalDate || getTodayStr());
}

function clearJournalSearch() {
  const input = document.getElementById('journalSearchInput');
  input.value = '';
  document.getElementById('journalSearchClearBtn').classList.add('hidden');
  renderRecentJournals(state.selectedJournalDate || getTodayStr());
  input.focus();
}

function getOrCreateJournal(dateStr) {
  if (!state.journals[dateStr]) {
    state.journals[dateStr] = {
      date: dateStr,
      folderId: state.folders[0]?.id || 'inbox',
      isKeyResult: false,
      mainWork: '',
      issues: '',
      metrics: [],
      nextPlan: ''
    };
  }
  return state.journals[dateStr];
}

function selectJournalDate(dateStr) {
  if (!dateStr) return;
  state.selectedJournalDate = dateStr;
  saveState();
  renderJournalView();
}

function shiftJournalDate(delta) {
  selectJournalDate(addDaysToStr(state.selectedJournalDate || getTodayStr(), delta));
}

function renderJournalView() {
  const dateStr = state.selectedJournalDate || getTodayStr();
  document.getElementById('journalDateInput').value = dateStr;
  document.getElementById('journalEditorTitle').textContent = `${dateStr} 업무 일지`;

  const folderSel = document.getElementById('journalFolderSelect');
  folderSel.innerHTML = `<option value="inbox">미지정</option>` +
    state.folders.map(f => `<option value="${escapeHTML(f.id)}">${escapeHTML(f.name)}</option>`).join('');

  const j = state.journals[dateStr] || {
    date: dateStr, folderId: 'inbox', isKeyResult: false, mainWork: '', issues: '', metrics: [], nextPlan: ''
  };

  folderSel.value = j.folderId || 'inbox';
  document.getElementById('journalKeyResultCheck').checked = !!j.isKeyResult;
  document.getElementById('journalMainWork').value = j.mainWork || '';
  document.getElementById('journalIssues').value = j.issues || '';
  document.getElementById('journalNextPlan').value = j.nextPlan || '';

  renderJournalMetrics(j.metrics || []);
  renderRecentJournals(dateStr);
}

function renderJournalMetrics(metrics) {
  const container = document.getElementById('journalMetricsContainer');
  if (!metrics.length) {
    container.innerHTML = `<p style="font-size:12px; color:var(--text-muted);">등록된 수치 실적이 없습니다. '+ 항목 추가'를 눌러 기록해 보세요.</p>`;
    return;
  }
  container.innerHTML = metrics.map((m, idx) => `
    <div class="metric-row">
      <input type="text" value="${escapeHTML(m.label)}" placeholder="지표명 (예: 주간 목표 생산 달성률)"
        data-on-input="${actionData("updateJournalMetric", idx, "label")}" class="themed-input" style="height:34px; padding:0 10px; font-size:12px;" />
      <input type="text" value="${escapeHTML(m.value)}" placeholder="수치 (예: 102.4%)"
        data-on-input="${actionData("updateJournalMetric", idx, "value")}" class="themed-input" style="height:34px; padding:0 10px; font-size:12px; font-weight:700;" />
      <button data-on-click="${actionData("removeJournalMetric", idx)}" class="btn-secondary" style="height:34px; padding:0; color:var(--status-ng);" title="삭제">✕</button>
    </div>
  `).join('');
  bindActions(container);
}

function renderRecentJournals(activeDate) {
  const list = document.getElementById('recentJournalsList');
  const q = (document.getElementById('journalSearchInput')?.value || '').trim().toLowerCase();

  const dates = Object.keys(state.journals)
    .filter(d => {
      const j = state.journals[d];
      const hasContent = j.mainWork?.trim() || j.issues?.trim() || (j.metrics && j.metrics.length);
      if (!hasContent) return false;
      if (!q) return true;
      const metricsText = (j.metrics || []).map(m => `${m.label} ${m.value}`).join(' ').toLowerCase();
      return d.toLowerCase().includes(q) ||
        (j.mainWork || '').toLowerCase().includes(q) ||
        (j.issues || '').toLowerCase().includes(q) ||
        metricsText.includes(q);
    })
    .sort((a, b) => b.localeCompare(a));

  if (!dates.length) {
    list.innerHTML = `<p style="font-size:12px; color:var(--text-muted); text-align:center; padding:12px 0;">${q ? '검색 조건에 맞는 일지가 없습니다.' : '작성된 일지가 없습니다.'}</p>`;
    return;
  }

  list.innerHTML = dates.map(d => {
    const j = state.journals[d];
    const isAct = d === activeDate;
    return `
      <button data-on-click="${actionData("selectJournalDate", d)}"
        style="width:100%; min-width:0; text-align:left; padding:10px; border-radius:8px; border:1px solid ${isAct ? '#38BDF8' : 'var(--border-color)'}; background:${isAct ? 'rgba(56,189,248,0.08)' : 'transparent'};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="font-weight:700; font-size:12px;">${escapeHTML(d)}</span>
          ${j.isKeyResult ? `<span class="badge badge-ok" style="font-size:10px;">핵심 성과</span>` : ''}
        </div>
        <p style="font-size:11px; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:4px;">${escapeHTML(j.mainWork || '내용 없음')}</p>
      </button>
    `;
  }).join('');
  bindActions(list);
}

function saveCurrentJournal() {
  const dateStr = state.selectedJournalDate || getTodayStr();
  const j = getOrCreateJournal(dateStr);
  j.folderId = document.getElementById('journalFolderSelect').value;
  j.isKeyResult = document.getElementById('journalKeyResultCheck').checked;
  j.mainWork = document.getElementById('journalMainWork').value;
  j.issues = document.getElementById('journalIssues').value;
  j.nextPlan = document.getElementById('journalNextPlan').value;
  saveState();
  renderRecentJournals(dateStr);
}

function addJournalMetric() {
  const dateStr = state.selectedJournalDate || getTodayStr();
  const j = getOrCreateJournal(dateStr);
  if (!j.metrics) j.metrics = [];
  j.metrics.push({ label: '', value: '' });
  saveState();
  renderJournalMetrics(j.metrics);
}

function updateJournalMetric(idx, key, val) {
  const j = getOrCreateJournal(state.selectedJournalDate || getTodayStr());
  if (j.metrics[idx]) {
    j.metrics[idx][key] = val;
    saveState();
    renderRecentJournals(state.selectedJournalDate || getTodayStr());
  }
}

function removeJournalMetric(idx) {
  const j = getOrCreateJournal(state.selectedJournalDate || getTodayStr());
  j.metrics.splice(idx, 1);
  saveState();
  renderJournalMetrics(j.metrics);
}

function importCompletedTasksToJournal() {
  const dateStr = state.selectedJournalDate || getTodayStr();
  const doneTasks = state.tasks.filter(t => t.status === 'done' && (t.completedAt === dateStr || (!t.completedAt && t.dueDate === dateStr)));
  if (!doneTasks.length) {
    showToast(`${dateStr}에 완료 처리된 업무가 없습니다.`);
    return;
  }
  const lines = doneTasks.map(t => `- [${getFolderName(t.folderId)}] ${t.title}`).join('\n');
  const textarea = document.getElementById('journalMainWork');
  textarea.value = textarea.value.trim() ? `${textarea.value.trim()}\n${lines}` : lines;
  saveCurrentJournal();
  showToast(`완료된 업무 ${doneTasks.length}건을 불러왔습니다.`);
}

// ========================================================================
// 메모장 (목록 + 본문형)
// ========================================================================
let memoActiveId = null;
function memoList() { if (!state.memos) state.memos = []; return state.memos; }
function memoSorted() {
  return memoList().slice().sort((a, b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt));
}
function memoTitle(m) {
  const line = (m.text || '').split('\n').find(x => x.trim());
  return line ? line.trim().slice(0, 40) : '새 메모';
}
function memoTimeText(ts) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function pruneEmptyMemos() {
  state.memos = memoList().filter(m => m.text.trim() || m.id === memoActiveId);
}
function renderMemoBadge() {
  const el = document.getElementById('badge-memo');
  if (el) el.textContent = memoList().length;
}
function newMemo() {
  const m = { id: uid('m'), text: '', pinned: false, updatedAt: Date.now() };
  memoList().unshift(m);
  memoActiveId = m.id;
  pruneEmptyMemos();
  saveState();
  document.getElementById('memoSearchInput').value = '';
  renderMemoView(true);
  document.getElementById('memoText').focus();
}
function selectMemo(id) {
  memoActiveId = id;
  pruneEmptyMemos();
  renderMemoView(true);
}
function memoBackToList() {
  document.getElementById('memoLayout').classList.remove('editing');
}
function saveMemoText() {
  const m = memoList().find(x => x.id === memoActiveId);
  if (!m) return;
  m.text = document.getElementById('memoText').value;
  m.updatedAt = Date.now();
  saveState();
  renderMemoList();
}
function toggleMemoPin() {
  const m = memoList().find(x => x.id === memoActiveId);
  if (!m) return;
  m.pinned = !m.pinned;
  saveState();
  renderMemoView();
}
function deleteMemo() {
  const m = memoList().find(x => x.id === memoActiveId);
  if (!m) return;
  openModal({
    title: '메모 삭제',
    body: '<p style="font-size:13px;">이 메모를 삭제할까요?</p>',
    confirmText: '삭제',
    onConfirm: () => {
      state.memos = memoList().filter(x => x.id !== m.id);
      memoActiveId = null;
      saveState();
      renderMemoView(false);
    }
  });
}
function renderMemoList() {
  const q = (document.getElementById('memoSearchInput').value || '').trim().toLowerCase();
  const items = memoSorted().filter(m => !q || (m.text || '').toLowerCase().includes(q));
  const box = document.getElementById('memoList');
  if (!items.length) {
    box.innerHTML = `<p style="font-size:12px; color:var(--text-muted); text-align:center; padding:12px 0;">${q ? '검색 결과가 없습니다.' : '메모가 없습니다.'}</p>`;
    return;
  }
  box.innerHTML = items.map(m => `
    <button data-on-click="${actionData("selectMemo", m.id)}" class="memo-item ${m.id === memoActiveId ? 'active' : ''}">
      <div class="memo-item-title">${m.pinned ? '📌 ' : ''}${escapeHTML(memoTitle(m))}</div>
      <div class="memo-item-meta">${memoTimeText(m.updatedAt)}</div>
    </button>`).join('');
  bindActions(box);
}
function renderMemoView(openEditor) {
  const all = memoList();
  if (!all.find(m => m.id === memoActiveId)) memoActiveId = null;
  if (!memoActiveId && window.innerWidth > 900 && all.length) memoActiveId = memoSorted()[0].id;
  const m = all.find(x => x.id === memoActiveId);
  const ta = document.getElementById('memoText');
  ta.value = m ? m.text : '';
  ta.disabled = !m;
  ta.placeholder = m ? '생각나는 대로 적어 보세요. 첫 줄이 제목이 됩니다.' : '왼쪽에서 메모를 고르거나 [+ 새 메모]를 눌러 주세요.';
  document.getElementById('memoPinBtn').textContent = (m && m.pinned) ? '📌 고정 해제' : '📌 고정';
  const lay = document.getElementById('memoLayout');
  if (openEditor !== undefined) lay.classList.toggle('editing', !!m && openEditor);
  else if (!m) lay.classList.remove('editing');
  renderMemoList();
  renderMemoBadge();
}

// ========================================================================
// 성과 관리
// ========================================================================
function getPerformanceData() {
  const period = document.getElementById('perfPeriodSelect').value;
  const folderFilter = document.getElementById('perfFolderSelect').value;

  let minDate = '0000-01-01';
  if (period === 'week') minDate = getTodayStr(-7);
  else if (period === 'month') minDate = getTodayStr(-30);
  else if (period === 'year') minDate = getTodayStr(-365);

  const doneTasks = state.tasks.filter(t => {
    if (t.status !== 'done') return false;
    const d = t.completedAt || t.createdAt || getTodayStr();
    if (d < minDate) return false;
    if (folderFilter !== 'all' && t.folderId !== folderFilter) return false;
    return true;
  });

  const journals = Object.values(state.journals).filter(j => {
    if (j.date < minDate) return false;
    if (folderFilter !== 'all' && j.folderId !== folderFilter) return false;
    return j.mainWork?.trim() || j.issues?.trim() || (j.metrics && j.metrics.length);
  }).sort((a, b) => b.date.localeCompare(a.date));

  const keyJournals = journals.filter(j => j.isKeyResult);
  return { doneTasks, journals, keyJournals };
}

function renderPerformance() {
  const fSel = document.getElementById('perfFolderSelect');
  const prevVal = fSel.value;
  fSel.innerHTML = `<option value="all">전체 폴더</option>` +
    state.folders.map(f => `<option value="${escapeHTML(f.id)}">${escapeHTML(f.name)}</option>`).join('');
  if (Array.from(fSel.options).some(o => o.value === prevVal)) fSel.value = prevVal;

  const { doneTasks, journals, keyJournals } = getPerformanceData();

  document.getElementById('perf-done-count').textContent = `${doneTasks.length}건`;
  document.getElementById('perf-journal-count').textContent = `${journals.length}일`;
  document.getElementById('perf-key-count').textContent = `${keyJournals.length}건`;

  const chart = document.getElementById('perfFolderChart');
  const totalDone = doneTasks.length || 1;
  const groups = [...state.folders, { id: 'inbox', name: '수집함', color: '#94A3B8' }];

  chart.innerHTML = groups.map(g => {
    const cnt = doneTasks.filter(t => t.folderId === g.id).length;
    const pct = doneTasks.length ? Math.round((cnt / totalDone) * 100) : 0;
    return `
      <div style="display:flex; flex-direction:column; gap:4px;">
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="font-weight:700;">${escapeHTML(g.name)}</span>
          <span style="color:var(--text-secondary);">${cnt}건 (${pct}%)</span>
        </div>
        <div style="width:100%; height:9px; border-radius:999px; background:var(--header-cell-bg); overflow:hidden;">
          <div style="width:${pct}%; height:100%; background:${escapeHTML(g.color)}; border-radius:999px;"></div>
        </div>
      </div>
    `;
  }).join('');

  const keyList = document.getElementById('perfKeyResultsList');
  if (!keyJournals.length) {
    keyList.innerHTML = `<p style="font-size:12px; color:var(--text-muted); text-align:center; padding:24px 0;">선택한 기간에 지정된 핵심 성과가 없습니다.</p>`;
  } else {
    keyList.innerHTML = keyJournals.map(j => `
      <div style="padding:12px; border-radius:10px; border:1px solid var(--border-color); background:var(--header-cell-bg); display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-weight:800; font-size:12px;">${escapeHTML(j.date)}</span>
          <span class="badge badge-ok">${escapeHTML(getFolderName(j.folderId))}</span>
        </div>
        <p style="font-size:12px; white-space:pre-line;">${escapeHTML(j.mainWork)}</p>
        ${j.metrics?.length ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:2px;">
            ${j.metrics.filter(m => m.label || m.value).map(m => `
              <span class="badge badge-info">${escapeHTML(m.label)}: ${escapeHTML(m.value)}</span>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  }
}

function copyPerformanceReport() {
  const { doneTasks, journals, keyJournals } = getPerformanceData();
  let text = `[업무 성과 요약 보고서]\n`;
  text += `- 완료 업무: ${doneTasks.length}건 / 일지 작성: ${journals.length}일 / 핵심 성과: ${keyJournals.length}건\n\n`;
  text += `■ 핵심 성과 및 실적\n`;
  if (!keyJournals.length) text += `- 해당 기간 핵심 성과 없음\n`;
  keyJournals.forEach(j => {
    text += `[${j.date} | ${getFolderName(j.folderId)}]\n${j.mainWork}\n`;
    if (j.metrics?.length) text += `수치 실적: ${j.metrics.map(m => `${m.label}(${m.value})`).join(', ')}\n`;
    text += `\n`;
  });

  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  showToast('보고서용 텍스트가 복사되었습니다.');
}

function exportPerformanceCSV() {
  const { journals } = getPerformanceData();
  const headers = ['날짜', '폴더', '핵심성과여부', '주요수행내용', '문제해결및개선', '수치실적'];
  const rows = journals.map(j => [
    j.date,
    getFolderName(j.folderId),
    j.isKeyResult ? 'Y' : 'N',
    (j.mainWork || '').replace(/\n/g, ' '),
    (j.issues || '').replace(/\n/g, ' '),
    (j.metrics || []).map(m => `${m.label}:${m.value}`).join(' / ')
  ]);

  const csvContent = '\uFEFF' + [headers, ...rows]
    .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Q-WORKFLOW_성과리포트_${getTodayStr()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('엑셀(CSV) 파일이 다운로드되었습니다.');
}

// ========================================================================
// JSON 백업 및 복원
// ========================================================================
function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Q-WORKFLOW_백업_${getTodayStr()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('전체 데이터가 JSON 파일로 백업되었습니다.');
}

function parseBackupState(text) {
  const backup = JSON.parse(text);
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const isId = value => typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
  const isDate = value => typeof value === 'string' && /^\d{4,}-\d{2}-\d{2}$/.test(value);
  const isOptionalText = value => value == null || typeof value === 'string';
  const isOptionalDate = value => value == null || value === '' || isDate(value);

  if (!isRecord(backup) || !Array.isArray(backup.tasks) || !Array.isArray(backup.folders)) {
    throw new Error('백업 형식 오류');
  }

  // 식별자, 날짜, 색상은 화면 템플릿에서도 사용되므로 저장 전에 형식을 확인한다.
  const validFolders = backup.folders.every(folder => isRecord(folder) && isId(folder.id) &&
    typeof folder.name === 'string' && typeof folder.color === 'string' &&
    /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(folder.color));
  const validTasks = backup.tasks.every(task => isRecord(task) && isId(task.id) &&
    typeof task.title === 'string' && isOptionalDate(task.dueDate) &&
    isOptionalText(task.createdAt) && isOptionalText(task.completedAt) &&
    (task.subtasks == null || (Array.isArray(task.subtasks) &&
      task.subtasks.every(subtask => isRecord(subtask) && isId(subtask.id)))));

  const journals = backup.journals ?? {};
  const memos = backup.memos ?? [];
  const validJournals = isRecord(journals) && Object.entries(journals).every(([date, journal]) =>
    isDate(date) && isRecord(journal) && (journal.date == null || isDate(journal.date)) &&
    (journal.metrics == null || (Array.isArray(journal.metrics) && journal.metrics.every(isRecord))));
  const validMemos = Array.isArray(memos) && memos.every(memo =>
    isRecord(memo) && isId(memo.id) && typeof memo.text === 'string');

  if (!validFolders || !validTasks || !validJournals || !validMemos) {
    throw new Error('백업 데이터 오류');
  }

  const views = ['inbox', ...DEFAULT_BASIC_NAV_ORDER, ...DEFAULT_RECORD_NAV_ORDER, ...DEFAULT_TOOL_NAV_ORDER,
    ...backup.folders.map(folder => folder.id)];
  return {
    ...backup,
    journals,
    memos,
    currentView: views.includes(backup.currentView) ? backup.currentView : 'inbox',
    basicNavOrder: normalizeNavOrder(backup.basicNavOrder, DEFAULT_BASIC_NAV_ORDER),
    recordNavOrder: normalizeNavOrder(backup.recordNavOrder, DEFAULT_RECORD_NAV_ORDER),
    toolNavOrder: normalizeNavOrder(backup.toolNavOrder, DEFAULT_TOOL_NAV_ORDER),
    sidebarSectionOrder: normalizeNavOrder(backup.sidebarSectionOrder, DEFAULT_SIDEBAR_SECTION_ORDER)
  };
}

function importJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const restored = parseBackupState(ev.target.result);
      if (!saveState(restored)) return;
      applyTheme();
      applySidebarCollapsedState();
      renderAll();
      showToast('백업 데이터가 성공적으로 복원되었습니다.');
    } catch (err) {
      showToast('올바른 Q-WORKFLOW JSON 백업 파일이 아닙니다.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

window.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyTheme();
  applySidebarCollapsedState();
  renderAll();
});

// Bind native listeners on trusted markup so nested actions retain browser event order.
const ACTION_HANDLERS = {
  addJournalMetric: () => addJournalMetric(),
  addNewTask: () => addNewTaskInCurrentView(),
  addNewTaskInCurrentView: (event, element, args) => addNewTaskInCurrentView(args[0]),
  addSubtask: (event) => addSubtask(event),
  bulkComplete: () => bulkComplete(),
  bulkDelete: () => bulkDelete(),
  bulkMoveFolder: (event, element) => bulkMoveFolder(element.value),
  bulkSetDueDate: (event, element) => bulkSetDueDate(element.value),
  chooseBackupFile: (event, element) => document.getElementById('importFileInput').click(),
  clearJournalSearch: () => clearJournalSearch(),
  clearSelection: () => clearSelection(),
  clearTaskSearch: () => clearTaskSearch(),
  closeDetailDrawer: () => closeDetailDrawer(),
  closeFirebaseConfigModal: () => window.closeFirebaseConfigModal?.(),
  closeModal: () => closeModal(),
  commitInboxTask: (event, element, args) => commitInboxTask(event, args[0]),
  confirmDeleteCurrentTask: () => confirmDeleteCurrentTask(),
  confirmDetailInboxStaging: () => confirmDetailInboxStaging(),
  copyPerformanceReport: () => copyPerformanceReport(),
  deleteFolder: (event, element, args) => deleteFolder(event, args[0]),
  deleteMemo: () => deleteMemo(),
  deleteSubtask: (event, element, args) => deleteSubtask(args[0]),
  exportJSON: () => exportJSON(),
  exportPerformanceCSV: () => exportPerformanceCSV(),
  handleCalendarDrop: (event, element, args) => handleCalendarDrop(event, args[0]),
  handleCloudAuthClick: () => window.handleCloudAuthClick?.(),
  handleDragEnd: (event) => handleDragEnd(event),
  handleDropToFolder: (event, element, args) => handleDropToFolder(event, args[0]),
  handleFolderDragLeave: (event) => handleFolderDragLeave(event),
  handleFolderDragOver: (event) => handleFolderDragOver(event),
  handleFolderDragStart: (event, element, args) => handleFolderDragStart(event, args[0]),
  handleJournalSearchInput: () => handleJournalSearchInput(),
  handleKanbanColDragLeave: (event) => handleKanbanColDragLeave(event),
  handleKanbanColDragOver: (event) => handleKanbanColDragOver(event),
  handleKanbanColDrop: (event, element, args) => handleKanbanColDrop(event, args[0]),
  handleNavDragLeave: (event) => handleNavDragLeave(event),
  handleNavDragOver: (event, element, args) => handleNavDragOver(event, args[0], args[1]),
  handleNavDragStart: (event, element, args) => handleNavDragStart(event, args[0], args[1]),
  handleNavDrop: (event, element, args) => handleNavDrop(event, args[0], args[1]),
  handleQuickCapture: (event) => handleQuickCapture(event),
  handleSectionDragEnd: (event) => handleSectionDragEnd(event),
  handleSectionDragLeave: (event) => handleSectionDragLeave(event),
  handleSectionDragOver: (event, element, args) => handleSectionDragOver(event, args[0]),
  handleSectionDragStart: (event, element, args) => handleSectionDragStart(event, args[0]),
  handleSectionDrop: (event, element, args) => handleSectionDrop(event, args[0]),
  handleSidebarHeaderClose: () => handleSidebarHeaderClose(),
  handleSortChange: (event, element) => handleSortChange(element.value),
  handleTaskDragLeave: (event) => handleTaskDragLeave(event),
  handleTaskDragOver: (event) => handleTaskDragOver(event),
  handleTaskDragStart: (event, element, args) => handleTaskDragStart(event, args[0]),
  handleTaskDrop: (event, element, args) => handleTaskDrop(event, args[0]),
  handleTaskSearchInput: () => handleTaskSearchInput(),
  importCompletedTasksToJournal: () => importCompletedTasksToJournal(),
  importJSON: (event) => importJSON(event),
  memoBackToList: () => memoBackToList(),
  moveSubtask: (event, element, args) => moveSubtask(args[0], args[1]),
  moveTaskOrderMobile: (event, element, args) => moveTaskOrderMobile(event, args[0], args[1]),
  newMemo: () => newMemo(),
  openActiveToolInNewTab: () => openActiveToolInNewTab(),
  openDetailDrawer: (event, element, args) => openDetailDrawer(args[0]),
  openFirebaseConfigModal: () => window.openFirebaseConfigModal?.(),
  openFolderModal: () => openFolderModal(),
  openFolderModalAndStop: (event, element, args) => { event.stopPropagation(); openFolderModal(args[0]); },
  openInboxOnKey: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setView('inbox'); } },
  preventDefault: (event) => event.preventDefault(),
  reloadActiveTool: () => reloadActiveTool(),
  removeJournalMetric: (event, element, args) => removeJournalMetric(args[0]),
  renderMemoList: () => renderMemoList(),
  renderPerformance: () => renderPerformance(),
  resetCalendarDate: () => resetCalendarDate(),
  resetFirebaseConfig: () => window.resetFirebaseConfig?.(),
  returnCurrentTaskToInbox: () => returnCurrentTaskToInbox(),
  returnTaskToInbox: (event, element, args) => returnTaskToInbox(event, args[0]),
  saveCurrentJournal: () => saveCurrentJournal(),
  saveFirebaseConfigFromModal: () => window.saveFirebaseConfigFromModal?.(),
  saveMemoText: () => saveMemoText(),
  selectJournalDate: (event, element, args) => selectJournalDate(args[0]),
  selectJournalDateFromInput: (event, element) => selectJournalDate(element.value),
  selectMemo: (event, element, args) => selectMemo(args[0]),
  selectTodayJournal: () => selectJournalDate(getTodayStr()),
  setDisplayMode: (event, element, args) => setDisplayMode(args[0]),
  setView: (event, element, args) => setView(args[0]),
  shiftJournalDate: (event, element, args) => shiftJournalDate(args[0]),
  shiftMonth: (event, element, args) => shiftMonth(args[0]),
  shiftWeek: (event, element, args) => shiftWeek(args[0]),
  signOutFirebase: () => window.signOutFirebase?.(),
  stopPropagation: (event) => event.stopPropagation(),
  toggleDetailImportant: () => toggleDetailImportant(),
  toggleMemoPin: () => toggleMemoPin(),
  toggleMobileSidebar: (event, element, args) => toggleMobileSidebar(args[0]),
  toggleSelectAllVisible: (event, element) => toggleSelectAllVisible(element.checked),
  toggleSelectTask: (event, element, args) => toggleSelectTask(event, args[0], element.checked),
  toggleSidebarUniversal: () => toggleSidebarUniversal(),
  toggleSortDir: () => toggleSortDir(),
  toggleSubtask: (event, element, args) => toggleSubtask(args[0]),
  toggleTaskDoneAndStop: (event, element, args) => { event.stopPropagation(); toggleTaskDone(args[0]); },
  toggleTaskImportant: (event, element, args) => toggleTaskImportant(args[0]),
  toggleTaskImportantAndStop: (event, element, args) => { event.stopPropagation(); toggleTaskImportant(args[0]); },
  toggleTheme: () => toggleTheme(),
  triggerToastAction: (event, element, args) => triggerToastAction(args[0], element),
  undoAndDismissToast: (event, element) => { executeUndo(); element.parentElement.remove(); },
  updateDetailField: (event, element, args) => updateDetailField(args[0], element.value),
  updateJournalMetric: (event, element, args) => updateJournalMetric(args[0], args[1], element.value),
  updateTaskInline: (event, element, args) => updateTaskInline(event, args[0], args[1], element.value),
};
const ACTION_ATTRIBUTES = ['change', 'click', 'dragend', 'dragleave', 'dragover', 'dragstart', 'drop', 'input', 'keydown', 'submit'].map(type => [type, 'data-on-' + type]);
const ACTION_SELECTOR = ACTION_ATTRIBUTES.map(([, attribute]) => '[' + attribute + ']').join(',');

function actionData(name, ...args) {
  return escapeHTML(JSON.stringify([name, ...args]));
}

function bindActions(root) {
  for (const element of root.querySelectorAll(ACTION_SELECTOR)) {
    for (const [type, attribute] of ACTION_ATTRIBUTES) {
      const value = element.getAttribute(attribute);
      if (!value) continue;
      const [name, ...args] = value.startsWith('[') ? JSON.parse(value) : [value];
      if (!Object.hasOwn(ACTION_HANDLERS, name)) continue;
      const handler = ACTION_HANDLERS[name];
      element.addEventListener(type, event => handler(event, element, args));
    }
  }
}

bindActions(document);
