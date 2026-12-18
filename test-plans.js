(function () {
  "use strict";

  const THEME_STORAGE_KEY = "test_plan_minutes_theme_v1";
  const DATA_STORAGE_KEY = "test_plan_minutes_state_v1";

  const LIST_COLUMNS = [
    "No",
    "주차",
    "담당자",
    "계획일시",
    "실행일시",
    "테스트명",
    "라인",
    "수량",
    "유실시간",
    "내용",
    "BOM 여부",
    "Material code",
    "제품 처리",
    "출하일",
    "구분적재",
    "TEST 오너",
    "Test 목적",
    "변경점",
    "자재 준비 여부"
  ];

  const RAW_FIELD_ORDER = [
    "No", "주차", "담당자",
    "계획일시", "실행일시", "라인",
    "테스트명", "내용", "Test 목적",
    "수량", "유실시간", "TEST 오너",
    "BOM 여부", "Material code", "제품 처리",
    "출하일", "구분적재", "변경점",
    "자재 준비 여부"
  ];
  const WIDE_COLUMNS = new Set(["테스트명", "내용", "Test 목적"]);
  const SOURCE_23_PICK_INDEXES = [0, 1, 2, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  const SOURCE_25_PICK_INDEXES = [0, 1, 2, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24];

  const TEAM_TO_DEPARTMENT_MAP = {
    "모듈소재개발팀": "개발팀",
    "모듈생산팀": "생산팀",
    "모듈공정팀": "공정팀",
    "모듈품질팀": "품질팀",
    "모듈장비팀": "장비팀"
  };

  const SUMMARY_TABLE_HEADERS = ["RTF 계획", "실행 계획", "담당부서", "담당자", "라인", "계획수량", "항목"];
  const SUMMARY_TABLE_COL_PCTS = ["9%", "9%", "8%", "8%", "6%", "8%", "52%"];
  const PLAN_TABLE_HEADERS = ["일시", "담당부서", "담당자", "라인", "계획수량", "계획유실", "테스트 명", "테스트 목적"];
  const PLAN_TABLE_COL_PCTS = ["10%", "8%", "8%", "6%", "8%", "8%", "26%", "26%"];

  const INPUT_TEMPLATE_COL_TO_FIELD = {
    0: "No",
    1: "주차",
    2: "담당자",
    6: "계획일시",
    7: "실행일시",
    8: "테스트명",
    9: "라인",
    10: "수량",
    11: "유실시간",
    14: "내용",
    15: "BOM 여부",
    16: "Material code",
    17: "제품 처리",
    18: "출하일",
    19: "구분적재",
    20: "TEST 오너",
    22: "Test 목적",
    23: "변경점",
    24: "자재 준비 여부"
  };

  const INPUT_TEMPLATE_23_COL_TO_FIELD = {
    0: "No",
    1: "주차",
    2: "담당자",
    6: "계획일시",
    7: "실행일시",
    8: "테스트명",
    9: "라인",
    10: "수량",
    11: "유실시간",
    13: "내용",
    14: "BOM 여부",
    15: "Material code",
    16: "제품 처리",
    17: "출하일",
    18: "구분적재",
    19: "TEST 오너",
    20: "Test 목적",
    21: "변경점",
    22: "자재 준비 여부"
  };

  const INPUT_TEMPLATE_HEADER_ROWS = [
    [
      "모듈개발팀 및 모듈공정팀 주간 Test 계획 (진천)",
      "", "", "", "", "", "", "", "", "", "", "", "",
      "", "", "", "", "", "", "", "", "", "", "", ""
    ],
    [
      "No", "주차", "업무 담당자", "", "장비팀 협조", "",
      "유실계획 반영 일시", "요청일시", "프로젝트 명", "사용 라인", "제작 모듈 수량",
      "생산 Loss", "", "", "", "BOM 여부", "Material code",
      "Test 후 제품 처리", "", "별도 적재 구분 여부", "TEST 오너 필요 여부",
      "내역", "Test 목적", "변경점", "자재 준비 여부 (없을 시 일정 기입 바람)"
    ],
    [
      "", "", "정", "부", "필요 여부", "담당자",
      "", "", "", "LINE", "",
      "시간(시간)", "실제 유실시간(분)", "모듈 유실 수량(개)", "내용", "", "",
      "제품 처리 안", "출하일", "", "",
      "", "", "", ""
    ]
  ];

  const INPUT_TEMPLATE_MERGES = [
    "A1:Y1",
    "A2:A3", "B2:B3", "C2:D2", "E2:F2",
    "G2:G3", "H2:H3", "I2:I3", "K2:K3",
    "L2:O2", "P2:P3", "Q2:Q3", "R2:S2",
    "T2:T3", "U2:U3", "V2:V3", "W2:W3", "X2:X3", "Y2:Y3"
  ];

  function createEmptyExtraTemplateCols() {
    return {
      subOwner: "",
      equipNeeded: "",
      equipOwner: "",
      actualLossMin: "",
      lossModuleQty: "",
      details: ""
    };
  }

  function normalizeExtraTemplateCols(raw) {
    const base = createEmptyExtraTemplateCols();
    if (!raw || typeof raw !== "object") return base;
    Object.keys(base).forEach((key) => {
      base[key] = raw[key] !== undefined ? String(raw[key]).trim() : "";
    });
    return base;
  }

  function extractExtraTemplateCols(cells) {
    const extra = createEmptyExtraTemplateCols();
    if (!Array.isArray(cells)) return extra;
    const pick = (idx) => (cells[idx] !== undefined ? String(cells[idx]).trim() : "");
    if (cells.length >= 25) {
      extra.subOwner = pick(3);
      extra.equipNeeded = pick(4);
      extra.equipOwner = pick(5);
      extra.actualLossMin = pick(12);
      extra.lossModuleQty = pick(13);
      extra.details = pick(21);
      return extra;
    }
    if (cells.length >= 23) {
      extra.subOwner = pick(3);
      extra.equipNeeded = pick(4);
      extra.equipOwner = pick(5);
      extra.lossModuleQty = pick(12);
    }
    return extra;
  }

  function mapRowWithHeaderMap(cells, headerColMap) {
    if (headerColMap && headerColMap.size >= 8) {
      const fields = createEmptyFields();
      headerColMap.forEach((colName, relIdx) => {
        fields[colName] = cells[relIdx] !== undefined ? String(cells[relIdx]).trim() : "";
      });
      return fields;
    }
    if (Array.isArray(cells) && cells.length >= 25) {
      const fields = createEmptyFields();
      Object.entries(INPUT_TEMPLATE_COL_TO_FIELD).forEach(([idxText, colName]) => {
        const idx = Number(idxText);
        fields[colName] = cells[idx] !== undefined ? String(cells[idx]).trim() : "";
      });
      return fields;
    }
    if (Array.isArray(cells) && cells.length >= 23) {
      const fields = createEmptyFields();
      Object.entries(INPUT_TEMPLATE_23_COL_TO_FIELD).forEach(([idxText, colName]) => {
        const idx = Number(idxText);
        fields[colName] = cells[idx] !== undefined ? String(cells[idx]).trim() : "";
      });
      return fields;
    }
    return mapRowToFields(cells);
  }

  function isMeaninglessValue(value) {
    const cleaned = String(value ?? "").trim();
    return !cleaned || cleaned === "-" || cleaned === "N/A";
  }

  function createDefaultAttendeeGroups() {
    return [
      { team: "모듈생산팀", members: ["임현수"] },
      { team: "모듈품질팀", members: ["신동민"] },
      { team: "모듈소재개발팀", members: ["김아영", "이다령", "최수정", "전재숙"] },
      { team: "모듈공정팀", members: [] }
    ];
  }

  function normalizeAttendeeGroups(rawGroups) {
    if (!Array.isArray(rawGroups)) return createDefaultAttendeeGroups();
    const cleaned = rawGroups
      .map((group) => ({
        team: String((group && group.team) || "").trim(),
        members: Array.isArray(group && group.members)
          ? Array.from(new Set(group.members.map((m) => String(m || "").trim()).filter(Boolean)))
          : []
      }))
      .filter((group) => group.team);
    return cleaned.length ? cleaned : createDefaultAttendeeGroups();
  }

  const DEFAULT_MEETING_AUTHOR = "임현수 프로";
  const DEFAULT_MEETING_LOCATION = "진천 2동 2층 JC2212(소회의실)";
  const DEFAULT_MEETING_TIME = "15:00~16:00";
  const KOREAN_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

  function formatKoreanMeetingDate(dateObj, timeRange) {
    const dt = dateObj instanceof Date && !Number.isNaN(dateObj.getTime()) ? dateObj : new Date();
    const y = dt.getFullYear();
    const m = dt.getMonth() + 1;
    const d = dt.getDate();
    const w = KOREAN_WEEKDAYS[dt.getDay()];
    const range = String(timeRange || DEFAULT_MEETING_TIME).trim() || DEFAULT_MEETING_TIME;
    return `${y}년 ${m}월 ${d}일(${w}) ${range}`;
  }

  function isoToLocalDate(isoText) {
    const match = String(isoText || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  function extractIsoDateFromMeetingText(text) {
    const raw = String(text || "").trim();
    const kr = raw.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    if (kr) {
      return `${kr[1]}-${String(Number(kr[2])).padStart(2, "0")}-${String(Number(kr[3])).padStart(2, "0")}`;
    }
    const iso = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      return `${iso[1]}-${String(Number(iso[2])).padStart(2, "0")}-${String(Number(iso[3])).padStart(2, "0")}`;
    }
    return "";
  }

  function extractTimeRangeFromMeetingText(text) {
    const match = String(text || "").match(/(\d{1,2}:\d{2}\s*~\s*\d{1,2}:\d{2})/);
    return match ? match[1].replace(/\s+/g, "") : DEFAULT_MEETING_TIME;
  }

  function createDefaultMeetingMeta() {
    return {
      date: formatKoreanMeetingDate(new Date(), DEFAULT_MEETING_TIME),
      author: DEFAULT_MEETING_AUTHOR,
      location: DEFAULT_MEETING_LOCATION,
      attendeeGroups: createDefaultAttendeeGroups()
    };
  }

  function normalizeMeetingMeta(rawMeta) {
    const base = createDefaultMeetingMeta();
    if (!rawMeta || typeof rawMeta !== "object") return base;
    const date = typeof rawMeta.date === "string" && rawMeta.date.trim() ? rawMeta.date : base.date;
    const author = typeof rawMeta.author === "string" && rawMeta.author.trim() ? rawMeta.author : base.author;
    const location = typeof rawMeta.location === "string" && rawMeta.location.trim() ? rawMeta.location : base.location;
    return {
      date,
      author,
      location,
      attendeeGroups: normalizeAttendeeGroups(rawMeta.attendeeGroups)
    };
  }

  const state = {
    weekCode: "",
    maskEnabled: false,
    importCardCollapsed: false,
    includeTranscriptInSheets: false,
    items: [],
    selectedId: null,
    activeMinutesTab: "manual",
    lastContentTab: "manual",
    transcriptMinutes: "",
    transcriptMinutesRaw: "",
    mergedMinutes: "",
    followUp: "",
    manualFollowUp: "",
    meetingMeta: createDefaultMeetingMeta()
  };

  let loadedWorkbook = null;
  let draggingAgendaId = null;

  const el = {
    weekCodeInput: document.getElementById("weekCodeInput"),
    maskToggle: document.getElementById("maskToggle"),
    restoreBackupInput: document.getElementById("restoreBackupInput"),
    backupJsonBtn: document.getElementById("backupJsonBtn"),
    restoreJsonBtn: document.getElementById("restoreJsonBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    importCardHeader: document.getElementById("importCardHeader"),
    toggleImportCardBtn: document.getElementById("toggleImportCardBtn"),
    importCardBody: document.getElementById("importCardBody"),
    exportTemplateBtn: document.getElementById("exportTemplateBtn"),
    xlsxFileInput: document.getElementById("xlsxFileInput"),
    xlsxDropZone: document.getElementById("xlsxDropZone"),
    xlsxPasteInput: document.getElementById("xlsxPasteInput"),
    importPastedXlsxBtn: document.getElementById("importPastedXlsxBtn"),
    attachXlsxBtn: document.getElementById("attachXlsxBtn"),
    sheetSelectWrap: document.getElementById("sheetSelectWrap"),
    sheetSelect: document.getElementById("sheetSelect"),
    xlsxFileName: document.getElementById("xlsxFileName"),
    parseSummary: document.getElementById("parseSummary"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    agendaCount: document.getElementById("agendaCount"),
    addAgendaBtn: document.getElementById("addAgendaBtn"),
    deleteAgendaBtn: document.getElementById("deleteAgendaBtn"),
    agendaList: document.getElementById("agendaList"),
    editorTitle: document.getElementById("editorTitle"),
    reapplyAutoBtn: document.getElementById("reapplyAutoBtn"),
    lineRow1: document.getElementById("lineRow1"),
    lineRow2: document.getElementById("lineRow2"),
    lineRow3: document.getElementById("lineRow3"),
    lineRow4: document.getElementById("lineRow4"),
    lineRow5: document.getElementById("lineRow5"),
    skipLine1: document.getElementById("skipLine1"),
    skipLine2: document.getElementById("skipLine2"),
    skipLine3: document.getElementById("skipLine3"),
    skipLine4: document.getElementById("skipLine4"),
    skipLine5: document.getElementById("skipLine5"),
    applySkipAll1: document.getElementById("applySkipAll1"),
    applySkipAll2: document.getElementById("applySkipAll2"),
    applySkipAll3: document.getElementById("applySkipAll3"),
    applySkipAll4: document.getElementById("applySkipAll4"),
    applySkipAll5: document.getElementById("applySkipAll5"),
    autoLine1: document.getElementById("autoLine1"),
    autoLine2: document.getElementById("autoLine2"),
    autoLine3: document.getElementById("autoLine3"),
    autoLine4: document.getElementById("autoLine4"),
    autoLine5: document.getElementById("autoLine5"),
    manualNotes: document.getElementById("manualNotes"),
    copySelectedBtn: document.getElementById("copySelectedBtn"),
    copyAllBtn: document.getElementById("copyAllBtn"),
    selectedPreview: document.getElementById("selectedPreview"),
    rawFieldsGrid: document.getElementById("rawFieldsGrid"),
    refreshMinutesBtn: document.getElementById("refreshMinutesBtn"),
    tabManualBtn: document.getElementById("tabManualBtn"),
    tabMetaBtn: document.getElementById("tabMetaBtn"),
    tabSummaryBtn: document.getElementById("tabSummaryBtn"),
    tabPlanBtn: document.getElementById("tabPlanBtn"),
    meetingMetaPanel: document.getElementById("meetingMetaPanel"),
    minutesSheet: document.getElementById("minutesSheet"),
    sheetTablePanel: document.getElementById("sheetTablePanel"),
    includeTranscriptItemsChk: document.getElementById("includeTranscriptItemsChk"),
    exportSummaryXlsxBtn: document.getElementById("exportSummaryXlsxBtn"),
    exportPlanXlsxBtn: document.getElementById("exportPlanXlsxBtn"),
    sheetTableWrap: document.getElementById("sheetTableWrap"),
    copyFullMinutesBtn: document.getElementById("copyFullMinutesBtn"),
    exportMeetingMinutesXlsxBtn: document.getElementById("exportMeetingMinutesXlsxBtn"),
    meetingDatePicker: document.getElementById("meetingDatePicker"),
    meetingDateInput: document.getElementById("meetingDateInput"),
    meetingAuthorInput: document.getElementById("meetingAuthorInput"),
    meetingLocationInput: document.getElementById("meetingLocationInput"),
    meetingTitleDisplay: document.getElementById("meetingTitleDisplay"),
    syncAttendeesBtn: document.getElementById("syncAttendeesBtn"),
    newAttendeeTeamInput: document.getElementById("newAttendeeTeamInput"),
    addAttendeeTeamBtn: document.getElementById("addAttendeeTeamBtn"),
    attendeeGroups: document.getElementById("attendeeGroups"),
    previewMetaDate: document.getElementById("previewMetaDate"),
    previewMetaAuthor: document.getElementById("previewMetaAuthor"),
    previewMetaLocation: document.getElementById("previewMetaLocation"),
    previewMetaAttendees: document.getElementById("previewMetaAttendees"),
    previewMetaTitle: document.getElementById("previewMetaTitle"),
    fullMinutesPreview: document.getElementById("fullMinutesPreview"),
    followUpPreview: document.getElementById("followUpPreview"),
    noticeBar: document.getElementById("noticeBar")
  };

  let noticeTimer = null;
  function showNotice(message) {
    el.noticeBar.textContent = message;
    el.noticeBar.classList.add("show");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      el.noticeBar.classList.remove("show");
    }, 2200);
  }

  function applyTheme(theme, persist) {
    const isDark = theme !== "light";
    document.body.classList.toggle("dark-mode", isDark);
    el.themeToggleBtn.textContent = isDark ? "라이트 모드" : "다크 모드";
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
      } catch (err) {
        console.warn(err);
      }
    }
  }

  function initTheme() {
    let saved = "dark";
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw === "light" || raw === "dark") saved = raw;
    } catch (err) {
      console.warn(err);
    }
    applyTheme(saved, false);
  }

  function createEmptyFields() {
    const obj = {};
    LIST_COLUMNS.forEach((col) => {
      obj[col] = "";
    });
    return obj;
  }

  function mapRowToFields(cells) {
    const fields = createEmptyFields();
    if (!Array.isArray(cells)) return fields;
    if (cells.length >= 25) {
      SOURCE_25_PICK_INDEXES.forEach((srcIdx, listIdx) => {
        const col = LIST_COLUMNS[listIdx];
        fields[col] = cells[srcIdx] !== undefined ? String(cells[srcIdx]).trim() : "";
      });
      return fields;
    }
    if (cells.length >= 23) {
      SOURCE_23_PICK_INDEXES.forEach((srcIdx, listIdx) => {
        const col = LIST_COLUMNS[listIdx];
        fields[col] = cells[srcIdx] !== undefined ? String(cells[srcIdx]).trim() : "";
      });
      return fields;
    }
    LIST_COLUMNS.forEach((col, idx) => {
      fields[col] = cells[idx] !== undefined ? String(cells[idx]).trim() : "";
    });
    return fields;
  }

  function normalizeSkippedAutoLines(arr) {
    const out = [false, false, false, false, false];
    if (!Array.isArray(arr)) return out;
    for (let i = 0; i < 5; i += 1) {
      out[i] = Boolean(arr[i]);
    }
    return out;
  }

  function formatShortDate(raw) {
    const text = String(raw ?? "").trim();
    if (!text || text === "-") return "";
    const slash = text.match(/^(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?$/);
    if (slash) return `${Number(slash[1])}/${Number(slash[2])}`;
    const ymd = text.match(/^\d{4}[-/](\d{1,2})[-/](\d{1,2})$/);
    if (ymd) return `${Number(ymd[1])}/${Number(ymd[2])}`;
    return text;
  }

  function formatSlashYmdDate(raw, padMonthAndDay = true) {
    const text = String(raw ?? "").trim();
    if (!text || text === "-") return text;
    const formatPart = (part) => String(Number(part)).padStart(padMonthAndDay ? 2 : 1, "0");
    const mdy = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mdy) {
      return `${mdy[3]}/${formatPart(mdy[1])}/${formatPart(mdy[2])}`;
    }
    const ymd = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (ymd) {
      return `${ymd[1]}/${formatPart(ymd[2])}/${formatPart(ymd[3])}`;
    }
    return text;
  }

  function maskValue(col, val) {
    const text = String(val ?? "").trim();
    if (!state.maskEnabled || isMeaninglessValue(text)) return text;
    const map = {
      "담당자": "[담당자]",
      "Material code": "[자재번호]",
      "수량": "[수량]",
      "계획일시": "[계획일시]",
      "실행일시": "[실행일시]",
      "출하일": "[출하일]"
    };
    return map[col] || text;
  }

  function getExportFields(fields) {
    const out = createEmptyFields();
    LIST_COLUMNS.forEach((col) => {
      out[col] = maskValue(col, fields[col]);
    });
    return out;
  }

  function buildAutoLines(fields, index) {
    const no = !isMeaninglessValue(fields["No"]) ? String(fields["No"]).trim() : String(index + 1);
    const dateText = state.maskEnabled
      ? (isMeaninglessValue(fields["실행일시"]) ? "" : "[실행일시]")
      : formatShortDate(fields["실행일시"]);
    const owner = maskValue("담당자", fields["담당자"]);
    const line = String(fields["라인"] ?? "").trim();
    const name = String(fields["테스트명"] ?? "").trim();
    const qtyRaw = String(fields["수량"] ?? "").trim();
    const qtyPart = isMeaninglessValue(qtyRaw)
      ? ""
      : (state.maskEnabled ? "[수량]" : `${qtyRaw}매`);

    const firstLine = ` ${no}. ${[dateText, owner, line, name, qtyPart].filter(Boolean).join(" ")}`.trimEnd();
    const purpose = isMeaninglessValue(fields["Test 목적"]) ? "" : ` - ${String(fields["Test 목적"]).trim()}`;
    const bodyOneLine = String(fields["내용"] ?? "").replace(/\r?\n+/g, " ").replace(/\s{2,}/g, " ").trim();
    const content = isMeaninglessValue(bodyOneLine) ? "" : ` - ${bodyOneLine}`;
    const change = isMeaninglessValue(fields["변경점"]) ? "" : ` - ${String(fields["변경점"]).trim()}`;
    const matReady = isMeaninglessValue(fields["자재 준비 여부"]) ? "" : ` - ${String(fields["자재 준비 여부"]).trim()}`;
    return [firstLine, purpose, content, change, matReady];
  }

  function createAgendaItem(fields, index, isCustom, fromTranscript, extraTemplateCols) {
    const cleanFields = createEmptyFields();
    LIST_COLUMNS.forEach((col) => {
      cleanFields[col] = fields && fields[col] !== undefined ? String(fields[col]).trim() : "";
    });
    return {
      id: `ag_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      isCustom: Boolean(isCustom),
      fromTranscript: Boolean(fromTranscript),
      department: "",
      extraTemplateCols: normalizeExtraTemplateCols(extraTemplateCols),
      fields: cleanFields,
      autoLines: buildAutoLines(cleanFields, index),
      skippedAutoLines: [false, false, false, false, false],
      manualNotes: "",
      transcriptNotes: ""
    };
  }

  // 순서 변경·추가·삭제 후 #1, #2, #3... 번호와 1째 줄 앞 번호를 동기화
  function reindexAgendaItems() {
    state.items.forEach((item, idx) => {
      const nextNo = String(idx + 1);
      item.fields["No"] = nextNo;
      const currentFirst = String((item.autoLines && item.autoLines[0]) || "");
      if (/^\s*\d+\./.test(currentFirst)) {
        item.autoLines[0] = currentFirst.replace(/^\s*\d+\./, ` ${nextNo}.`);
      } else {
        item.autoLines[0] = buildAutoLines(item.fields, idx)[0];
      }
    });
  }

  function formatManualLines(text) {
    return String(text ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => (line.startsWith("-") ? ` ${line}` : ` - ${line}`));
  }

  function ensureAgendaLeadingSpace(line) {
    const clean = String(line ?? "").trimEnd();
    if (!clean.trim()) return "";
    if (/^\d+\.\s/.test(clean)) return ` ${clean}`;
    return clean;
  }

  function buildSummaryParagraph(item, options) {
    if (!item) return "";
    const includeTranscriptNotes = Boolean(options && options.includeTranscriptNotes);
    const skipped = normalizeSkippedAutoLines(item.skippedAutoLines);
    const lines = [];
    for (let i = 0; i < 5; i += 1) {
      if (skipped[i]) continue;
      const raw = String((item.autoLines && item.autoLines[i]) || "");
      const val = i === 0 ? ensureAgendaLeadingSpace(raw) : raw.trimEnd();
      if (val.trim()) lines.push(val);
    }
    formatManualLines(item.manualNotes).forEach((line) => lines.push(line));
    if (includeTranscriptNotes) {
      formatManualLines(item.transcriptNotes).forEach((line) => lines.push(line));
    }
    return lines.join("\n");
  }

  function getSelectedItem() {
    return state.items.find((item) => item.id === state.selectedId) || null;
  }

  function saveState() {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn(err);
    }
  }

  function normalizeActiveMinutesTab(tab) {
    return ["manual", "meta", "summary", "plan"].includes(tab) ? tab : "manual";
  }

  function hydrateItems(rawItems) {
    if (!Array.isArray(rawItems)) return [];
    return rawItems.map((item, idx) => ({
      id: item.id || `ag_${Date.now()}_${idx}`,
      isCustom: Boolean(item.isCustom),
      fromTranscript: Boolean(item.fromTranscript),
      department: typeof item.department === "string" ? item.department : "",
      extraTemplateCols: normalizeExtraTemplateCols(item.extraTemplateCols),
      fields: Object.assign(createEmptyFields(), item.fields || {}),
      autoLines: Array.isArray(item.autoLines) && item.autoLines.length === 5
        ? item.autoLines.map((v) => String(v ?? ""))
        : buildAutoLines(item.fields || {}, idx),
      skippedAutoLines: normalizeSkippedAutoLines(item.skippedAutoLines),
      manualNotes: typeof item.manualNotes === "string" ? item.manualNotes : "",
      transcriptNotes: typeof item.transcriptNotes === "string" ? item.transcriptNotes : ""
    }));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      state.weekCode = typeof parsed.weekCode === "string" ? parsed.weekCode : "";
      state.maskEnabled = Boolean(parsed.maskEnabled);
      state.importCardCollapsed = Boolean(parsed.importCardCollapsed);
      state.includeTranscriptInSheets = Boolean(parsed.includeTranscriptInSheets);
      state.activeMinutesTab = normalizeActiveMinutesTab(parsed.activeMinutesTab);
      state.transcriptMinutes = typeof parsed.transcriptMinutes === "string" ? parsed.transcriptMinutes : "";
      state.transcriptMinutesRaw = typeof parsed.transcriptMinutesRaw === "string"
        ? parsed.transcriptMinutesRaw
        : state.transcriptMinutes;
      state.mergedMinutes = typeof parsed.mergedMinutes === "string" ? parsed.mergedMinutes : "";
      state.followUp = typeof parsed.followUp === "string" ? parsed.followUp : "";
      state.manualFollowUp = typeof parsed.manualFollowUp === "string" ? parsed.manualFollowUp : "";
      state.meetingMeta = normalizeMeetingMeta(parsed.meetingMeta);
      state.items = hydrateItems(parsed.items);
      state.selectedId = parsed.selectedId || (state.items[0] ? state.items[0].id : null);
    } catch (err) {
      console.warn(err);
    }
  }

  function applyImportCardCollapsed(collapsed) {
    const isCollapsed = Boolean(collapsed);
    el.importCardBody.hidden = isCollapsed;
    el.importCardHeader.classList.toggle("is-collapsed", isCollapsed);
    el.toggleImportCardBtn.textContent = isCollapsed ? "펼치기" : "접기";
    el.toggleImportCardBtn.setAttribute("aria-expanded", String(!isCollapsed));
  }

  function resolveMeetingTitle() {
    return `${resolveWeekLabel()} 테스트 플랜 회의`;
  }

  function mapTeamToDepartment(teamName) {
    const clean = String(teamName || "").trim();
    return TEAM_TO_DEPARTMENT_MAP[clean] || clean;
  }

  function normalizeAttendeeName(name) {
    return String(name || "").replace(/\s*(프로|책임|선임|수석|팀장)\s*$/, "").trim();
  }

  function findAttendeeTeam(name, groups) {
    const matches = (group) => group.team !== "미분류" &&
      group.members.some((member) => normalizeAttendeeName(member) === name);
    return groups.find(matches)?.team || createDefaultAttendeeGroups().find(matches)?.team || "";
  }

  function resolveDepartmentForItem(item) {
    if (!item) return "개발팀";
    const custom = String(item.department || "").trim();
    if (custom) return custom;

    const rawOwner = String((item.fields && item.fields["담당자"]) || "").trim();
    if (!isMeaninglessValue(rawOwner) && rawOwner !== "[담당자]") {
      const owners = rawOwner.split(/[,/·]+/).map(normalizeAttendeeName).filter(Boolean);
      const groups = (state.meetingMeta && state.meetingMeta.attendeeGroups) || [];
      for (const owner of owners) {
        const team = findAttendeeTeam(owner, groups);
        if (team) return mapTeamToDepartment(team);
      }
    }
    return "개발팀";
  }

  function getSheetTargetItems() {
    return state.includeTranscriptInSheets
      ? state.items
      : state.items.filter((item) => !item.fromTranscript);
  }

  function buildSummaryItemCellText(exp) {
    return `1. 테스트명: ${exp["테스트명"] || ""}\n2. 목적 : ${exp["Test 목적"] || ""}`;
  }

  function buildSummarySheetRow(item) {
    const exp = getExportFields(item.fields);
    return [
      formatSlashYmdDate(exp["계획일시"], false),
      formatSlashYmdDate(exp["실행일시"], false),
      resolveDepartmentForItem(item),
      exp["담당자"],
      exp["라인"],
      exp["수량"],
      buildSummaryItemCellText(exp)
    ];
  }

  function buildPlanSheetRow(item) {
    const exp = getExportFields(item.fields);
    const execDate = state.maskEnabled ? exp["실행일시"] : formatSlashYmdDate(exp["실행일시"]);
    const lossVal = isMeaninglessValue(exp["유실시간"]) ? "" : exp["유실시간"];
    return [
      execDate,
      resolveDepartmentForItem(item),
      exp["담당자"],
      exp["라인"],
      exp["수량"],
      lossVal,
      exp["테스트명"],
      exp["Test 목적"]
    ];
  }

  function parseSummaryItemCell(text, item) {
    const lines = String(text ?? "").split(/\r?\n/);
    const first = (lines[0] || "").replace(/^\s*1\.\s*테스트명\s*:\s*/i, "").trim();
    const second = lines.slice(1).join(" ").replace(/^\s*2\.\s*목적\s*:\s*/i, "").trim();
    item.fields["테스트명"] = first;
    item.fields["Test 목적"] = second;
  }

  function autoFitTextareaHeight(ta) {
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.max(46, ta.scrollHeight)}px`;
  }

  function syncItemAfterSheetEdit(item) {
    const idx = state.items.findIndex((entry) => entry.id === item.id);
    if (idx !== -1) {
      item.autoLines = buildAutoLines(item.fields, idx);
    }
    saveState();
    renderAgendaList();
    const selected = getSelectedItem();
    if (selected && selected.id === item.id) {
      const inputs = [el.autoLine1, el.autoLine2, el.autoLine3, el.autoLine4, el.autoLine5];
      inputs.forEach((inp, i) => {
        inp.value = item.autoLines[i] || "";
      });
      el.selectedPreview.textContent = buildSummaryParagraph(item) || "표시할 내용이 없습니다.";
      renderRawFields(item);
    }
  }

  function renderSheetTablePanel() {
    if (!el.sheetTablePanel || !el.sheetTableWrap) return;
    const mode = state.activeMinutesTab;
    if (mode !== "summary" && mode !== "plan") return;

    if (el.includeTranscriptItemsChk) {
      el.includeTranscriptItemsChk.checked = Boolean(state.includeTranscriptInSheets);
    }
    if (el.exportSummaryXlsxBtn) {
      el.exportSummaryXlsxBtn.classList.toggle("btn-primary", mode === "summary");
    }
    if (el.exportPlanXlsxBtn) {
      el.exportPlanXlsxBtn.classList.toggle("btn-primary", mode === "plan");
    }

    const items = getSheetTargetItems();
    el.sheetTableWrap.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "sheet-table-empty";
      empty.textContent = "표시할 안건이 없습니다. 엑셀을 첨부하거나 안건을 추가하세요.";
      el.sheetTableWrap.appendChild(empty);
      return;
    }

    const headers = mode === "summary" ? SUMMARY_TABLE_HEADERS : PLAN_TABLE_HEADERS;
    const colPcts = mode === "summary" ? SUMMARY_TABLE_COL_PCTS : PLAN_TABLE_COL_PCTS;
    const table = document.createElement("table");
    table.className = "sheet-table";

    const colgroup = document.createElement("colgroup");
    colPcts.forEach((pct) => {
      const col = document.createElement("col");
      col.style.width = pct;
      colgroup.appendChild(col);
    });
    table.appendChild(colgroup);

    const thead = document.createElement("thead");
    const headTr = document.createElement("tr");
    headers.forEach((label) => {
      const th = document.createElement("th");
      th.textContent = label;
      headTr.appendChild(th);
    });
    thead.appendChild(headTr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    const autoFitTargets = [];
    items.forEach((item) => {
      const tr = document.createElement("tr");
      const rowValues = mode === "summary" ? buildSummarySheetRow(item) : buildPlanSheetRow(item);

      rowValues.forEach((cellVal, colIdx) => {
        const td = document.createElement("td");
        const isSummaryItemCol = mode === "summary" && colIdx === 6;
        const control = document.createElement(isSummaryItemCol ? "textarea" : "input");
        if (isSummaryItemCol) {
          control.rows = 2;
          autoFitTargets.push(control);
        } else {
          control.type = "text";
        }
        control.value = cellVal;
        if (mode === "summary" && colIdx < 2) {
          control.addEventListener("blur", () => {
            control.value = formatSlashYmdDate(control.value, false);
          });
        }

        control.addEventListener("input", () => {
          const v = control.value;
          if (mode === "summary") {
            if (colIdx === 0) item.fields["계획일시"] = v;
            else if (colIdx === 1) item.fields["실행일시"] = v;
            else if (colIdx === 2) item.department = v.trim();
            else if (colIdx === 3) item.fields["담당자"] = v;
            else if (colIdx === 4) item.fields["라인"] = v;
            else if (colIdx === 5) item.fields["수량"] = v;
            else if (colIdx === 6) {
              parseSummaryItemCell(v, item);
              autoFitTextareaHeight(control);
            }
          } else {
            if (colIdx === 0) item.fields["실행일시"] = v;
            else if (colIdx === 1) item.department = v.trim();
            else if (colIdx === 2) item.fields["담당자"] = v;
            else if (colIdx === 3) item.fields["라인"] = v;
            else if (colIdx === 4) item.fields["수량"] = v;
            else if (colIdx === 5) item.fields["유실시간"] = v;
            else if (colIdx === 6) item.fields["테스트명"] = v;
            else if (colIdx === 7) item.fields["Test 목적"] = v;
          }
          syncItemAfterSheetEdit(item);
        });

        td.appendChild(control);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    el.sheetTableWrap.appendChild(table);
    autoFitTargets.forEach(autoFitTextareaHeight);
  }

  function syncAttendeesFromManualItems() {
    if (!state.meetingMeta) state.meetingMeta = createDefaultMeetingMeta();
    const groups = state.meetingMeta.attendeeGroups;
    const unassigned = groups.find((group) => group.team === "미분류");

    let added = 0;
    state.items
      .filter((item) => !item.fromTranscript)
      .forEach((item) => {
        const rawOwner = String((item.fields && item.fields["담당자"]) || "").trim();
        if (isMeaninglessValue(rawOwner) || rawOwner === "[담당자]") return;
        rawOwner
          .split(/[,/·]+/)
          .map(normalizeAttendeeName)
          .filter((name) => !isMeaninglessValue(name) && name !== "[담당자]")
          .forEach((name) => {
            const team = findAttendeeTeam(name, groups) || "미분류";
            let group = groups.find((entry) => entry.team === team);
            if (!group) {
              group = { team, members: [] };
              groups.push(group);
            }
            if (unassigned && team !== "미분류") {
              unassigned.members = unassigned.members.filter((member) => normalizeAttendeeName(member) !== name);
            }
            if (group.members.some((member) => normalizeAttendeeName(member) === name)) return;
            group.members.push(name);
            added += 1;
          });
      });
    return added;
  }

  function formatAttendeesText() {
    const groups = (state.meetingMeta && state.meetingMeta.attendeeGroups) || [];
    return groups
      .map((group) => {
        const team = String(group.team || "").trim();
        if (!team || team === "미분류") return "";
        const members = (group.members || []).map((m) => String(m || "").trim()).filter(Boolean);
        return members.length ? `- ${team} : ${members.join(", ")}` : "";
      })
      .filter(Boolean)
      .join("\n");
  }

  function renderMeetingMetaPanel() {
    if (!state.meetingMeta) state.meetingMeta = createDefaultMeetingMeta();
    if (el.meetingDateInput && el.meetingDateInput.value !== state.meetingMeta.date) {
      el.meetingDateInput.value = state.meetingMeta.date;
    }
    if (el.meetingDatePicker) {
      const isoDate = extractIsoDateFromMeetingText(state.meetingMeta.date);
      if (el.meetingDatePicker.value !== isoDate) {
        el.meetingDatePicker.value = isoDate;
      }
    }
    if (el.meetingAuthorInput && el.meetingAuthorInput.value !== state.meetingMeta.author) {
      el.meetingAuthorInput.value = state.meetingMeta.author;
    }
    if (el.meetingLocationInput && el.meetingLocationInput.value !== state.meetingMeta.location) {
      el.meetingLocationInput.value = state.meetingMeta.location;
    }
    if (el.meetingTitleDisplay) {
      el.meetingTitleDisplay.textContent = resolveMeetingTitle();
    }
    if (!el.attendeeGroups) return;

    el.attendeeGroups.innerHTML = "";
    state.meetingMeta.attendeeGroups.forEach((group, groupIdx) => {
      const box = document.createElement("div");
      box.className = "attendee-group";

      const head = document.createElement("div");
      head.className = "attendee-group-head";

      const teamTitle = document.createElement("span");
      teamTitle.className = "attendee-team-name";
      teamTitle.textContent = group.team;

      const removeTeamBtn = document.createElement("button");
      removeTeamBtn.type = "button";
      removeTeamBtn.className = "btn btn-sm btn-danger";
      removeTeamBtn.textContent = "팀 삭제";
      removeTeamBtn.addEventListener("click", () => {
        state.meetingMeta.attendeeGroups.splice(groupIdx, 1);
        saveState();
        renderMeetingMetaPanel();
      });

      head.appendChild(teamTitle);
      head.appendChild(removeTeamBtn);
      box.appendChild(head);

      if (group.members.length) {
        const chips = document.createElement("div");
        chips.className = "attendee-chips";
        group.members.forEach((memberName, memberIdx) => {
          const chip = document.createElement("span");
          chip.className = "attendee-chip";
          const nameSpan = document.createElement("span");
          nameSpan.textContent = `${group.team} ${memberName}`;
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.textContent = "×";
          delBtn.setAttribute("aria-label", `${memberName} 삭제`);
          delBtn.addEventListener("click", () => {
            group.members.splice(memberIdx, 1);
            saveState();
            renderMeetingMetaPanel();
          });
          chip.appendChild(nameSpan);
          chip.appendChild(delBtn);
          chips.appendChild(chip);
        });
        box.appendChild(chips);
      }

      const addRow = document.createElement("div");
      addRow.className = "attendee-inline-add";
      const memberInput = document.createElement("input");
      memberInput.type = "text";
      memberInput.placeholder = `${group.team} 이름 추가`;
      const addMemberBtn = document.createElement("button");
      addMemberBtn.type = "button";
      addMemberBtn.className = "btn btn-sm";
      addMemberBtn.textContent = "이름 추가";

      const commitMember = () => {
        const name = memberInput.value.trim();
        if (!name) return;
        if (!group.members.includes(name)) {
          group.members.push(name);
        }
        memberInput.value = "";
        saveState();
        renderMeetingMetaPanel();
      };
      addMemberBtn.addEventListener("click", commitMember);
      memberInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commitMember();
        }
      });

      addRow.appendChild(memberInput);
      addRow.appendChild(addMemberBtn);
      box.appendChild(addRow);
      el.attendeeGroups.appendChild(box);
    });
  }

  function resolveWeekLabel() {
    const manual = String(state.weekCode || "").trim();
    if (manual) return manual;
    const firstWeek = state.items
      .map((item) => String((item.fields && item.fields["주차"]) || "").trim())
      .find((v) => !isMeaninglessValue(v));
    if (!firstWeek) return "CW00";
    return /^cw/i.test(firstWeek) ? firstWeek.toUpperCase() : `CW${firstWeek}`;
  }

  function buildFullMinutesText() {
    const header = `■ 회의 안건 : ${resolveWeekLabel()} 테스트 플랜`;
    const blocks = state.items
      .filter((item) => !item.fromTranscript)
      .map((item) => buildSummaryParagraph(item).replace(/^[ \t]*-(?=[ \t])/gm, "  -"))
      .filter(Boolean);
    const separator = "\n\n";
    return blocks.length ? `${header}\n${blocks.join(separator)}` : header;
  }

  function renderFullMinutesPreview() {
    renderMeetingMetaPanel();

    const meta = state.meetingMeta || createDefaultMeetingMeta();
    if (el.previewMetaDate) el.previewMetaDate.textContent = meta.date || "";
    if (el.previewMetaAuthor) el.previewMetaAuthor.textContent = meta.author || "";
    if (el.previewMetaLocation) el.previewMetaLocation.textContent = meta.location || "";
    if (el.previewMetaAttendees) el.previewMetaAttendees.textContent = formatAttendeesText();
    if (el.previewMetaTitle) el.previewMetaTitle.textContent = resolveMeetingTitle();

    const tabs = [
      [el.tabManualBtn, "manual"],
      [el.tabMetaBtn, "meta"],
      [el.tabSummaryBtn, "summary"],
      [el.tabPlanBtn, "plan"]
    ];
    tabs.forEach(([btn, key]) => {
      if (!btn) return;
      const active = state.activeMinutesTab === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const isMetaTab = state.activeMinutesTab === "meta";
    const isSheetTab = state.activeMinutesTab === "summary" || state.activeMinutesTab === "plan";
    if (el.meetingMetaPanel) el.meetingMetaPanel.hidden = !isMetaTab;
    if (el.sheetTablePanel) el.sheetTablePanel.hidden = !isSheetTab;
    if (el.minutesSheet) el.minutesSheet.hidden = isMetaTab || isSheetTab;
    if (isSheetTab) {
      renderSheetTablePanel();
    }

    const visibleFollowUp = state.manualFollowUp || "";
    if (el.followUpPreview && el.followUpPreview.innerText !== visibleFollowUp) {
      el.followUpPreview.textContent = visibleFollowUp;
    }

    el.fullMinutesPreview.textContent = buildFullMinutesText();
  }

  function buildFullMinutesCopyText() {
    const mainText = String(el.fullMinutesPreview.innerText || "").trim();
    const followUpText = String(state.manualFollowUp || "").trim();
    if (!followUpText) return mainText;
    if (!mainText) return `향후 일정 / Follow-up\n${followUpText}`;
    return `${mainText}\n\n향후 일정 / Follow-up\n${followUpText}`;
  }

  function renderAgendaList() {
    el.agendaCount.textContent = String(state.items.length);
    el.agendaList.innerHTML = "";
    const clearDropHints = () => {
      el.agendaList.querySelectorAll(".agenda-item").forEach((node) => {
        node.classList.remove("drag-over-top", "drag-over-bottom");
      });
    };

    state.items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.draggable = true;
      btn.className = `agenda-item${item.id === state.selectedId ? " active" : ""}`;
      const hasMemo = formatManualLines(item.manualNotes).length > 0;
      const no = !isMeaninglessValue(item.fields["No"]) ? item.fields["No"] : String(idx + 1);
      const line = String(item.fields["라인"] || "").trim();
      const dateText = formatShortDate(item.fields["실행일시"]);
      const name = String(item.fields["테스트명"] || "").trim() || "(테스트명 없음)";

      const top = document.createElement("div");
      top.className = "agenda-top";
      const meta = document.createElement("div");
      meta.className = "agenda-meta";
      const noSpan = document.createElement("span");
      noSpan.textContent = `#${no}`;
      meta.appendChild(noSpan);
      if (line) {
        const lineBadge = document.createElement("span");
        lineBadge.className = "badge badge-line";
        lineBadge.textContent = line;
        meta.appendChild(lineBadge);
      }
      if (dateText) {
        const dateSpan = document.createElement("span");
        dateSpan.textContent = dateText;
        meta.appendChild(dateSpan);
      }
      const status = document.createElement("span");
      status.className = `badge ${hasMemo ? "badge-ok" : "badge-warn"}`;
      status.textContent = hasMemo ? "작성됨" : "대기";
      top.appendChild(meta);
      top.appendChild(status);

      const title = document.createElement("div");
      title.className = "agenda-name";
      title.textContent = name;

      btn.appendChild(top);
      btn.appendChild(title);
      btn.addEventListener("click", () => {
        state.selectedId = item.id;
        saveState();
        renderAll();
      });

      btn.addEventListener("dragstart", (event) => {
        draggingAgendaId = item.id;
        btn.classList.add("is-dragging");
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", item.id);
        }
      });

      btn.addEventListener("dragover", (event) => {
        if (!draggingAgendaId || draggingAgendaId === item.id) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        clearDropHints();
        const rect = btn.getBoundingClientRect();
        const insertAfter = event.clientY > rect.top + rect.height / 2;
        btn.classList.add(insertAfter ? "drag-over-bottom" : "drag-over-top");
      });

      btn.addEventListener("dragleave", () => {
        btn.classList.remove("drag-over-top", "drag-over-bottom");
      });

      btn.addEventListener("drop", (event) => {
        event.preventDefault();
        const sourceId = draggingAgendaId || (event.dataTransfer && event.dataTransfer.getData("text/plain"));
        clearDropHints();
        if (!sourceId || sourceId === item.id) return;
        const fromIdx = state.items.findIndex((entry) => entry.id === sourceId);
        const targetIdx = state.items.findIndex((entry) => entry.id === item.id);
        if (fromIdx === -1 || targetIdx === -1) return;

        const rect = btn.getBoundingClientRect();
        const insertAfter = event.clientY > rect.top + rect.height / 2;
        const [moved] = state.items.splice(fromIdx, 1);
        let toIdx = targetIdx + (insertAfter ? 1 : 0);
        if (fromIdx < toIdx) toIdx -= 1;
        state.items.splice(toIdx, 0, moved);

        reindexAgendaItems();
        saveState();
        renderAll();
        showNotice("안건 순서와 번호를 변경했습니다.");
      });

      btn.addEventListener("dragend", () => {
        draggingAgendaId = null;
        clearDropHints();
        btn.classList.remove("is-dragging");
      });

      el.agendaList.appendChild(btn);
    });
  }

  function renderRawFields(item) {
    el.rawFieldsGrid.innerHTML = "";
    if (!item) return;
    RAW_FIELD_ORDER.forEach((col) => {
      const wrap = document.createElement("div");
      wrap.className = `raw-field${WIDE_COLUMNS.has(col) ? " wide" : ""}`;
      const label = document.createElement("label");
      label.textContent = col;
      const input = document.createElement("input");
      input.type = "text";
      input.value = item.fields[col] || "";
      if (col === "실행일시") {
        input.value = formatSlashYmdDate(input.value, false);
        input.addEventListener("blur", () => {
          input.value = formatSlashYmdDate(input.value, false);
        });
      }
      input.addEventListener("input", () => {
        item.fields[col] = input.value;
        saveState();
        renderAgendaList();
        renderFullMinutesPreview();
      });
      wrap.appendChild(label);
      wrap.appendChild(input);
      el.rawFieldsGrid.appendChild(wrap);
    });
  }

  function renderAll() {
    el.weekCodeInput.value = state.weekCode;
    el.maskToggle.checked = state.maskEnabled;
    applyImportCardCollapsed(state.importCardCollapsed);
    if (!getSelectedItem() && state.items.length > 0) {
      state.selectedId = state.items[0].id;
    }
    renderAgendaList();

    const item = getSelectedItem();
    const inputs = [el.autoLine1, el.autoLine2, el.autoLine3, el.autoLine4, el.autoLine5];
    const skips = [el.skipLine1, el.skipLine2, el.skipLine3, el.skipLine4, el.skipLine5];
    const applyAllBtns = [
      el.applySkipAll1,
      el.applySkipAll2,
      el.applySkipAll3,
      el.applySkipAll4,
      el.applySkipAll5
    ];
    const rows = [el.lineRow1, el.lineRow2, el.lineRow3, el.lineRow4, el.lineRow5];

    if (!item) {
      el.editorTitle.textContent = "안건 내용 작성";
      inputs.forEach((inp) => { inp.value = ""; inp.disabled = true; });
      skips.forEach((chk, i) => { chk.checked = false; chk.disabled = true; rows[i].classList.remove("is-skipped"); });
      applyAllBtns.forEach((btn) => { btn.disabled = true; });
      el.manualNotes.value = "";
      el.manualNotes.disabled = true;
      el.selectedPreview.textContent = "선택된 안건이 없습니다.";
      renderRawFields(null);
      renderFullMinutesPreview();
      return;
    }

    const idx = state.items.findIndex((entry) => entry.id === item.id);
    const no = !isMeaninglessValue(item.fields["No"]) ? item.fields["No"] : String(idx + 1);
    el.editorTitle.textContent = `안건 #${no} 내용 작성`;
    const skipped = normalizeSkippedAutoLines(item.skippedAutoLines);
    inputs.forEach((inp, i) => {
      inp.disabled = false;
      inp.value = item.autoLines[i] || "";
      skips[i].disabled = false;
      skips[i].checked = skipped[i];
      applyAllBtns[i].disabled = false;
      rows[i].classList.toggle("is-skipped", skipped[i]);
    });
    el.manualNotes.disabled = false;
    el.manualNotes.value = item.manualNotes || "";
    el.selectedPreview.textContent = buildSummaryParagraph(item) || "표시할 내용이 없습니다.";
    renderRawFields(item);
    renderFullMinutesPreview();
  }

  function copyTextSafely(text) {
    const value = String(text ?? "").trim();
    if (!value) {
      showNotice("복사할 내용이 없습니다.");
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      const ok = document.execCommand("copy");
      showNotice(ok ? "클립보드에 복사했습니다." : "복사에 실패했습니다.");
    } catch (err) {
      console.error(err);
      showNotice("복사에 실패했습니다.");
    } finally {
      document.body.removeChild(ta);
    }
  }

  function colLettersToIndex(letters) {
    let num = 0;
    for (let i = 0; i < letters.length; i += 1) {
      num = num * 26 + (letters.charCodeAt(i) - 64);
    }
    return num - 1;
  }

  function colIndexToLetters(index) {
    let n = index + 1;
    let out = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function escapeXmlText(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function excelSerialToMDY(serial) {
    const num = Number(serial);
    if (!Number.isFinite(num) || num < 20000 || num > 90000) return String(serial);
    const utcMs = Date.UTC(1899, 11, 30) + Math.round(num) * 86400000;
    const dt = new Date(utcMs);
    return `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}/${dt.getUTCFullYear()}`;
  }

  let crcTableCache = null;
  function crc32Bytes(bytes) {
    if (!crcTableCache) {
      crcTableCache = new Uint32Array(256);
      for (let i = 0; i < 256; i += 1) {
        let c = i;
        for (let k = 0; k < 8; k += 1) {
          c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        crcTableCache[i] = c >>> 0;
      }
    }
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = crcTableCache[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  async function unzipXlsxEntries(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd === -1) throw new Error("ZIP 끝 레코드를 찾지 못했습니다.");
    const cdOffset = view.getUint32(eocd + 16, true);
    const cdCount = view.getUint16(eocd + 10, true);
    const decoder = new TextDecoder("utf-8");
    const entries = new Map();
    let ptr = cdOffset;

    for (let i = 0; i < cdCount; i += 1) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localOffset = view.getUint32(ptr + 42, true);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const comp = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        entries.set(name, comp.slice());
      } else if (method === 8) {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(comp);
        writer.close();
        const outBuf = await new Response(ds.readable).arrayBuffer();
        entries.set(name, new Uint8Array(outBuf));
      }
    }
    return entries;
  }

  function parseSharedStrings(entries) {
    const raw = entries.get("xl/sharedStrings.xml");
    if (!raw) return [];
    const doc = new DOMParser().parseFromString(new TextDecoder("utf-8").decode(raw), "application/xml");
    return Array.from(doc.getElementsByTagName("si")).map((si) =>
      Array.from(si.getElementsByTagName("t")).map((t) => t.textContent || "").join("")
    );
  }

  function parseWorkbookSheets(entries) {
    const wbRaw = entries.get("xl/workbook.xml");
    const relsRaw = entries.get("xl/_rels/workbook.xml.rels");
    if (!wbRaw) return [];
    const decoder = new TextDecoder("utf-8");
    const wbDoc = new DOMParser().parseFromString(decoder.decode(wbRaw), "application/xml");
    const relMap = new Map();
    if (relsRaw) {
      const relDoc = new DOMParser().parseFromString(decoder.decode(relsRaw), "application/xml");
      Array.from(relDoc.getElementsByTagName("Relationship")).forEach((rel) => {
        relMap.set(rel.getAttribute("Id"), rel.getAttribute("Target"));
      });
    }
    return Array.from(wbDoc.getElementsByTagName("sheet")).map((sheet, idx) => {
      const rId = sheet.getAttribute("r:id");
      let target = relMap.get(rId) || `worksheets/sheet${idx + 1}.xml`;
      target = target.replace(/^\/+/, "");
      if (!target.startsWith("xl/")) target = `xl/${target}`;
      return { name: sheet.getAttribute("name") || `Sheet${idx + 1}`, path: target };
    });
  }

  function readCellDisplayValue(cell, sharedStrings) {
    const type = cell.getAttribute("t") || "";
    if (type === "inlineStr") {
      return Array.from(cell.getElementsByTagName("t")).map((t) => t.textContent || "").join("");
    }
    const vNode = cell.getElementsByTagName("v")[0];
    if (!vNode) return "";
    const raw = vNode.textContent || "";
    if (type === "s") return sharedStrings[Number(raw)] ?? "";
    if (type === "b") return raw === "1" ? "TRUE" : "FALSE";
    return raw;
  }

  function detectHeaderColumnMap(rowMaps) {
    const map = new Map();
    const usedCols = new Set();
    const matchers = [
      ["No", (t) => /^no$/i.test(t)],
      ["주차", (t) => t.includes("주차")],
      ["담당자", (t, rel) => t === "정" || (t.includes("담당자") && rel <= 3)],
      ["계획일시", (t) => t.includes("유실계획") || t.includes("계획일시")],
      ["실행일시", (t) => t.includes("요청일시") || t.includes("실행일시")],
      ["테스트명", (t) => t.includes("프로젝트") || t.includes("테스트명")],
      ["라인", (t) => /^line$/i.test(t) || t.includes("라인")],
      ["수량", (t) => t.includes("제작 모듈 수량") || t === "수량"],
      ["유실시간", (t) => t.includes("시간(") || t.includes("유실시간")],
      ["내용", (t) => t === "내용"],
      ["BOM 여부", (t) => /bom/i.test(t)],
      ["Material code", (t) => /material/i.test(t)],
      ["제품 처리", (t) => t.includes("제품 처리 안") || t === "제품 처리"],
      ["출하일", (t) => t.includes("출하일")],
      ["구분적재", (t) => t.includes("적재") || t.includes("구분적재")],
      ["TEST 오너", (t) => /오너/.test(t)],
      ["Test 목적", (t) => t.includes("목적")],
      ["변경점", (t) => t.includes("변경점")],
      ["자재 준비 여부", (t) => t.includes("자재 준비")]
    ];
    const firstDataIdx = rowMaps.findIndex(({ startCol, rowMap }) =>
      /^\d+$/.test(String(rowMap.get(startCol) ?? "").trim())
    );
    const headerRows = firstDataIdx > 0 ? rowMaps.slice(0, firstDataIdx) : rowMaps.slice(0, 6);
    headerRows.forEach(({ startCol, rowMap }) => {
      rowMap.forEach((val, colIdx) => {
        const norm = String(val ?? "").replace(/\s+/g, " ").trim();
        if (!norm) return;
        const rel = colIdx - startCol;
        if (rel < 0) return;
        for (const [colName, fn] of matchers) {
          if (!usedCols.has(colName) && fn(norm, rel)) {
            map.set(rel, colName);
            usedCols.add(colName);
            break;
          }
        }
      });
    });
    return map;
  }

  function extractSheetAgendaRows(entries, sheetPath, sharedStrings) {
    const raw = entries.get(sheetPath);
    if (!raw) return [];
    const doc = new DOMParser().parseFromString(new TextDecoder("utf-8").decode(raw), "application/xml");
    const parsedRows = [];

    Array.from(doc.getElementsByTagName("row")).forEach((rowEl) => {
      const rowMap = new Map();
      Array.from(rowEl.getElementsByTagName("c")).forEach((cell) => {
        const ref = cell.getAttribute("r") || "";
        const match = ref.match(/^([A-Z]+)\d+$/);
        if (!match) return;
        const colIdx = colLettersToIndex(match[1]);
        rowMap.set(colIdx, readCellDisplayValue(cell, sharedStrings));
      });
      if (rowMap.size === 0) return;
      const colNums = Array.from(rowMap.keys()).sort((a, b) => a - b);
      parsedRows.push({ startCol: colNums[0], colNums, rowMap });
    });

    return buildImportedAgendaItems(parsedRows, INPUT_TEMPLATE_HEADER_ROWS[1].length);
  }

  function buildImportedAgendaItems(parsedRows, minimumWidth) {
    const baseStartCol = parsedRows.reduce((min, r) => Math.min(min, r.startCol), Infinity);
    const normalizedRows = parsedRows.map((r) => ({
      startCol: Number.isFinite(baseStartCol) ? baseStartCol : r.startCol,
      colNums: r.colNums,
      rowMap: r.rowMap
    }));
    const headerColMap = detectHeaderColumnMap(normalizedRows);
    const items = [];

    normalizedRows.forEach(({ startCol, colNums, rowMap }) => {
      const firstVal = String(rowMap.get(startCol) ?? "").trim();
      if (!/^\d+$/.test(firstVal)) return;

      const maxCol = Math.max(
        colNums[colNums.length - 1] || startCol,
        startCol + minimumWidth - 1
      );
      const width = maxCol - startCol + 1;
      const rawCells = [];
      for (let offset = 0; offset < width; offset += 1) {
        rawCells.push(rowMap.get(startCol + offset) ?? "");
      }

      const fields = mapRowWithHeaderMap(rawCells, headerColMap);
      const extraCols = extractExtraTemplateCols(rawCells);
      ["계획일시", "실행일시", "출하일"].forEach((dateCol) => {
        if (/^\d{5}(\.\d+)?$/.test(fields[dateCol])) {
          fields[dateCol] = excelSerialToMDY(fields[dateCol]);
        }
      });
      items.push(createAgendaItem(fields, items.length, false, false, extraCols));
    });

    return items;
  }

  function applyWorkbookSheet(sheetPath) {
    if (!loadedWorkbook) return;
    const items = extractSheetAgendaRows(
      loadedWorkbook.entries,
      sheetPath,
      loadedWorkbook.sharedStrings
    );
    const sheetObj = loadedWorkbook.sheets.find((s) => s.path === sheetPath);
    setImportedAgendaItems(items, sheetObj ? sheetObj.name : "시트");
  }

  function setImportedAgendaItems(items, sourceLabel) {
    state.items = items;
    state.selectedId = items[0] ? items[0].id : null;

    el.parseSummary.textContent = `${sourceLabel} · 총 ${items.length}건 불러옴`;
    syncAttendeesFromManualItems();
    saveState();
    renderAll();
  }

  async function importXlsxFile(file) {
    if (!file || !/\.xlsx$/i.test(file.name)) {
      showNotice(".xlsx 파일을 선택하세요.");
      return;
    }
    try {
      const entries = await unzipXlsxEntries(await file.arrayBuffer());
      const sharedStrings = parseSharedStrings(entries);
      const sheets = parseWorkbookSheets(entries);
      if (sheets.length === 0) {
        showNotice("읽을 수 있는 시트를 찾지 못했습니다.");
        return;
      }
      loadedWorkbook = { entries, sharedStrings, sheets };
      el.xlsxFileName.textContent = file.name;
      el.sheetSelect.innerHTML = "";
      sheets.forEach((sheet) => {
        const opt = document.createElement("option");
        opt.value = sheet.path;
        opt.textContent = sheet.name;
        el.sheetSelect.appendChild(opt);
      });
      el.sheetSelectWrap.classList.toggle("show", sheets.length > 1);
      applyWorkbookSheet(sheets[0].path);
      showNotice("엑셀 파일을 불러왔습니다.");
    } catch (err) {
      console.error(err);
      showNotice("엑셀(.xlsx) 파일을 읽지 못했습니다.");
    }
  }

  function importPastedXlsx() {
    const text = el.xlsxPasteInput.value;
    const rows = [];
    let row = [];
    // Excel quotes cells that contain tabs or line breaks and doubles embedded quotes.
    const cells = /(?:"((?:""|[^"])*)"|([^\t\r\n]*))(\t|\r\n|\r|\n|$)/g;
    for (const match of text.matchAll(cells)) {
      if (!match[0]) break;
      row.push(match[1] === undefined ? match[2] : match[1].replace(/""/g, '"'));
      if (match[3] === "\t") continue;
      rows.push(row);
      row = [];
    }
    if (row.length) rows.push(row);

    const parsedRows = rows.map((values) => ({
      startCol: 0,
      colNums: [values.length - 1],
      rowMap: new Map(values.map((value, index) => [index, value]))
    }));
    const items = text.includes("\t") ? buildImportedAgendaItems(parsedRows, 0) : [];
    if (!items.length) {
      showNotice("데이터를 읽지 못했습니다. No 열을 포함한 엑셀 셀 범위를 붙여넣으세요.");
      return;
    }
    if (state.items.length && !window.confirm("현재 안건 목록을 붙여넣은 데이터로 교체할까요?")) return;

    loadedWorkbook = null;
    el.sheetSelectWrap.classList.remove("show");
    el.sheetSelect.innerHTML = "";
    el.xlsxFileName.textContent = "";
    setImportedAgendaItems(items, "붙여넣은 데이터");
    el.xlsxPasteInput.value = "";
  }

  function buildWorksheetXml(rows, options) {
    const headerRowCount = (options && options.headerRowCount) || 1;
    const merges = (options && options.merges) || [];
    const colWidths = (options && options.colWidths) || [];
    const rowStyles = (options && options.rowStyles) || null;
    const cellStyles = (options && options.cellStyles) || null;
    const rowHeights = (options && options.rowHeights) || null;
    const bodyStyleIdx = options && options.wrapBody === false ? 3 : 2;
    const colsXml = colWidths.length
      ? `<cols>${colWidths.map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`
      : "";
    const rowXml = rows.map((row, rIdx) => {
      const defaultStyleIdx = rowStyles && rowStyles[rIdx] !== undefined
        ? rowStyles[rIdx]
        : (rIdx < headerRowCount ? 1 : bodyStyleIdx);
      const htAttr = rowHeights && rowHeights[rIdx]
        ? ` ht="${rowHeights[rIdx]}" customHeight="1"`
        : "";
      const cellsXml = row.map((val, cIdx) => {
        const ref = `${colIndexToLetters(cIdx)}${rIdx + 1}`;
        const styleIdx = cellStyles && cellStyles[ref] !== undefined ? cellStyles[ref] : defaultStyleIdx;
        return `<c r="${ref}" s="${styleIdx}" t="inlineStr"><is><t xml:space="preserve">${escapeXmlText(val)}</t></is></c>`;
      }).join("");
      return `<row r="${rIdx + 1}"${htAttr}>${cellsXml}</row>`;
    }).join("");

    const mergeXml = merges.length
      ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>`
      : "";

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `${colsXml}<sheetData>${rowXml}</sheetData>${mergeXml}</worksheet>`;
  }

  function buildZipBlob(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach((file) => {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = encoder.encode(file.content);
      const crc = crc32Bytes(dataBytes);

      const local = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      local.set(nameBytes, 30);

      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);

      localParts.push(local, dataBytes);
      centralParts.push(central);
      offset += local.length + dataBytes.length;
    });

    const cdSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
  }

  function buildSimpleXlsxBlob(sheetName, rows, options) {
    const safeName = String(sheetName || "Sheet1").replace(/[\\/*?:[\]]/g, "_").slice(0, 31);
    const whiteFillId = options?.noWhiteFill ? 0 : 3;
    const stylesXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="3">` +
      `<font><sz val="10"/><name val="맑은 고딕"/></font>` +
      `<font><b/><sz val="10"/><name val="맑은 고딕"/></font>` +
      `<font><b/><sz val="16"/><name val="맑은 고딕"/></font>` +
      `</fonts>` +
      `<fills count="4">` +
      `<fill><patternFill patternType="none"/></fill>` +
      `<fill><patternFill patternType="gray125"/></fill>` +
      `<fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>` +
      `<fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill>` +
      `</fills>` +
      `<borders count="13">` +
      `<border><left/><right/><top/><bottom/><diagonal/></border>` +
      `<border>` +
      `<left style="thin"><color rgb="FF94A3B8"/></left>` +
      `<right style="thin"><color rgb="FF94A3B8"/></right>` +
      `<top style="thin"><color rgb="FF94A3B8"/></top>` +
      `<bottom style="thin"><color rgb="FF94A3B8"/></bottom>` +
      `<diagonal/>` +
      `</border>` +
      `<border><left style="thin"><color rgb="FF94A3B8"/></left><right/><top/><bottom/><diagonal/></border>` +
      `<border><left/><right style="thin"><color rgb="FF94A3B8"/></right><top/><bottom/><diagonal/></border>` +
      `<border><left/><right/><top style="thin"><color rgb="FF94A3B8"/></top><bottom/><diagonal/></border>` +
      `<border><left/><right/><top/><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `<border><left style="thin"><color rgb="FF94A3B8"/></left><right/><top style="thin"><color rgb="FF94A3B8"/></top><bottom/><diagonal/></border>` +
      `<border><left/><right style="thin"><color rgb="FF94A3B8"/></right><top style="thin"><color rgb="FF94A3B8"/></top><bottom/><diagonal/></border>` +
      `<border><left style="thin"><color rgb="FF94A3B8"/></left><right/><top/><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `<border><left/><right style="thin"><color rgb="FF94A3B8"/></right><top/><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `<border><left style="thin"><color rgb="FF94A3B8"/></left><right/><top style="thin"><color rgb="FF94A3B8"/></top><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `<border><left/><right style="thin"><color rgb="FF94A3B8"/></right><top style="thin"><color rgb="FF94A3B8"/></top><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `<border><left/><right/><top style="thin"><color rgb="FF94A3B8"/></top><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>` +
      `</borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="20">` +
      `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
      `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>` +
      `<xf numFmtId="0" fontId="2" fillId="${whiteFillId}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>` +
      `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="2" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="3" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="4" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="5" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="6" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="7" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="8" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="9" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="10" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="11" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="${whiteFillId}" borderId="12" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>` +
      `</cellXfs>` +
      `</styleSheet>`;

    return buildZipBlob([
      {
        name: "[Content_Types].xml",
        content:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
          `<Default Extension="xml" ContentType="application/xml"/>` +
          `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
          `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
          `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
          `</Types>`
      },
      {
        name: "_rels/.rels",
        content:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
          `</Relationships>`
      },
      {
        name: "xl/workbook.xml",
        content:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
          `<sheets><sheet name="${escapeXmlText(safeName)}" sheetId="1" r:id="rId1"/></sheets>` +
          `</workbook>`
      },
      {
        name: "xl/_rels/workbook.xml.rels",
        content:
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
          `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
          `</Relationships>`
      },
      { name: "xl/styles.xml", content: stylesXml },
      { name: "xl/worksheets/sheet1.xml", content: buildWorksheetXml(rows, options) }
    ]);
  }

  function downloadBlobFile(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice(`${fileName} 저장을 시작했습니다.`);
  }

  function exportSummaryWorkbook() {
    try {
      const items = getSheetTargetItems();
      const rows = [SUMMARY_TABLE_HEADERS, ...items.map((item) => buildSummarySheetRow(item))];
      const rowStyles = rows.map((_, idx) => (idx === 0 ? 5 : 6));
      const rowHeights = { 0: 26 };
      items.forEach((_, idx) => {
        rowHeights[idx + 1] = Math.max(36, estimateWrappedRowHeight(rows[idx + 1][6], 62));
      });
      const week = resolveWeekLabel().replace(/[^A-Za-z0-9_-]/g, "");
      downloadBlobFile(
        buildSimpleXlsxBlob("테스트플랜 요약", rows, {
          headerRowCount: 1,
          rowStyles,
          rowHeights,
          colWidths: [14, 14, 12, 12, 8, 12, 72]
        }),
        `테스트플랜_요약_${week}.xlsx`
      );
    } catch (err) {
      console.error(err);
      showNotice("테스트플랜 요약 저장 중 오류가 발생했습니다.");
    }
  }

  function exportPlanWorkbook() {
    try {
      const items = getSheetTargetItems();
      const rows = [PLAN_TABLE_HEADERS, ...items.map((item) => buildPlanSheetRow(item))];
      const rowStyles = rows.map((_, idx) => (idx === 0 ? 5 : 6));
      const rowHeights = { 0: 26 };
      items.forEach((_, idx) => {
        const hName = estimateWrappedRowHeight(rows[idx + 1][6], 34);
        const hPurpose = estimateWrappedRowHeight(rows[idx + 1][7], 34);
        rowHeights[idx + 1] = Math.max(22, hName, hPurpose);
      });
      const week = resolveWeekLabel().replace(/[^A-Za-z0-9_-]/g, "");
      downloadBlobFile(
        buildSimpleXlsxBlob("테스트 계획", rows, {
          headerRowCount: 1,
          rowStyles,
          rowHeights,
          colWidths: [14, 12, 12, 8, 12, 12, 42, 42]
        }),
        `테스트플랜_계획_${week}.xlsx`
      );
    } catch (err) {
      console.error(err);
      showNotice("테스트 계획 저장 중 오류가 발생했습니다.");
    }
  }

  function applyOuterBoxBorders(cellStyles, startRow, endRow) {
    for (let r = startRow; r <= endRow; r += 1) {
      const isTop = r === startRow;
      const isBottom = r === endRow;
      for (let c = 1; c <= 4; c += 1) {
        const isLeft = c === 1;
        const isRight = c === 4;
        let styleIdx = 3;
        if (isLeft && isTop && isBottom) styleIdx = 16;
        else if (isRight && isTop && isBottom) styleIdx = 17;
        else if (isTop && isBottom) styleIdx = 18;
        else if (isLeft && isTop) styleIdx = 12;
        else if (isRight && isTop) styleIdx = 13;
        else if (isLeft && isBottom) styleIdx = 14;
        else if (isRight && isBottom) styleIdx = 15;
        else if (isLeft) styleIdx = 8;
        else if (isRight) styleIdx = 9;
        else if (isTop) styleIdx = 10;
        else if (isBottom) styleIdx = 11;
        cellStyles[`${colIndexToLetters(c)}${r}`] = styleIdx;
      }
    }
  }

  function measureSegmentWidth(text) {
    let weighted = 0;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (text.charCodeAt(i) > 127) {
        weighted += 1.72;
      } else if (" -.,/:()[]".includes(ch)) {
        weighted += 0.55;
      } else {
        weighted += 0.95;
      }
    }
    return weighted;
  }

  function estimateWrappedRowHeight(text, effectiveWidth) {
    const raw = String(text ?? "");
    if (!raw.trim()) return 15;
    const width = Math.max(20, Number(effectiveWidth) || 110);
    const totalLines = raw.split(/\r?\n/).reduce((sum, segment) => {
      if (!segment) return sum + 1;
      const tokens = segment.match(/\S+\s*|\s+/g) || [segment];
      let lines = 1;
      let current = 0;
      tokens.forEach((token) => {
        const tokenW = measureSegmentWidth(token);
        const trimmedW = measureSegmentWidth(token.trimEnd());
        if (current > 0 && current + trimmedW > width) {
          lines += 1;
          current = tokenW;
        } else {
          current += tokenW;
        }
        while (current > width) {
          lines += 1;
          current -= width;
        }
      });
      return sum + lines;
    }, 0);
    if (totalLines <= 1) return 18;
    return Math.ceil(totalLines * 16.5 + 6);
  }

  function exportMeetingMinutesWorkbook() {
    try {
      const meta = state.meetingMeta || createDefaultMeetingMeta();
      const attendeesText = formatAttendeesText();
      const titleText = resolveMeetingTitle();

      const rawBodyLines = String(el.fullMinutesPreview.innerText || "").split(/\r?\n/);
      const bodyLines = [];
      let prevBlank = true;
      rawBodyLines.forEach((rawLine) => {
        const line = ensureAgendaLeadingSpace(rawLine);
        if (!line.trim()) {
          if (!prevBlank) {
            bodyLines.push("");
            prevBlank = true;
          }
          return;
        }
        bodyLines.push(line);
        prevBlank = false;
      });
      if (bodyLines.length > 1 && bodyLines[bodyLines.length - 1] === "") {
        bodyLines.pop();
      }
      if (!bodyLines.length) bodyLines.push("");

      const followUpLines = String(state.manualFollowUp || "")
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .filter((line) => line.trim());
      if (!followUpLines.length) followUpLines.push("");

      const rows = [
        ["회 의 록", "", "", "", ""],
        ["일시", meta.date || "", "", "작성자", meta.author || ""],
        ["장소", meta.location || "", "", "", ""],
        ["참석자", attendeesText, "", "", ""],
        ["제목", titleText, "", "", ""]
      ];

      const merges = [
        "A1:E1",
        "B2:C2",
        "B3:E3",
        "B4:E4",
        "B5:E5"
      ];
      const cellStyles = {};
      const rowHeights = {
        0: 34,
        1: 24,
        2: 24,
        3: Math.max(30, estimateWrappedRowHeight(attendeesText, 110) + 6),
        4: 24
      };

      for (let r = 1; r <= 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          cellStyles[`${colIndexToLetters(c)}${r}`] = 6;
        }
      }
      ["A1", "B1", "C1", "D1", "E1"].forEach((ref) => {
        cellStyles[ref] = 4;
      });
      ["A2", "D2", "A3", "A4", "A5"].forEach((ref) => {
        cellStyles[ref] = 5;
      });

      const bodyStartRow = rows.length + 1;
      bodyLines.forEach((line, idx) => {
        rows.push([idx === 0 ? "회의내용" : "", line, "", "", ""]);
        const rowNum = bodyStartRow + idx;
        merges.push(`B${rowNum}:E${rowNum}`);
        cellStyles[`A${rowNum}`] = 5;
        rowHeights[rowNum - 1] = estimateWrappedRowHeight(line, 110);
      });
      const bodyEndRow = bodyStartRow + bodyLines.length - 1;
      applyOuterBoxBorders(cellStyles, bodyStartRow, bodyEndRow);
      if (bodyEndRow > bodyStartRow) {
        merges.push(`A${bodyStartRow}:A${bodyEndRow}`);
      }

      const followStartRow = rows.length + 1;
      followUpLines.forEach((line, idx) => {
        rows.push([idx === 0 ? "향후 일정/\nFollow-up" : "", line, "", "", ""]);
        const rowNum = followStartRow + idx;
        merges.push(`B${rowNum}:E${rowNum}`);
        cellStyles[`A${rowNum}`] = 5;
        rowHeights[rowNum - 1] = estimateWrappedRowHeight(line, 110);
      });
      const followEndRow = followStartRow + followUpLines.length - 1;
      applyOuterBoxBorders(cellStyles, followStartRow, followEndRow);
      if (followEndRow > followStartRow) {
        merges.push(`A${followStartRow}:A${followEndRow}`);
      }

      while (rows.length < 44) rows.push([]);
      rowHeights[43] = 65;

      const week = resolveWeekLabel().replace(/[^A-Za-z0-9_-]/g, "");
      downloadBlobFile(
        buildSimpleXlsxBlob("회의록", rows, {
          headerRowCount: 0,
          merges,
          cellStyles,
          rowHeights,
          noWhiteFill: true,
          colWidths: [14, 30, 30, 30, 30]
        }),
        `테스트플랜_회의록_${week}.xlsx`
      );
    } catch (err) {
      console.error(err);
      showNotice("회의록 양식 저장 중 오류가 발생했습니다.");
    }
  }

  function exportBackupJson() {
    try {
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        weekCode: state.weekCode,
        maskEnabled: state.maskEnabled,
        importCardCollapsed: state.importCardCollapsed,
        includeTranscriptInSheets: state.includeTranscriptInSheets,
        activeMinutesTab: state.activeMinutesTab,
        lastContentTab: state.lastContentTab,
        transcriptMinutes: state.transcriptMinutes,
        transcriptMinutesRaw: state.transcriptMinutesRaw,
        mergedMinutes: state.mergedMinutes,
        followUp: state.followUp,
        manualFollowUp: state.manualFollowUp,
        meetingMeta: state.meetingMeta,
        items: state.items,
        selectedId: state.selectedId
      };
      const week = resolveWeekLabel().replace(/[^A-Za-z0-9_-]/g, "");
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      downloadBlobFile(blob, `테스트플랜_백업_${week}.json`);
    } catch (err) {
      console.error(err);
      showNotice("백업 파일 저장 중 오류가 발생했습니다.");
    }
  }

  async function handleRestoreBackupChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.items)) {
        showNotice("올바른 백업 JSON 파일이 아닙니다.");
        return;
      }
      state.weekCode = typeof parsed.weekCode === "string" ? parsed.weekCode : "";
      state.maskEnabled = Boolean(parsed.maskEnabled);
      state.importCardCollapsed = Boolean(parsed.importCardCollapsed);
      state.includeTranscriptInSheets = Boolean(parsed.includeTranscriptInSheets);
      state.activeMinutesTab = normalizeActiveMinutesTab(parsed.activeMinutesTab);
      state.transcriptMinutes = typeof parsed.transcriptMinutes === "string" ? parsed.transcriptMinutes : "";
      state.transcriptMinutesRaw = typeof parsed.transcriptMinutesRaw === "string"
        ? parsed.transcriptMinutesRaw
        : state.transcriptMinutes;
      state.mergedMinutes = typeof parsed.mergedMinutes === "string" ? parsed.mergedMinutes : "";
      state.followUp = typeof parsed.followUp === "string" ? parsed.followUp : "";
      state.manualFollowUp = typeof parsed.manualFollowUp === "string" ? parsed.manualFollowUp : "";
      state.meetingMeta = normalizeMeetingMeta(parsed.meetingMeta);
      state.items = hydrateItems(parsed.items);
      state.selectedId = parsed.selectedId && state.items.some((it) => it.id === parsed.selectedId)
        ? parsed.selectedId
        : (state.items[0] ? state.items[0].id : null);
      loadedWorkbook = null;
      el.xlsxFileName.textContent = file.name;
      el.sheetSelectWrap.classList.remove("show");
      el.sheetSelect.innerHTML = "";
      el.parseSummary.textContent = `백업 복원 · 총 ${state.items.length}건`;
      saveState();
      renderAll();
      showNotice("백업을 복원했습니다.");
    } catch (err) {
      console.error(err);
      showNotice("백업 파일을 읽지 못했습니다.");
    } finally {
      event.target.value = "";
    }
  }

  function buildInputTemplateRowFromItem(item, index) {
    const exp = getExportFields(item.fields);
    const extra = normalizeExtraTemplateCols(item.extraTemplateCols);
    const no = !isMeaninglessValue(exp["No"]) ? exp["No"] : String(index + 1);
    const row = new Array(INPUT_TEMPLATE_HEADER_ROWS[1].length).fill("");
    row[0] = no;
    row[1] = exp["주차"];
    row[2] = exp["담당자"];
    row[3] = extra.subOwner;
    row[4] = extra.equipNeeded;
    row[5] = extra.equipOwner;
    row[6] = exp["계획일시"];
    row[7] = exp["실행일시"];
    row[8] = exp["테스트명"];
    row[9] = exp["라인"];
    row[10] = exp["수량"];
    row[11] = exp["유실시간"];
    row[12] = extra.actualLossMin;
    row[13] = extra.lossModuleQty;
    row[14] = exp["내용"];
    row[15] = exp["BOM 여부"];
    row[16] = exp["Material code"];
    row[17] = exp["제품 처리"];
    row[18] = exp["출하일"];
    row[19] = exp["구분적재"];
    row[20] = exp["TEST 오너"];
    row[21] = extra.details;
    row[22] = exp["Test 목적"];
    row[23] = exp["변경점"];
    row[24] = exp["자재 준비 여부"];
    return row;
  }

  function exportInputTemplateWorkbook() {
    try {
      const sampleRow = [
        "1", "50", "홍길동", "-", "-", "-", "12/7/2026", "12/7/2026",
        "샘플 테스트명", "J3", "120", "-", "", "-",
        "세부 평가 내용 입력", "X", "-", "출하", "양산 동일",
        "X", "X", "", "평가 목적 입력", "변경점 입력", "자재 준비 완료"
      ];
      const dataRows = state.items.length > 0
        ? state.items.map((item, idx) => buildInputTemplateRowFromItem(item, idx))
        : [sampleRow];
      const rows = [...INPUT_TEMPLATE_HEADER_ROWS, ...dataRows];
      const rowStyles = rows.map((_, rIdx) => (rIdx < INPUT_TEMPLATE_HEADER_ROWS.length ? 5 : 19));
      downloadBlobFile(
        buildSimpleXlsxBlob("테스트플랜", rows, {
          headerRowCount: INPUT_TEMPLATE_HEADER_ROWS.length,
          merges: INPUT_TEMPLATE_MERGES,
          rowStyles
        }),
        "테스트플랜_입력양식.xlsx"
      );
    } catch (err) {
      console.error(err);
      showNotice("입력 양식 저장 중 오류가 발생했습니다.");
    }
  }

  el.themeToggleBtn.addEventListener("click", () => {
    const next = document.body.classList.contains("dark-mode") ? "light" : "dark";
    applyTheme(next, true);
  });

  window.addEventListener("message", (event) => {
    const data = event && event.data;
    if (!data || data.type !== "qworkflow-theme") return;
    if (data.theme === "dark" || data.theme === "light") {
      applyTheme(data.theme, true);
    }
  });

  el.toggleImportCardBtn.addEventListener("click", () => {
    state.importCardCollapsed = !state.importCardCollapsed;
    applyImportCardCollapsed(state.importCardCollapsed);
    saveState();
  });

  el.weekCodeInput.addEventListener("input", () => {
    state.weekCode = el.weekCodeInput.value;
    saveState();
    renderFullMinutesPreview();
  });

  el.maskToggle.addEventListener("change", () => {
    state.maskEnabled = el.maskToggle.checked;
    state.items.forEach((item, idx) => {
      item.autoLines[0] = buildAutoLines(item.fields, idx)[0];
    });
    saveState();
    renderAll();
    showNotice(state.maskEnabled ? "빈칸 치환을 켰습니다." : "빈칸 치환을 껐습니다.");
  });

  el.backupJsonBtn.addEventListener("click", exportBackupJson);
  el.restoreJsonBtn.addEventListener("click", () => {
    el.restoreBackupInput.click();
  });
  el.restoreBackupInput.addEventListener("change", handleRestoreBackupChange);

  el.attachXlsxBtn.addEventListener("click", () => {
    el.xlsxFileInput.click();
  });
  el.exportTemplateBtn.addEventListener("click", exportInputTemplateWorkbook);
  el.xlsxFileInput.addEventListener("change", () => {
    const file = el.xlsxFileInput.files[0];
    el.xlsxFileInput.value = "";
    if (file) importXlsxFile(file);
  });
  el.importPastedXlsxBtn.addEventListener("click", importPastedXlsx);
  el.xlsxDropZone.addEventListener("dragover", (event) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    el.xlsxDropZone.classList.add("is-dragging");
  });
  el.xlsxDropZone.addEventListener("dragleave", (event) => {
    if (!el.xlsxDropZone.contains(event.relatedTarget)) {
      el.xlsxDropZone.classList.remove("is-dragging");
    }
  });
  el.xlsxDropZone.addEventListener("drop", (event) => {
    const files = event.dataTransfer.files;
    if (!files.length) return;
    event.preventDefault();
    el.xlsxDropZone.classList.remove("is-dragging");
    if (files.length !== 1) {
      showNotice("파일을 한 번에 하나씩 놓아 주세요.");
      return;
    }
    if (state.items.length && !window.confirm("현재 안건 목록을 놓은 엑셀 파일의 데이터로 교체할까요?")) return;
    importXlsxFile(files[0]);
  });
  el.sheetSelect.addEventListener("change", () => {
    applyWorkbookSheet(el.sheetSelect.value);
  });

  el.clearAllBtn.addEventListener("click", () => {
    loadedWorkbook = null;
    state.items = [];
    state.selectedId = null;
    el.xlsxFileName.textContent = "";
    el.sheetSelectWrap.classList.remove("show");
    el.sheetSelect.innerHTML = "";
    el.parseSummary.textContent = "";
    saveState();
    renderAll();
    showNotice("목록을 비웠습니다.");
  });

  el.addAgendaBtn.addEventListener("click", () => {
    const nextNo = String(state.items.length + 1);
    const fields = createEmptyFields();
    fields["No"] = nextNo;
    fields["테스트명"] = "추가 안건 " + nextNo;
    const created = createAgendaItem(fields, state.items.length, true);
    state.items.push(created);
    state.selectedId = created.id;
    reindexAgendaItems();
    saveState();
    renderAll();
    showNotice("새 안건을 추가했습니다.");
  });

  el.deleteAgendaBtn.addEventListener("click", () => {
    const idx = state.items.findIndex((item) => item.id === state.selectedId);
    if (idx === -1) return;
    state.items.splice(idx, 1);
    const fallback = state.items[Math.min(idx, state.items.length - 1)] || null;
    state.selectedId = fallback ? fallback.id : null;
    reindexAgendaItems();
    saveState();
    renderAll();
    showNotice("선택한 안건을 삭제했습니다.");
  });

  el.reapplyAutoBtn.addEventListener("click", () => {
    const item = getSelectedItem();
    if (!item) return;
    const idx = state.items.findIndex((entry) => entry.id === item.id);
    item.autoLines = buildAutoLines(item.fields, idx);
    saveState();
    renderAll();
    showNotice("목록 값 기준으로 1~5째 줄을 다시 채웠습니다.");
  });

  [el.autoLine1, el.autoLine2, el.autoLine3, el.autoLine4, el.autoLine5].forEach((input, lineIdx) => {
    input.addEventListener("input", () => {
      const item = getSelectedItem();
      if (!item) return;
      item.autoLines[lineIdx] = input.value;
      saveState();
      renderAgendaList();
      el.selectedPreview.textContent = buildSummaryParagraph(item) || "표시할 내용이 없습니다.";
      renderFullMinutesPreview();
    });
  });

  [el.skipLine1, el.skipLine2, el.skipLine3, el.skipLine4, el.skipLine5].forEach((chk, lineIdx) => {
    const lineRows = [el.lineRow1, el.lineRow2, el.lineRow3, el.lineRow4, el.lineRow5];
    chk.addEventListener("change", () => {
      const item = getSelectedItem();
      if (!item) return;
      item.skippedAutoLines = normalizeSkippedAutoLines(item.skippedAutoLines);
      item.skippedAutoLines[lineIdx] = chk.checked;
      lineRows[lineIdx].classList.toggle("is-skipped", chk.checked);
      saveState();
      renderAgendaList();
      el.selectedPreview.textContent = buildSummaryParagraph(item) || "표시할 내용이 없습니다.";
      renderFullMinutesPreview();
    });
  });

  [
    el.applySkipAll1,
    el.applySkipAll2,
    el.applySkipAll3,
    el.applySkipAll4,
    el.applySkipAll5
  ].forEach((btn, lineIdx) => {
    btn.addEventListener("click", () => {
      const item = getSelectedItem();
      if (!item || state.items.length === 0) return;
      const targetSkip = normalizeSkippedAutoLines(item.skippedAutoLines)[lineIdx];
      state.items.forEach((entry) => {
        entry.skippedAutoLines = normalizeSkippedAutoLines(entry.skippedAutoLines);
        entry.skippedAutoLines[lineIdx] = targetSkip;
      });
      saveState();
      renderAll();
      showNotice(
        `${lineIdx + 1}째 줄 ${targetSkip ? "미적용" : "적용"}을 전체 안건(${state.items.length}건)에 반영했습니다.`
      );
    });
  });

  el.manualNotes.addEventListener("input", () => {
    const item = getSelectedItem();
    if (!item) return;
    item.manualNotes = el.manualNotes.value;
    saveState();
    renderAgendaList();
    el.selectedPreview.textContent = buildSummaryParagraph(item) || "표시할 내용이 없습니다.";
    renderFullMinutesPreview();
  });

  el.copySelectedBtn.addEventListener("click", () => {
    const item = getSelectedItem();
    copyTextSafely(buildSummaryParagraph(item));
  });

  el.copyAllBtn.addEventListener("click", () => {
    const separator = "\n\n";
    const allText = state.items
      .map((item) => buildSummaryParagraph(item))
      .filter(Boolean)
      .join(separator);
    copyTextSafely(allText);
  });

  if (el.refreshMinutesBtn) {
    el.refreshMinutesBtn.addEventListener("click", () => {
      if (state.activeMinutesTab === "meta") {
        syncAttendeesFromManualItems();
        saveState();
        renderFullMinutesPreview();
        showNotice("기본정보와 참석자를 새로고침했습니다.");
        return;
      }
      if (state.activeMinutesTab === "summary" || state.activeMinutesTab === "plan") {
        renderSheetTablePanel();
        showNotice("표 미리보기를 새로고침했습니다.");
        return;
      }
      saveState();
      renderFullMinutesPreview();
      showNotice("내 작성본을 새로고침했습니다.");
    });
  }

  [
    [el.tabManualBtn, "manual"],
    [el.tabMetaBtn, "meta"],
    [el.tabSummaryBtn, "summary"],
    [el.tabPlanBtn, "plan"]
  ].forEach(([btn, tabKey]) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      state.activeMinutesTab = tabKey;
      saveState();
      renderFullMinutesPreview();
    });
  });

  if (el.includeTranscriptItemsChk) {
    el.includeTranscriptItemsChk.addEventListener("change", () => {
      state.includeTranscriptInSheets = el.includeTranscriptItemsChk.checked;
      saveState();
      renderSheetTablePanel();
    });
  }
  if (el.exportSummaryXlsxBtn) {
    el.exportSummaryXlsxBtn.addEventListener("click", exportSummaryWorkbook);
  }
  if (el.exportPlanXlsxBtn) {
    el.exportPlanXlsxBtn.addEventListener("click", exportPlanWorkbook);
  }

  if (el.meetingDatePicker) {
    el.meetingDatePicker.addEventListener("change", () => {
      const picked = isoToLocalDate(el.meetingDatePicker.value);
      if (!picked) return;
      const timeRange = extractTimeRangeFromMeetingText(state.meetingMeta.date);
      state.meetingMeta.date = formatKoreanMeetingDate(picked, timeRange);
      if (el.meetingDateInput) {
        el.meetingDateInput.value = state.meetingMeta.date;
      }
      saveState();
    });
  }
  if (el.meetingDateInput) {
    el.meetingDateInput.addEventListener("input", () => {
      state.meetingMeta.date = el.meetingDateInput.value;
      if (el.meetingDatePicker) {
        el.meetingDatePicker.value = extractIsoDateFromMeetingText(state.meetingMeta.date);
      }
      saveState();
    });
  }

  el.copyFullMinutesBtn.addEventListener("click", () => {
    copyTextSafely(buildFullMinutesCopyText());
  });


  if (el.exportMeetingMinutesXlsxBtn) {
    el.exportMeetingMinutesXlsxBtn.addEventListener("click", exportMeetingMinutesWorkbook);
  }

  if (el.meetingAuthorInput) {
    el.meetingAuthorInput.addEventListener("input", () => {
      state.meetingMeta.author = el.meetingAuthorInput.value;
      saveState();
    });
  }
  if (el.meetingLocationInput) {
    el.meetingLocationInput.addEventListener("input", () => {
      state.meetingMeta.location = el.meetingLocationInput.value;
      saveState();
    });
  }

  const commitNewAttendeeTeam = () => {
    if (!el.newAttendeeTeamInput) return;
    const team = el.newAttendeeTeamInput.value.trim();
    if (!team) return;
    if (!state.meetingMeta.attendeeGroups.some((g) => g.team === team)) {
      state.meetingMeta.attendeeGroups.push({ team, members: [] });
    }
    el.newAttendeeTeamInput.value = "";
    saveState();
    renderMeetingMetaPanel();
  };
  if (el.addAttendeeTeamBtn) {
    el.addAttendeeTeamBtn.addEventListener("click", commitNewAttendeeTeam);
  }
  if (el.newAttendeeTeamInput) {
    el.newAttendeeTeamInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitNewAttendeeTeam();
      }
    });
  }
  if (el.syncAttendeesBtn) {
    el.syncAttendeesBtn.addEventListener("click", () => {
      const added = syncAttendeesFromManualItems();
      saveState();
      renderMeetingMetaPanel();
      showNotice(
        added > 0
          ? `내 작성본 담당자 ${added}명을 참석자에 반영했습니다.`
          : "새로 추가할 담당자가 없습니다."
      );
    });
  }

  initTheme();
  loadState();
  const today = new Date();
  const weekDate = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  // ISO weeks belong to the year containing their Thursday.
  weekDate.setUTCDate(weekDate.getUTCDate() + 4 - (weekDate.getUTCDay() || 7));
  const yearStart = Date.UTC(weekDate.getUTCFullYear(), 0, 1);
  const weekNumber = Math.ceil(((weekDate.getTime() - yearStart) / 86400000 + 1) / 7);
  state.weekCode = "CW" + String(weekNumber).padStart(2, "0");
  state.meetingMeta.date = formatKoreanMeetingDate(
    today,
    extractTimeRangeFromMeetingText(state.meetingMeta.date)
  );
  syncAttendeesFromManualItems();
  if (state.items.length > 0) {
    el.parseSummary.textContent = "저장된 안건 " + state.items.length + "건";
  }
  renderAll();
})();
