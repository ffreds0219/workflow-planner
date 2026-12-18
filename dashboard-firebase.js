import { initializeApp, getApps, deleteApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

// Firebase 웹 앱 설정 (기본 고정)
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyChrHstjZZeMezFhiq2gWky8955wYHEKPs',
  authDomain: 'workflow-ec653.firebaseapp.com',
  projectId: 'workflow-ec653',
  storageBucket: 'workflow-ec653.firebasestorage.app',
  messagingSenderId: '1054180405877',
  appId: '1:1054180405877:web:2c82f6c7df353932a9be3c',
  measurementId: 'G-TN75XNBKXW'
};

const FIREBASE_CONFIG_STORAGE_KEY = 'q_workflow_firebase_config_v1';
const CLIENT_ID = 'client_' + Math.random().toString(36).slice(2) + '_' + Date.now();

const TOOL_SYNC_SPECS = {
  tool_bom: {
    keys: ['bom_management_data_v1', 'bom_import_history_v1']
  },
  tool_cell_inbound: {
    keys: ['cell_pallet_calculator_backup_v1']
  },
  tool_cell_mixing: {
    keys: ['cellMixing_config', 'cellMixing_inputs']
  },
  tool_prod_order: {
    keys: ['MOD_OPS_ORDER_NOTICE_V2']
  }
};

let fbApp = null;
let fbAuth = null;
let fbDb = null;
let currentUser = null;
let unsubscribeSnapshot = null;
let unsubscribeAuth = null;
let uploadTimer = null;
let isApplyingRemoteSnapshot = false;

const toolSnapshotUnsubs = {};
const toolUploadTimers = {};
const toolApplyingFlags = {};

function setSyncStatus(text, color = '#10B981') {
  const dot = document.getElementById('syncStatusDot');
  const label = document.getElementById('syncStatusText');
  if (dot) dot.style.background = color;
  if (label) label.textContent = text;
}

function updateAuthButtonUI() {
  const btn = document.getElementById('cloudAuthBtn');
  const accountBox = document.getElementById('firebaseAccountBox');
  const accountEmail = document.getElementById('firebaseAccountEmail');
  if (!btn) return;

  if (currentUser) {
    const displayLabel = currentUser.displayName || currentUser.email || '연동됨';
    btn.textContent = `☁ ${displayLabel}`;
    btn.classList.add('connected');
    btn.title = `${currentUser.email || ''} (클릭하여 계정/동기화 관리)`;
    if (accountBox && accountEmail) {
      accountBox.classList.remove('hidden');
      accountEmail.textContent = currentUser.email || currentUser.uid;
    }
  } else {
    btn.textContent = fbAuth ? '☁ Google 로그인' : '☁ Google 동기화';
    btn.classList.remove('connected');
    btn.title = 'Google 계정으로 실시간 클라우드 동기화';
    if (accountBox) accountBox.classList.add('hidden');
  }
}

function getActiveFirebaseConfig() {
  if (DEFAULT_FIREBASE_CONFIG.apiKey && DEFAULT_FIREBASE_CONFIG.projectId) {
    return DEFAULT_FIREBASE_CONFIG;
  }
  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return (parsed && parsed.apiKey && parsed.projectId) ? parsed : null;
  } catch (e) {
    return null;
  }
}

function parseFirebaseConfigInput(rawText) {
  const text = (rawText || '').trim();
  if (!text) return null;
  try {
    const jsonCandidate = text
      .replace(/^[\s\S]*?(\{[\s\S]*\})[\s\S]*$/, '$1');
    const parsed = JSON.parse(jsonCandidate);
    if (parsed && parsed.apiKey && parsed.projectId) return parsed;
  } catch (e) {
    // JS 객체 리터럴 형식 파싱 폴백
  }

  const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId', 'measurementId'];
  const extracted = {};
  keys.forEach(k => {
    const re = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
    const match = text.match(re);
    if (match) extracted[k] = match[1].trim();
  });
  return (extracted.apiKey && extracted.projectId) ? extracted : null;
}

function applyRemoteState(remoteData) {
  if (!remoteData || typeof remoteData !== 'object') return;
  isApplyingRemoteSnapshot = true;
  try {
    state = {
      ...createInitialData(),
      ...remoteData,
      folders: Array.isArray(remoteData.folders) ? remoteData.folders : [],
      tasks: Array.isArray(remoteData.tasks) ? remoteData.tasks : [],
      journals: (remoteData.journals && typeof remoteData.journals === 'object') ? remoteData.journals : {},
      memos: Array.isArray(remoteData.memos) ? remoteData.memos : [],
      basicNavOrder: normalizeNavOrder(remoteData.basicNavOrder, DEFAULT_BASIC_NAV_ORDER),
      recordNavOrder: normalizeNavOrder(remoteData.recordNavOrder, DEFAULT_RECORD_NAV_ORDER),
      toolNavOrder: normalizeNavOrder(remoteData.toolNavOrder, DEFAULT_TOOL_NAV_ORDER),
      sidebarSectionOrder: normalizeNavOrder(remoteData.sidebarSectionOrder, DEFAULT_SIDEBAR_SECTION_ORDER)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyTheme();
    applySidebarCollapsedState();
    renderAll();
  } finally {
    isApplyingRemoteSnapshot = false;
  }
}

async function pushStateToCloud() {
  if (!fbDb || !currentUser || isApplyingRemoteSnapshot) return;
  setSyncStatus('클라우드 저장 중...', '#38BDF8');
  try {
    const docRef = doc(fbDb, 'users', currentUser.uid, 'appData', 'main');
    const cleanState = JSON.parse(JSON.stringify(state));
    await setDoc(docRef, {
      data: cleanState,
      clientId: CLIENT_ID,
      updatedAt: serverTimestamp()
    });
    setSyncStatus('클라우드 동기화됨', '#10B981');
  } catch (err) {
    console.error('Firestore 업로드 실패:', err);
    setSyncStatus('동기화 오류', '#EF4444');
  }
}

function scheduleUpload() {
  if (!fbDb || !currentUser || isApplyingRemoteSnapshot) return;
  setSyncStatus('클라우드 대기 중...', '#38BDF8');
  clearTimeout(uploadTimer);
  uploadTimer = setTimeout(() => {
    pushStateToCloud();
  }, 450);
}

function readToolLocalPayload(toolKey) {
  const spec = TOOL_SYNC_SPECS[toolKey];
  if (!spec) return null;
  const payload = {};
  let hasAny = false;
  spec.keys.forEach((k) => {
    const raw = localStorage.getItem(k);
    if (raw !== null) {
      hasAny = true;
      try {
        payload[k] = JSON.parse(raw);
      } catch (e) {
        payload[k] = raw;
      }
    }
  });
  return hasAny ? payload : null;
}

function writeToolLocalPayload(toolKey, payload) {
  const spec = TOOL_SYNC_SPECS[toolKey];
  if (!spec || !payload || typeof payload !== 'object') return;
  toolApplyingFlags[toolKey] = true;
  try {
    spec.keys.forEach((k) => {
      if (payload[k] !== undefined && payload[k] !== null) {
        const val = typeof payload[k] === 'string' ? payload[k] : JSON.stringify(payload[k]);
        localStorage.setItem(k, val);
      } else {
        localStorage.removeItem(k);
      }
    });
    const frame = document.querySelector(`#toolFrameHost .tool-iframe[data-tool-id="${toolKey}"]`);
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage({ type: 'qworkflow-tool-data-reload', toolKey }, '*');
      } catch (e) {}
    }
  } finally {
    toolApplyingFlags[toolKey] = false;
  }
}

async function pushToolToCloud(toolKey) {
  if (!fbDb || !currentUser || toolApplyingFlags[toolKey]) return;
  const payload = readToolLocalPayload(toolKey);
  if (!payload) return;
  setSyncStatus('클라우드 저장 중...', '#38BDF8');
  try {
    const docRef = doc(fbDb, 'users', currentUser.uid, 'appData', toolKey);
    const cleanData = JSON.parse(JSON.stringify(payload));
    await setDoc(docRef, {
      data: cleanData,
      clientId: CLIENT_ID,
      updatedAt: serverTimestamp()
    });
    setSyncStatus('클라우드 동기화됨', '#10B981');
  } catch (err) {
    console.error(`Firestore 도구(${toolKey}) 업로드 실패:`, err);
    setSyncStatus('동기화 오류', '#EF4444');
  }
}

function scheduleToolUpload(toolKey) {
  if (!fbDb || !currentUser || toolApplyingFlags[toolKey] || !TOOL_SYNC_SPECS[toolKey]) return;
  setSyncStatus('클라우드 대기 중...', '#38BDF8');
  clearTimeout(toolUploadTimers[toolKey]);
  toolUploadTimers[toolKey] = setTimeout(() => {
    pushToolToCloud(toolKey);
  }, 450);
}

function stopAllToolSync() {
  Object.keys(toolSnapshotUnsubs).forEach((k) => {
    if (typeof toolSnapshotUnsubs[k] === 'function') toolSnapshotUnsubs[k]();
    delete toolSnapshotUnsubs[k];
  });
  Object.keys(toolUploadTimers).forEach((k) => {
    clearTimeout(toolUploadTimers[k]);
    delete toolUploadTimers[k];
  });
}

async function startToolRealtimeSync(user, toolKey) {
  if (typeof toolSnapshotUnsubs[toolKey] === 'function') {
    toolSnapshotUnsubs[toolKey]();
    delete toolSnapshotUnsubs[toolKey];
  }
  const docRef = doc(fbDb, 'users', user.uid, 'appData', toolKey);
  try {
    const initialSnap = await getDoc(docRef);
    if (!initialSnap.exists()) {
      await pushToolToCloud(toolKey);
    } else {
      const payload = initialSnap.data();
      if (payload && payload.data) {
        writeToolLocalPayload(toolKey, payload.data);
      }
    }

    toolSnapshotUnsubs[toolKey] = onSnapshot(docRef, (snap) => {
      if (!snap.exists()) return;
      if (snap.metadata.hasPendingWrites) return;
      const payload = snap.data();
      if (!payload || !payload.data) return;
      if (payload.clientId === CLIENT_ID) {
        setSyncStatus('클라우드 동기화됨', '#10B981');
        return;
      }
      writeToolLocalPayload(toolKey, payload.data);
      setSyncStatus('클라우드 동기화됨', '#10B981');
    }, (err) => {
      console.error(`Firestore 도구(${toolKey}) 구독 오류:`, err);
    });
  } catch (err) {
    console.error(`Firestore 도구(${toolKey}) 초기 동기화 오류:`, err);
  }
}

async function startRealtimeSync(user) {
  if (unsubscribeSnapshot) {
    unsubscribeSnapshot();
    unsubscribeSnapshot = null;
  }
  stopAllToolSync();
  const docRef = doc(fbDb, 'users', user.uid, 'appData', 'main');
  setSyncStatus('클라우드 불러오는 중...', '#38BDF8');

  try {
    const initialSnap = await getDoc(docRef);
    if (!initialSnap.exists()) {
      await pushStateToCloud();
    } else {
      const payload = initialSnap.data();
      if (payload && payload.data) {
        applyRemoteState(payload.data);
      }
    }

    unsubscribeSnapshot = onSnapshot(docRef, (snap) => {
      if (!snap.exists()) return;
      if (snap.metadata.hasPendingWrites) return;
      const payload = snap.data();
      if (!payload || !payload.data) return;
      if (payload.clientId === CLIENT_ID) {
        setSyncStatus('클라우드 동기화됨', '#10B981');
        return;
      }
      applyRemoteState(payload.data);
      setSyncStatus('클라우드 동기화됨', '#10B981');
    }, (err) => {
      console.error('Firestore 실시간 구독 오류:', err);
      setSyncStatus('오프라인 저장됨', '#F59E0B');
    });

    await Promise.all(Object.keys(TOOL_SYNC_SPECS).map((toolKey) => startToolRealtimeSync(user, toolKey)));
    setSyncStatus('클라우드 동기화됨', '#10B981');
  } catch (err) {
    console.error('Firestore 초기 동기화 오류:', err);
    setSyncStatus('동기화 오류', '#EF4444');
  }
}

async function initFirebase(config) {
  if (unsubscribeSnapshot) {
    unsubscribeSnapshot();
    unsubscribeSnapshot = null;
  }
  stopAllToolSync();
  if (unsubscribeAuth) {
    unsubscribeAuth();
    unsubscribeAuth = null;
  }
  const existingApps = getApps();
  for (const app of existingApps) {
    await deleteApp(app);
  }

  fbApp = null;
  fbAuth = null;
  fbDb = null;
  currentUser = null;

  if (!config) {
    setSyncStatus('로컬 저장됨', '#10B981');
    updateAuthButtonUI();
    return false;
  }

  try {
    fbApp = initializeApp(config);
    fbAuth = getAuth(fbApp);
    fbDb = initializeFirestore(fbApp, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });

    unsubscribeAuth = onAuthStateChanged(fbAuth, (user) => {
      currentUser = user || null;
      updateAuthButtonUI();
      if (currentUser) {
        startRealtimeSync(currentUser);
      } else {
        if (unsubscribeSnapshot) {
          unsubscribeSnapshot();
          unsubscribeSnapshot = null;
        }
        stopAllToolSync();
        setSyncStatus('로컬 저장됨', '#10B981');
      }
    });
    return true;
  } catch (err) {
    console.error('Firebase 초기화 실패:', err);
    setSyncStatus('설정 오류', '#EF4444');
    updateAuthButtonUI();
    return false;
  }
}

window.handleCloudAuthClick = async function () {
  if (!fbAuth) {
    window.openFirebaseConfigModal();
    return;
  }
  if (currentUser) {
    window.openFirebaseConfigModal();
    return;
  }
  if (location.protocol === 'file:') {
    showToast('file:// 환경에서는 Google 로그인이 제한됩니다. localhost 또는 웹 서버에서 실행해 주세요.');
    window.openFirebaseConfigModal();
    return;
  }
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(fbAuth, provider);
    showToast('Google 계정이 연결되어 실시간 동기화가 시작됩니다.');
  } catch (err) {
    console.error('Google 로그인 실패:', err);
    showToast('Google 로그인에 실패했습니다. (승인된 도메인 또는 팝업 차단 확인)');
  }
};

window.signOutFirebase = async function () {
  if (!fbAuth) return;
  try {
    await signOut(fbAuth);
    window.closeFirebaseConfigModal();
    showToast('로그아웃되었습니다. 이후 변경 사항은 로컬에 저장됩니다.');
  } catch (err) {
    showToast('로그아웃 중 오류가 발생했습니다.');
  }
};

window.openFirebaseConfigModal = function () {
  const overlay = document.getElementById('firebaseModalOverlay');
  const warn = document.getElementById('firebaseFileProtocolWarn');
  const input = document.getElementById('firebaseConfigInput');
  if (warn) {
    warn.classList.toggle('hidden', location.protocol !== 'file:');
  }
  const activeCfg = getActiveFirebaseConfig();
  if (input) {
    input.value = activeCfg ? JSON.stringify(activeCfg, null, 2) : '';
  }
  updateAuthButtonUI();
  if (overlay) overlay.classList.remove('hidden');
};

window.closeFirebaseConfigModal = function () {
  const overlay = document.getElementById('firebaseModalOverlay');
  if (overlay) overlay.classList.add('hidden');
};

window.saveFirebaseConfigFromModal = async function () {
  const input = document.getElementById('firebaseConfigInput');
  const parsed = parseFirebaseConfigInput(input ? input.value : '');
  if (!parsed) {
    showToast('올바른 firebaseConfig 객체(apiKey, projectId 포함)를 입력해 주세요.');
    return;
  }
  if (typeof parsed.authDomain !== 'string' ||
      !/^[a-z0-9-]+\.(firebaseapp\.com|web\.app)$/i.test(parsed.authDomain)) {
    showToast('Firebase 설정의 authDomain에는 firebaseapp.com 또는 web.app의 프로젝트 도메인을 사용해 주세요.');
    return;
  }
  localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(parsed));
  const ok = await initFirebase(parsed);
  if (ok) {
    window.closeFirebaseConfigModal();
    showToast('Firebase 설정이 저장되었습니다. Google 로그인으로 동기화를 시작하세요.');
  } else {
    showToast('Firebase 초기화에 실패했습니다. 설정값을 확인해 주세요.');
  }
};

window.resetFirebaseConfig = async function () {
  localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
  const input = document.getElementById('firebaseConfigInput');
  if (input) input.value = '';
  await initFirebase(null);
  window.closeFirebaseConfigModal();
  showToast('Firebase 연동 설정이 초기화되었습니다.');
};

window.addEventListener('message', (event) => {
  if (event.origin !== location.origin || event.data?.type !== 'qworkflow-tool-data-changed') return;
  const { toolKey } = event.data;
  if (!Object.hasOwn(TOOL_SYNC_SPECS, toolKey)) return;
  const frame = document.querySelector(`#toolFrameHost .tool-iframe[data-tool-id="${toolKey}"]`);
  if (event.source === frame?.contentWindow) scheduleToolUpload(toolKey);
});

window.addEventListener('storage', (event) => {
  if (!event.key) return;
  Object.entries(TOOL_SYNC_SPECS).forEach(([toolKey, spec]) => {
    if (spec.keys.includes(event.key)) {
      scheduleToolUpload(toolKey);
    }
  });
});

window.FirebaseSync = {
  scheduleUpload,
  pushStateToCloud,
  scheduleToolUpload
};

initFirebase(getActiveFirebaseConfig());
