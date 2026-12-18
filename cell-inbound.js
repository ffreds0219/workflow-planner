(function () {
  'use strict';

  function escapeCellHtml(value) {
    return String(value ?? '').replace(/[&"<>]/g, char => ({
      '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;'
    })[char]);
  }

  /**
   * 100% 오프라인 내장 스프레드시트 리더 (외부 CDN 불필요)
   * - .xlsx: ZIP Central Directory(0x02014b50) 우선 파싱 + DecompressionStream('deflate-raw') + DOMParser XML 추출
   * - .xls / .csv / .txt: 탭·쉼표 구분 텍스트 및 HTML 테이블 형식 파싱
   * - 일반 SAP 재고표 및 엑셀 피벗테이블(행 레이블 / 합계 : Quantity) 자동 인식 지원
   */
  const OfflineSheetReader = {
    async readFile(file) {
      const name = (file.name || '').toLowerCase();
      if (name.endsWith('.xlsx')) {
        const buffer = await file.arrayBuffer();
        return await this.parseXlsxBuffer(buffer);
      }
      const text = await this.readTextSmart(file);
      return this.parseTextOrHtml(text);
    },

    async readTextSmart(file) {
      const buffer = await file.arrayBuffer();
      const utf8Text = new TextDecoder('utf-8').decode(buffer);
      if (utf8Text.includes('\uFFFD')) {
        try {
          return new TextDecoder('euc-kr').decode(buffer);
        } catch (e) {
          return utf8Text;
        }
      }
      return utf8Text;
    },

    parseTextOrHtml(rawText) {
      const trimmed = String(rawText || '').trim();
      if (!trimmed) return [];

      if (trimmed.toLowerCase().includes('<table')) {
        const doc = new DOMParser().parseFromString(trimmed, 'text/html');
        const trs = doc.querySelectorAll('table tr');
        const matrix = [];
        trs.forEach(tr => {
          const row = [];
          tr.querySelectorAll('th, td').forEach(cell => {
            row.push((cell.textContent || '').trim());
          });
          if (row.some(v => v !== '')) matrix.push(row);
        });
        return this.matrixToObjects(matrix);
      }

      const lines = trimmed.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length === 0) return [];
      const delimiter = lines[0].includes('\t') ? '\t' : ',';
      const matrix = lines.map(line => this.splitCsvLine(line, delimiter));
      return this.matrixToObjects(matrix);
    },

    splitCsvLine(line, delimiter) {
      if (delimiter === '\t') {
        return line.split('\t').map(v => v.trim());
      }
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delimiter && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      result.push(current.trim());
      return result;
    },

    colLettersToIndex(letters) {
      let col = 0;
      const upper = letters.toUpperCase();
      for (let i = 0; i < upper.length; i++) {
        col = col * 26 + (upper.charCodeAt(i) - 64);
      }
      return col - 1;
    },

    async parseXlsxBuffer(buffer) {
      const uint8 = new Uint8Array(buffer);
      const entries = await this.extractZipEntries(uint8);
      const decoder = new TextDecoder('utf-8');

      // sharedStrings.xml 파싱
      const sharedStrings = [];
      const ssKey = Object.keys(entries).find(k => k.toLowerCase().endsWith('xl/sharedstrings.xml'));
      if (ssKey) {
        const ssXml = decoder.decode(entries[ssKey]);
        const ssDoc = new DOMParser().parseFromString(ssXml, 'application/xml');
        const siNodes = ssDoc.getElementsByTagName('si');
        for (let i = 0; i < siNodes.length; i++) {
          const tNodes = siNodes[i].getElementsByTagName('t');
          let str = '';
          for (let j = 0; j < tNodes.length; j++) {
            str += tNodes[j].textContent || '';
          }
          sharedStrings.push(str);
        }
      }

      // 모든 워크시트 탐색 (피벗 시트 및 원본 시트 모두 지원)
      const sheetKeys = Object.keys(entries)
        .filter(k => /xl\/worksheets\/sheet\d+\.xml$/i.test(k))
        .sort((a, b) => {
          const na = parseInt(a.replace(/\D/g, ''), 10) || 0;
          const nb = parseInt(b.replace(/\D/g, ''), 10) || 0;
          return na - nb;
        });

      if (sheetKeys.length === 0) return [];

      const parseSheetXmlToMatrix = (xmlStr) => {
        const sheetDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
        const rowNodes = sheetDoc.getElementsByTagName('row');
        const matrix = [];

        for (let r = 0; r < rowNodes.length; r++) {
          const cellNodes = rowNodes[r].getElementsByTagName('c');
          const rowArr = [];
          for (let c = 0; c < cellNodes.length; c++) {
            const cell = cellNodes[c];
            const ref = cell.getAttribute('r') || '';
            const colMatch = ref.match(/^([A-Z]+)/i);
            const colIdx = colMatch ? this.colLettersToIndex(colMatch[1]) : c;
            const type = cell.getAttribute('t') || '';

            let val = '';
            if (type === 's') {
              const vNode = cell.getElementsByTagName('v')[0];
              const idx = vNode ? parseInt(vNode.textContent, 10) : -1;
              val = idx >= 0 && sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
            } else if (type === 'inlineStr') {
              const tNodes = cell.getElementsByTagName('t');
              for (let k = 0; k < tNodes.length; k++) val += tNodes[k].textContent || '';
            } else {
              const vNode = cell.getElementsByTagName('v')[0];
              val = vNode ? (vNode.textContent || '') : '';
            }
            rowArr[colIdx] = String(val).trim();
          }
          for (let i = 0; i < rowArr.length; i++) {
            if (rowArr[i] === undefined) rowArr[i] = '';
          }
          if (rowArr.some(v => v !== '')) matrix.push(rowArr);
        }
        return matrix;
      };

      // 각 시트를 순회하여 SAP 재고표 또는 피벗테이블이 있는 시트를 우선 반환
      let detectedBlNo = '';
      for (let s = 0; s < sheetKeys.length; s++) {
        const sXml = decoder.decode(entries[sheetKeys[s]]);
        const mat = parseSheetXmlToMatrix(sXml);
        const blInMat = this.extractBlNoFromMatrix(mat);
        if (blInMat && !detectedBlNo) detectedBlNo = blInMat;
        const objs = this.matrixToObjects(mat, detectedBlNo);
        if (objs && objs.length > 0) {
          return objs;
        }
      }

      return [];
    },

    extractBlNoFromMatrix(matrix) {
      if (!matrix) return '';
      for (let r = 0; r < Math.min(matrix.length, 15); r++) {
        const row = matrix[r] || [];
        for (let c = 0; c < row.length; c++) {
          const cell = String(row[c] || '').trim();
          if (!cell) continue;
          // 같은 셀 안에 "B/L No : HWSHAJT2612017" 형태가 있는 경우
          const inlineMatch = cell.match(/b\/?l\s*(?:no\.?|번호)?\s*[:：\-]?\s*([A-Z0-9\-_]{5,})/i);
          if (inlineMatch && inlineMatch[1] && !/^no$/i.test(inlineMatch[1])) {
            return inlineMatch[1].toUpperCase();
          }
          // 라벨 셀("B/L No") 우측 인접 셀에 값이 있는 경우
          const norm = cell.replace(/[\s.:：]/g, '').toLowerCase();
          if (norm === 'blno' || norm === 'bl' || norm === 'bl번호') {
            for (let k = c + 1; k < row.length; k++) {
              const nextVal = String(row[k] || '').trim();
              if (nextVal) return nextVal.toUpperCase();
            }
          }
        }
      }
      return '';
    },

    async extractZipEntries(uint8) {
      const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
      const entries = {};
      const decoder = new TextDecoder('utf-8');

      // End of Central Directory (0x06054b50) 탐색
      let eocdOffset = -1;
      const minEocd = Math.max(0, uint8.length - 65557);
      for (let i = uint8.length - 22; i >= minEocd; i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
          eocdOffset = i;
          break;
        }
      }

      if (eocdOffset !== -1) {
        const cdSize = view.getUint32(eocdOffset + 12, true);
        const cdOffset = view.getUint32(eocdOffset + 16, true);
        let ptr = cdOffset;
        const cdEnd = Math.min(uint8.length, cdOffset + cdSize);

        while (ptr + 46 <= cdEnd && view.getUint32(ptr, true) === 0x02014b50) {
          const compression = view.getUint16(ptr + 10, true);
          const compSize = view.getUint32(ptr + 20, true);
          const nameLen = view.getUint16(ptr + 28, true);
          const extraLen = view.getUint16(ptr + 30, true);
          const commentLen = view.getUint16(ptr + 32, true);
          const localHeaderOffset = view.getUint32(ptr + 42, true);

          const rawName = decoder.decode(uint8.subarray(ptr + 46, ptr + 46 + nameLen));
          const cleanName = rawName.replace(/^\/+/, '');
          ptr += 46 + nameLen + extraLen + commentLen;

          if (localHeaderOffset + 30 <= uint8.length && view.getUint32(localHeaderOffset, true) === 0x04034b50) {
            const localNameLen = view.getUint16(localHeaderOffset + 26, true);
            const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
            const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
            const compData = uint8.subarray(dataStart, dataStart + compSize);

            if (compression === 0) {
              entries[cleanName] = compData;
            } else if (compression === 8 && typeof DecompressionStream !== 'undefined') {
              const ds = new DecompressionStream('deflate-raw');
              const writer = ds.writable.getWriter();
              writer.write(compData);
              writer.close();
              const buf = await new Response(ds.readable).arrayBuffer();
              entries[cleanName] = new Uint8Array(buf);
            }
          }
        }
      }
      return entries;
    },

    matrixToObjects(matrix, inheritedBlNo = '') {
      const foundBlNo = this.extractBlNoFromMatrix(matrix) || inheritedBlNo || '';
      if (!matrix || matrix.length === 0) return [];

      // 1) 일반 재고표 헤더 탐색 (Batch + Unrestricted 또는 Quality Inspection)
      let headerIdx = -1;
      let colMap = {};

      for (let r = 0; r < Math.min(matrix.length, 15); r++) {
        const normRow = matrix[r].map(cell => String(cell || '').replace(/\s+/g, '').toLowerCase());
        const batchCol = normRow.findIndex(h => h === 'batch' || h.includes('배치'));
        const unresCol = normRow.findIndex(h => h.includes('unrestrict') || h.includes('가용재고'));
        const qualCol = normRow.findIndex(h => h.includes('qualityinspect') || h.includes('품질검사'));
        const locCol = normRow.findIndex(h => h.includes('storagelocat') || h.includes('저장위치') || h.includes('셀위치'));
        const mfgCol = normRow.findIndex(h => h.includes('dateofmanufact') || h.includes('제조일'));

        if (batchCol !== -1 && (unresCol !== -1 || qualCol !== -1)) {
          headerIdx = r;
          colMap = { batchCol, unresCol, qualCol, locCol, mfgCol };
          break;
        }
      }

      if (headerIdx !== -1) {
        const objects = [];
        for (let r = headerIdx + 1; r < matrix.length; r++) {
          const row = matrix[r];
          const batchVal = String(row[colMap.batchCol] || '').trim();
          const unresVal = colMap.unresCol !== -1 ? String(row[colMap.unresCol] || '').trim() : '0';
          const qualVal = colMap.qualCol !== -1 ? String(row[colMap.qualCol] || '').trim() : '0';
          const locVal = colMap.locCol !== -1 ? String(row[colMap.locCol] || '').trim() : '';
          const mfgVal = colMap.mfgCol !== -1 ? String(row[colMap.mfgCol] || '').trim() : '';
          if (!batchVal) continue;
          objects.push({
            'Storage location': locVal || 'UNKNOWN',
            'Batch': batchVal,
            'Unrestricted': unresVal,
            'Quality Inspection': qualVal,
            'Date of Manufacture': mfgVal
          });
        }
        return objects;
      }

      // 2) 피벗테이블 파싱 (행 레이블: 색상 B/D/L -> 효율 25.50 -> 로트별 수량)
      const pivotObjects = [];
      let currentGrade = '';
      let currentEffNum = null;
      let hasLotChildren = false;
      let pendingEffSummary = null;

      for (let r = 0; r < matrix.length; r++) {
        const cells = matrix[r].map(v => String(v || '').trim()).filter(v => v !== '');
        if (cells.length === 0) continue;

        const label = cells[0];
        const normLabel = label.replace(/\s+/g, '');
        if (normLabel.includes('행레이블') || normLabel.includes('RowLabels') || normLabel.includes('합계') || normLabel.includes('총합계')) {
          continue;
        }

        const qtyStr = cells.length >= 2 ? cells[cells.length - 1] : '';
        const qtyNum = Number(String(qtyStr).replace(/[^0-9.-]/g, '')) || 0;

        // 색상 행 (단일 영문자 B, D, L 등)
        if (/^[A-Za-z]$/.test(label)) {
          if (pendingEffSummary && !hasLotChildren && pendingEffSummary.qty > 0) {
            pivotObjects.push({
              _isPivot: true,
              _pivotBlNo: foundBlNo,
              _pivotGrade: pendingEffSummary.grade,
              _pivotEffNum: pendingEffSummary.effNum,
              _pivotLot: 'SUMMARY',
              'Quality Inspection': pendingEffSummary.qty
            });
          }
          pendingEffSummary = null;
          hasLotChildren = false;
          currentGrade = label.toUpperCase();
          currentEffNum = null;
          continue;
        }

        // 효율 행 (예: 25.50, 25.8, 26.00, 25.80%)
        const effClean = label.replace('%', '').trim();
        if (/^\d{2}(\.\d+)?$/.test(effClean)) {
          if (pendingEffSummary && !hasLotChildren && pendingEffSummary.qty > 0) {
            pivotObjects.push({
              _isPivot: true,
              _pivotBlNo: foundBlNo,
              _pivotGrade: pendingEffSummary.grade,
              _pivotEffNum: pendingEffSummary.effNum,
              _pivotLot: 'SUMMARY',
              'Quality Inspection': pendingEffSummary.qty
            });
          }
          currentEffNum = parseFloat(effClean);
          hasLotChildren = false;
          pendingEffSummary = currentGrade && !isNaN(currentEffNum)
            ? { grade: currentGrade, effNum: currentEffNum, qty: qtyNum }
            : null;
          continue;
        }

        // 하위 로트 행 (예: G30-261124-2106)
        if (currentGrade && currentEffNum !== null && qtyNum > 0) {
          hasLotChildren = true;
          pivotObjects.push({
            _isPivot: true,
              _pivotBlNo: foundBlNo,
            _pivotGrade: currentGrade,
            _pivotEffNum: currentEffNum,
            _pivotLot: label,
            'Quality Inspection': qtyNum
          });
        }
      }

      if (pendingEffSummary && !hasLotChildren && pendingEffSummary.qty > 0) {
        pivotObjects.push({
          _isPivot: true,
              _pivotBlNo: foundBlNo,
          _pivotGrade: pendingEffSummary.grade,
          _pivotEffNum: pendingEffSummary.effNum,
          _pivotLot: 'SUMMARY',
          'Quality Inspection': pendingEffSummary.qty
        });
      }

      return pivotObjects;
    }
  };

  /**
   * 100% 오프라인 내장 엑셀(.xlsx) 내보내기 (무압축 STORE ZIP + XML 시트 생성)
   */
  const OfflineXlsxExporter = {
    crcTable: null,

    getCrcTable() {
      if (this.crcTable) return this.crcTable;
      const table = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
          c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c;
      }
      this.crcTable = table;
      return table;
    },

    crc32(uint8) {
      const table = this.getCrcTable();
      let crc = 0xffffffff;
      for (let i = 0; i < uint8.length; i++) {
        crc = table[(crc ^ uint8[i]) & 0xff] ^ (crc >>> 8);
      }
      return (crc ^ 0xffffffff) >>> 0;
    },

    escapeXml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },

    colName(idx) {
      let s = '';
      let n = idx + 1;
      while (n > 0) {
        const rem = (n - 1) % 26;
        s = String.fromCharCode(65 + rem) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    },

    buildSheetXml(rows2d) {
      const rowsXml = rows2d.map((row, rIdx) => {
        const cellsXml = row.map((val, cIdx) => {
          const ref = this.colName(cIdx) + (rIdx + 1);
          if (typeof val === 'number' && !isNaN(val)) {
            return '<c r="' + ref + '"><v>' + val + '</v></c>';
          }
          return '<c r="' + ref + '" t="inlineStr"><is><t>' + this.escapeXml(val) + '</t></is></c>';
        }).join('');
        return '<row r="' + (rIdx + 1) + '">' + cellsXml + '</row>';
      }).join('');

      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<sheetData>' + rowsXml + '</sheetData></worksheet>';
    },

    exportWorkbook(detailRows, summaryGroups, filename) {
      const detailSheetData = [
        ['NO', '투입여부', '구분', 'B/L No', '위치', '배치', '효율', '색상', '비율', '수량', '비고'],
        ...detailRows.map((r, idx) => [
          idx + 1,
          r.isUsed ? '투입완료' : '',
          r.status,
          r.blNo || '-',
          r.location,
          r.batch,
          r.efficiency,
          r.grade,
          r.mixRatio,
          r.qty,
          r.remark || ''
        ])
      ];

      const summarySheetData = [
        ['셀 위치', '효율', '색상', '배치 건수', 'Unrestricted 수량', 'Unrestricted PLT', 'Quality Inspection 수량', 'Quality Inspection PLT', '총 파렛트 수 (PLT)'],
        ...summaryGroups.map(g => [g.location, g.effText, g.grade, g.batchCount, g.unrestrictedQty, g.unresPallets, g.qualityQty, g.qualPallets, g.totalPallets])
      ];

      const files = {
        '[Content_Types].xml':
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
          '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
          '</Types>',
        '_rels/.rels':
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
          '</Relationships>',
        'xl/workbook.xml':
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          '<sheets>' +
          '<sheet name="파렛트단위_재고목록" sheetId="1" r:id="rId1"/>' +
          '<sheet name="셀위치_효율_색상_요약" sheetId="2" r:id="rId2"/>' +
          '</sheets></workbook>',
        'xl/_rels/workbook.xml.rels':
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
          '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>' +
          '</Relationships>',
        'xl/worksheets/sheet1.xml': this.buildSheetXml(detailSheetData),
        'xl/worksheets/sheet2.xml': this.buildSheetXml(summarySheetData)
      };

      const encoder = new TextEncoder();
      const localChunks = [];
      const centralChunks = [];
      let offset = 0;

      Object.keys(files).forEach(name => {
        const nameBytes = encoder.encode(name);
        const dataBytes = encoder.encode(files[name]);
        const crc = this.crc32(dataBytes);

        const localHeader = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(localHeader.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        localHeader.set(nameBytes, 30);

        const centralHeader = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(centralHeader.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        centralHeader.set(nameBytes, 46);

        localChunks.push(localHeader, dataBytes);
        centralChunks.push(centralHeader);
        offset += localHeader.length + dataBytes.length;
      });

      const cdSize = centralChunks.reduce((acc, c) => acc + c.length, 0);
      const eocd = new Uint8Array(22);
      const ev = new DataView(eocd.buffer);
      const count = Object.keys(files).length;
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(8, count, true);
      ev.setUint16(10, count, true);
      ev.setUint32(12, cdSize, true);
      ev.setUint32(16, offset, true);

      const blob = new Blob([...localChunks, ...centralChunks, eocd], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  /**
   * 메인 애플리케이션 컨트롤러 (독립 네임스페이스)
   */
  const CellPalletCalculator = {
    STORAGE_KEY: 'cell_pallet_calculator_backup_v1',

    state: {
      sapRecords: [],
      pivotRecords: [],
      rawRecords: [],
      summaryGroups: [],
      allPalletRows: [],
      displayedRows: [],
      checkedRowIds: {},
      expandedGroupKeys: {},
      remarksByRowId: {},
      sortKey: 'DEFAULT',
      sortDir: 'ASC'
    },

    SAMPLE_SAP_ROWS: [
      { 'Storage location': 'ORN2', 'Batch': '1202025.9L', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.9D', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.9B', 'Unrestricted': 0, 'Quality Inspection': 378000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.8L', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.8D', 'Unrestricted': 0, 'Quality Inspection': 126000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.8B', 'Unrestricted': 0, 'Quality Inspection': 504000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.7L', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.7B', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1202025.6B', 'Unrestricted': 0, 'Quality Inspection': 126000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'ORN2', 'Batch': '1112025.9B', 'Unrestricted': 120171, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-12' },
      { 'Storage location': 'ORN2', 'Batch': '1112025.8D', 'Unrestricted': 126000, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-12' },
      { 'Storage location': 'ORN2', 'Batch': '1111025.8D', 'Unrestricted': 56329, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-11' },
      { 'Storage location': 'ORN2', 'Batch': '1110025.9B', 'Unrestricted': 755700, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-10' },
      { 'Storage location': 'ORN2', 'Batch': '0904025.9B', 'Unrestricted': 125700, 'Quality Inspection': 0, 'Date of Manufacture': '2026-09-04' },
      { 'Storage location': 'LRN1', 'Batch': '1202026.0B', 'Unrestricted': 125700, 'Quality Inspection': 0, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.9L', 'Unrestricted': 0, 'Quality Inspection': 251700, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.9B', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.8L', 'Unrestricted': 0, 'Quality Inspection': 378000, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.8B', 'Unrestricted': 0, 'Quality Inspection': 629699, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.7B', 'Unrestricted': 0, 'Quality Inspection': 377700, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1202025.6L', 'Unrestricted': 0, 'Quality Inspection': 125700, 'Date of Manufacture': '2026-12-02' },
      { 'Storage location': 'LRN1', 'Batch': '1130026.0B', 'Unrestricted': 0, 'Quality Inspection': 125700, 'Date of Manufacture': '2026-11-30' },
      { 'Storage location': 'LRN1', 'Batch': '1130025.9B', 'Unrestricted': 0, 'Quality Inspection': 373800, 'Date of Manufacture': '2026-11-30' },
      { 'Storage location': 'LRN1', 'Batch': '1130025.8L', 'Unrestricted': 0, 'Quality Inspection': 252000, 'Date of Manufacture': '2026-11-30' },
      { 'Storage location': 'LRN1', 'Batch': '1130025.8B', 'Unrestricted': 0, 'Quality Inspection': 503699, 'Date of Manufacture': '2026-11-30' },
      { 'Storage location': 'LRN1', 'Batch': '1120025.9B', 'Unrestricted': 125700, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-20' },
      { 'Storage location': 'LRN1', 'Batch': '1119025.9L', 'Unrestricted': 125700, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-19' },
      { 'Storage location': 'LRN1', 'Batch': '1111025.8D', 'Unrestricted': 4135, 'Quality Inspection': 0, 'Date of Manufacture': '2026-11-11' }
    ],

    init(selector) {
      this.root = document.querySelector(selector || '#cellPalletModuleRoot');
      if (!this.root) return;
      this.cacheDom();
      this.bindEvents();
      if (!this.restoreFromAutoSave()) {
        this.loadSapRecords(this.SAMPLE_SAP_ROWS, '기본 샘플 데이터 (ORN2 / LRN1)');
      }
    },

    cacheDom() {
      const q = id => document.getElementById(id);
      this.dom = {
        btnToggleTheme: q('cpBtnToggleTheme'),
        btnBackupJson: q('cpBtnBackupJson'),
        btnRestoreJson: q('cpBtnRestoreJson'),
        restoreFileInput: q('cpRestoreFileInput'),
        btnLoadSample: q('cpBtnLoadSample'),
        btnCopyTable: q('cpBtnCopyTable'),
        btnCopyCellToQty: q('cpBtnCopyCellToQty'),
        btnExportListExcel: q('cpBtnExportListExcel'),
        btnExportExcel: q('cpBtnExportExcel'),
        btnShowEmbedGuide: q('cpBtnShowEmbedGuide'),

        sapStatusBadge: q('cpSapStatusBadge'),
        btnClearSapData: q('cpBtnClearSapData'),
        sapTabFile: q('cpSapTabFile'),
        sapTabPaste: q('cpSapTabPaste'),
        sapPanelFile: q('cpSapPanelFile'),
        sapPanelPaste: q('cpSapPanelPaste'),
        sapDropZone: q('cpSapDropZone'),
        sapFileInput: q('cpSapFileInput'),
        btnSapBrowse: q('cpBtnSapBrowse'),
        sapLoadedText: q('cpSapLoadedText'),
        sapPasteTextarea: q('cpSapPasteTextarea'),
        btnClearSapPaste: q('cpBtnClearSapPaste'),
        btnApplySapPaste: q('cpBtnApplySapPaste'),

        pivotStatusBadge: q('cpPivotStatusBadge'),
        btnClearPivotData: q('cpBtnClearPivotData'),
        virtualBlNo: q('cpVirtualBlNo'),
        virtualDate: q('cpVirtualDate'),
        pivotGroupCountBadge: q('cpPivotGroupCountBadge'),
        pivotTabGroups: q('cpPivotTabGroups'),
        pivotPanelGroups: q('cpPivotPanelGroups'),
        pivotGroupTbody: q('cpPivotGroupTbody'),
        pivotGroupSummaryText: q('cpPivotGroupSummaryText'),
        virtualLocation: q('cpVirtualLocation'),
        pivotTabPaste: q('cpPivotTabPaste'),
        pivotTabFile: q('cpPivotTabFile'),
        pivotPanelPaste: q('cpPivotPanelPaste'),
        pivotPanelFile: q('cpPivotPanelFile'),
        pivotPasteTextarea: q('cpPivotPasteTextarea'),
        btnClearPivotPaste: q('cpBtnClearPivotPaste'),
        btnApplyPivotPaste: q('cpBtnApplyPivotPaste'),
        pivotDropZone: q('cpPivotDropZone'),
        pivotFileInput: q('cpPivotFileInput'),
        btnPivotBrowse: q('cpBtnPivotBrowse'),
        pivotLoadedText: q('cpPivotLoadedText'),

        palletSize: q('cpPalletSize'),
        mixRatio: q('cpMixRatio'),
        sortSelect: q('cpSortSelect'),
        toggleSummary: q('cpToggleSummary'),
        btnResetSettings: q('cpBtnResetSettings'),

        kpiQualQty: q('cpKpiQualQty'),
        kpiQualSub: q('cpKpiQualSub'),
        kpiQualPlt: q('cpKpiQualPlt'),
        kpiQualPltSub: q('cpKpiQualPltSub'),
        kpiUnit: q('cpKpiUnit'),
        kpiGroup: q('cpKpiGroup'),
        kpiGroupSub: q('cpKpiGroupSub'),

        summarySection: q('cpSummarySection'),
        btnCollapseSummary: q('cpBtnCollapseSummary'),
        summaryTableWrap: q('cpSummaryTableWrap'),
        summaryTbody: q('cpSummaryTbody'),

        badgeFilteredPlt: q('cpBadgeFilteredPlt'),
        badgeFilteredQty: q('cpBadgeFilteredQty'),
        filterUsed: q('cpFilterUsed'),
        filterBlNo: q('cpFilterBlNo'),
        filterStatus: q('cpFilterStatus'),
        filterLocation: q('cpFilterLocation'),
        filterEfficiency: q('cpFilterEfficiency'),
        filterGrade: q('cpFilterGrade'),
        filterBatchSearch: q('cpFilterBatchSearch'),
        btnResetFilters: q('cpBtnResetFilters'),
        checkAllVisible: q('cpCheckAllVisible'),
        detailHeightPreset: q('cpDetailHeightPreset'),
        detailScrollBox: q('cpDetailScrollBox'),
        detailResizeHandle: q('cpDetailResizeHandle'),
        detailTable: q('cpDetailTable'),
        detailTbody: q('cpDetailTbody'),
        detailTfoot: q('cpDetailTfoot'),

        filterSummaryBar: q('cpFilterSummaryBar'),
        activeFilterTags: q('cpActiveFilterTags'),
        summaryMetricCount: q('cpSummaryMetricCount'),
        summaryMetricDone: q('cpSummaryMetricDone'),
        summaryMetricPlan: q('cpSummaryMetricPlan'),
        summaryMetricUnused: q('cpSummaryMetricUnused'),
        summaryMetricQty: q('cpSummaryMetricQty'),

        toast: q('cpToast'),
        modalBackdrop: q('cpModalBackdrop'),
        btnCloseModal: q('cpBtnCloseModal'),
        btnCopyEmbedSnippet: q('cpBtnCopyEmbedSnippet')
      };
    },

    bindEvents() {
      // 테마 전환 & 백업/복원 & 상단 액션
      this.dom.btnToggleTheme.addEventListener('click', () => this.toggleDarkMode());
      this.dom.btnBackupJson.addEventListener('click', () => this.exportBackupJson());
      this.dom.btnRestoreJson.addEventListener('click', () => this.dom.restoreFileInput.click());
      this.dom.restoreFileInput.addEventListener('change', async e => {
        if (e.target.files && e.target.files[0]) {
          await this.importBackupJson(e.target.files[0]);
          e.target.value = '';
        }
      });
      this.dom.btnLoadSample.addEventListener('click', () => {
        this.state.checkedRowIds = {};
        this.state.remarksByRowId = {};
        this.loadSapRecords(this.SAMPLE_SAP_ROWS, '기본 샘플 데이터 (ORN2 / LRN1)');
        this.showToast('기본 샘플 데이터(입고 완료)를 불러왔습니다.');
      });
      this.dom.btnCopyTable.addEventListener('click', () => this.copyCurrentDetailTable());
      this.dom.btnCopyCellToQty.addEventListener('click', () => this.copyCurrentDetailTable());
      this.dom.btnExportListExcel.addEventListener('click', () => this.exportToExcel());
      this.dom.btnExportExcel.addEventListener('click', () => this.exportToExcel());
      this.dom.btnShowEmbedGuide.addEventListener('click', () => this.dom.modalBackdrop.classList.add('cp-open'));
      this.dom.btnCloseModal.addEventListener('click', () => this.dom.modalBackdrop.classList.remove('cp-open'));
      this.dom.modalBackdrop.addEventListener('click', e => {
        if (e.target === this.dom.modalBackdrop) this.dom.modalBackdrop.classList.remove('cp-open');
      });
      this.dom.btnCopyEmbedSnippet.addEventListener('click', () => {
        const codeEl = this.dom.modalBackdrop.querySelector('.cp-code-box');
        this.copyTextToClipboard(codeEl ? codeEl.textContent : '', '삽입 가이드 코드가 클립보드에 복사되었습니다.');
      });

      // [1] 일반 재고 탭 및 파일/붙여넣기
      this.dom.sapTabFile.addEventListener('click', () => this.switchSapTab('FILE'));
      this.dom.sapTabPaste.addEventListener('click', () => this.switchSapTab('PASTE'));
      this.dom.btnSapBrowse.addEventListener('click', () => this.dom.sapFileInput.click());
      this.dom.sapDropZone.addEventListener('click', () => this.dom.sapFileInput.click());
      this.dom.sapDropZone.addEventListener('dragover', e => {
        e.preventDefault();
        this.dom.sapDropZone.classList.add('cp-dragover');
      });
      this.dom.sapDropZone.addEventListener('dragleave', () => this.dom.sapDropZone.classList.remove('cp-dragover'));
      this.dom.sapDropZone.addEventListener('drop', async e => {
        e.preventDefault();
        this.dom.sapDropZone.classList.remove('cp-dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          await this.handleSapFile(e.dataTransfer.files[0]);
        }
      });
      this.dom.sapFileInput.addEventListener('change', async e => {
        if (e.target.files && e.target.files[0]) {
          await this.handleSapFile(e.target.files[0]);
          e.target.value = '';
        }
      });
      this.dom.btnClearSapPaste.addEventListener('click', () => {
        this.dom.sapPasteTextarea.value = '';
      });
      this.dom.btnApplySapPaste.addEventListener('click', () => {
        const rows = OfflineSheetReader.parseTextOrHtml(this.dom.sapPasteTextarea.value);
        this.loadSapRecords(rows, '붙여넣기 일반 재고표');
      });
      this.dom.btnClearSapData.addEventListener('click', () => {
        this.state.sapRecords = [];
        this.dom.sapLoadedText.textContent = '등록된 일반 재고 데이터 없음';
        this.dom.sapStatusBadge.textContent = '0건';
        this.syncCombinedRecords();
        this.saveToAutoSave();
        this.showToast('일반 재고(입고 완료) 데이터가 초기화되었습니다.');
      });

      // [2] 피벗테이블 탭 및 붙여넣기/파일/그룹관리 실시간 갱신
      this.dom.pivotTabPaste.addEventListener('click', () => this.switchPivotTab('PASTE'));
      this.dom.pivotTabFile.addEventListener('click', () => this.switchPivotTab('FILE'));
      this.dom.pivotTabGroups.addEventListener('click', () => {
        this.switchPivotTab('GROUPS');
        this.renderPivotGroups();
      });

      this.dom.pivotGroupTbody.addEventListener('click', e => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const groupKey = btn.getAttribute('data-group-key');
        if (!groupKey) return;

        if (action === 'UPDATE_GROUP') {
          const tr = btn.closest('tr');
          const blInput = tr.querySelector('input[data-field="blNo"]');
          const locInput = tr.querySelector('input[data-field="location"]');
          const dateInput = tr.querySelector('input[data-field="mmdd"]');
          this.updatePivotGroup(
            groupKey,
            blInput ? blInput.value : '',
            locInput ? locInput.value : '',
            dateInput ? dateInput.value : ''
          );
        } else if (action === 'TOGGLE_DETAIL') {
          this.state.expandedGroupKeys[groupKey] = !this.state.expandedGroupKeys[groupKey];
          this.renderPivotGroups();
        } else if (action === 'DELETE_GROUP') {
          this.deletePivotGroup(groupKey);
        } else if (action === 'DELETE_ITEM') {
          const itemIdx = parseInt(btn.getAttribute('data-item-idx'), 10);
          if (!isNaN(itemIdx)) this.deletePivotItem(itemIdx);
        } else if (action === 'SAVE_ITEM') {
          const subTr = btn.closest('tr');
          const itemIdx = parseInt(btn.getAttribute('data-item-idx'), 10);
          const gradeInp = subTr.querySelector('input[data-sub="grade"]');
          const effInp = subTr.querySelector('input[data-sub="eff"]');
          const qtyInp = subTr.querySelector('input[data-sub="qty"]');
          if (!isNaN(itemIdx)) {
            this.updatePivotItem(
              itemIdx,
              gradeInp ? gradeInp.value : '',
              effInp ? effInp.value : '',
              qtyInp ? qtyInp.value : ''
            );
          }
        }
      });
      this.dom.btnClearPivotPaste.addEventListener('click', () => {
        this.dom.pivotPasteTextarea.value = '';
      });
      this.dom.btnApplyPivotPaste.addEventListener('click', () => {
        const rows = OfflineSheetReader.parseTextOrHtml(this.dom.pivotPasteTextarea.value);
        this.loadPivotRecords(rows, '붙여넣기 피벗테이블');
        this.dom.pivotPasteTextarea.value = '';
      });
      this.dom.btnPivotBrowse.addEventListener('click', () => this.dom.pivotFileInput.click());
      this.dom.pivotDropZone.addEventListener('click', () => this.dom.pivotFileInput.click());
      this.dom.pivotDropZone.addEventListener('dragover', e => {
        e.preventDefault();
        this.dom.pivotDropZone.classList.add('cp-dragover');
      });
      this.dom.pivotDropZone.addEventListener('dragleave', () => this.dom.pivotDropZone.classList.remove('cp-dragover'));
      this.dom.pivotDropZone.addEventListener('drop', async e => {
        e.preventDefault();
        this.dom.pivotDropZone.classList.remove('cp-dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          await this.handlePivotFile(e.dataTransfer.files[0]);
        }
      });
      this.dom.pivotFileInput.addEventListener('change', async e => {
        if (e.target.files && e.target.files[0]) {
          await this.handlePivotFile(e.target.files[0]);
          e.target.value = '';
        }
      });
      this.dom.btnClearPivotData.addEventListener('click', () => {
        this.state.pivotRecords = [];
        this.dom.pivotLoadedText.textContent = '등록된 피벗 데이터 없음';
        this.dom.pivotStatusBadge.textContent = '0건';
        this.state.expandedGroupKeys = {};
        this.syncCombinedRecords();
        this.saveToAutoSave();
        this.showToast('피벗(입고 예정) 누적 데이터가 모두 비워졌습니다.');
      });

      // [3] 공통 파렛트 계산 기준 설정
      this.dom.palletSize.addEventListener('input', () => {
        const rawNum = this.getPalletSizeNumber();
        this.dom.palletSize.value = rawNum > 0 ? rawNum.toLocaleString() : '';
        this.recalculate();
        this.saveToAutoSave();
      });
      this.dom.mixRatio.addEventListener('input', () => {
        this.recalculate();
        this.saveToAutoSave();
      });
      this.dom.sortSelect.addEventListener('change', () => {
        const val = this.dom.sortSelect.value;
        if (val === 'DEFAULT') {
          this.state.sortKey = 'DEFAULT';
          this.state.sortDir = 'ASC';
        } else {
          const parts = val.split('_');
          const dir = parts.pop();
          const mapKey = {
            STATUS: 'status',
            LOCATION: 'location',
            BATCH: 'batch',
            EFF: 'effNum',
            GRADE: 'grade',
            QTY: 'qty'
          };
          this.state.sortKey = mapKey[parts.join('_')] || 'DEFAULT';
          this.state.sortDir = dir === 'DESC' ? 'DESC' : 'ASC';
        }
        this.renderDetailTable();
      });

      this.dom.toggleSummary.addEventListener('change', () => {
        const show = this.dom.toggleSummary.value === 'SHOW';
        this.dom.summarySection.classList.toggle('cp-hidden', !show);
      });

      this.dom.btnCollapseSummary.addEventListener('click', () => {
        const isHidden = this.dom.summaryTableWrap.classList.toggle('cp-hidden');
        this.dom.btnCollapseSummary.textContent = isHidden ? '요약표 펼치기 ▼' : '요약표 접기 ▲';
      });

      this.dom.btnResetSettings.addEventListener('click', () => {
        this.dom.palletSize.value = '126,000';
        this.dom.mixRatio.value = '단독';
        this.dom.sortSelect.value = 'DEFAULT';
        this.dom.toggleSummary.value = 'SHOW';
        this.dom.summarySection.classList.remove('cp-hidden');
        this.dom.summaryTableWrap.classList.remove('cp-hidden');
        this.dom.btnCollapseSummary.textContent = '요약표 접기 ▲';
        this.state.sortKey = 'DEFAULT';
        this.state.sortDir = 'ASC';
        this.recalculate();
        this.saveToAutoSave();
        this.showToast('파렛트 계산 기준 및 정렬 설정이 초기화되었습니다.');
      });

      // [5] 목록 상/하 높이 드래그 조절 및 프리셋
      this.bindDetailResizeEvents();

      // [5] 필터, 투입완료 체크박스 및 테이블 헤더 정렬
      this.dom.filterUsed.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterBlNo.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterStatus.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterLocation.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterEfficiency.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterGrade.addEventListener('change', () => this.renderDetailTable());
      this.dom.filterBatchSearch.addEventListener('input', () => this.renderDetailTable());
      this.dom.btnResetFilters.addEventListener('click', () => {
        this.dom.filterUsed.value = 'ALL';
        this.dom.filterBlNo.value = 'ALL';
        this.dom.filterStatus.value = 'ALL';
        this.dom.filterLocation.value = 'ALL';
        this.dom.filterEfficiency.value = 'ALL';
        this.dom.filterGrade.value = 'ALL';
        this.dom.filterBatchSearch.value = '';
        this.renderDetailTable();
      });

      this.dom.checkAllVisible.addEventListener('change', () => {
        const checked = this.dom.checkAllVisible.checked;
        this.state.displayedRows.forEach(r => {
          if (checked) {
            this.state.checkedRowIds[r.rowId] = true;
          } else {
            delete this.state.checkedRowIds[r.rowId];
          }
        });
        this.renderDetailTable();
        this.saveToAutoSave();
      });

      this.dom.detailTbody.addEventListener('change', e => {
        const target = e.target;
        if (target && target.classList.contains('cp-row-checkbox')) {
          const rowId = target.getAttribute('data-row-id');
          if (!rowId) return;
          if (target.checked) {
            this.state.checkedRowIds[rowId] = true;
          } else {
            delete this.state.checkedRowIds[rowId];
          }
          this.renderDetailTable();
          this.saveToAutoSave();
        }
      });

      this.dom.detailTbody.addEventListener('input', e => {
        const target = e.target;
        if (target && target.classList.contains('cp-remark-input')) {
          const rowId = target.getAttribute('data-row-id');
          if (!rowId) return;
          const val = target.value;
          if (val) {
            this.state.remarksByRowId[rowId] = val;
          } else {
            delete this.state.remarksByRowId[rowId];
          }
          const rowObj = this.state.allPalletRows.find(r => r.rowId === rowId);
          if (rowObj) rowObj.remark = val;
          this.saveToAutoSave();
        }
      });

      this.dom.detailTable.querySelectorAll('th.cp-sortable').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.getAttribute('data-sort-key');
          if (!key) return;
          if (this.state.sortKey === key) {
            this.state.sortDir = this.state.sortDir === 'ASC' ? 'DESC' : 'ASC';
          } else {
            this.state.sortKey = key;
            this.state.sortDir = 'ASC';
          }
          this.renderDetailTable();
        });
      });
    },

    bindDetailResizeEvents() {
      const box = this.dom.detailScrollBox;
      const handle = this.dom.detailResizeHandle;
      const preset = this.dom.detailHeightPreset;
      if (!box || !handle || !preset) return;

      preset.addEventListener('change', () => {
        const val = preset.value;
        if (val === 'AUTO') {
          box.style.height = 'auto';
          box.style.maxHeight = 'none';
          box.style.overflowY = 'visible';
        } else {
          box.style.maxHeight = '2400px';
          box.style.overflowY = 'auto';
          box.style.height = val + 'px';
        }
      });

      let startY = 0;
      let startH = 0;
      let dragging = false;

      const onMove = clientY => {
        if (!dragging) return;
        const nextH = Math.max(220, Math.min(2400, startH + (clientY - startY)));
        box.style.maxHeight = '2400px';
        box.style.overflowY = 'auto';
        box.style.height = nextH + 'px';
      };

      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        handle.classList.remove('cp-resizing');
        document.body.style.cursor = '';
      };

      handle.addEventListener('mousedown', e => {
        e.preventDefault();
        dragging = true;
        startY = e.clientY;
        startH = box.getBoundingClientRect().height;
        handle.classList.add('cp-resizing');
        document.body.style.cursor = 'ns-resize';
      });
      window.addEventListener('mousemove', e => onMove(e.clientY));
      window.addEventListener('mouseup', stopDrag);

      handle.addEventListener('touchstart', e => {
        if (!e.touches || !e.touches[0]) return;
        dragging = true;
        startY = e.touches[0].clientY;
        startH = box.getBoundingClientRect().height;
        handle.classList.add('cp-resizing');
      }, { passive: true });
      window.addEventListener('touchmove', e => {
        if (dragging && e.touches && e.touches[0]) {
          onMove(e.touches[0].clientY);
        }
      }, { passive: true });
      window.addEventListener('touchend', stopDrag);
    },

    switchSapTab(mode) {
      const isFile = mode === 'FILE';
      this.dom.sapTabFile.classList.toggle('cp-active', isFile);
      this.dom.sapTabPaste.classList.toggle('cp-active', !isFile);
      this.dom.sapPanelFile.classList.toggle('cp-hidden', !isFile);
      this.dom.sapPanelPaste.classList.toggle('cp-hidden', isFile);
    },

    switchPivotTab(mode) {
      const isPaste = mode === 'PASTE';
      const isFile = mode === 'FILE';
      const isGroups = mode === 'GROUPS';
      this.dom.pivotTabPaste.classList.toggle('cp-active', isPaste);
      this.dom.pivotTabFile.classList.toggle('cp-active', isFile);
      this.dom.pivotTabGroups.classList.toggle('cp-active', isGroups);
      this.dom.pivotPanelPaste.classList.toggle('cp-hidden', !isPaste);
      this.dom.pivotPanelFile.classList.toggle('cp-hidden', !isFile);
      this.dom.pivotPanelGroups.classList.toggle('cp-hidden', !isGroups);
    },

    async handleSapFile(file) {
      try {
        const rows = await OfflineSheetReader.readFile(file);
        this.loadSapRecords(rows, file.name);
      } catch (err) {
        this.showToast('일반 재고 파일을 읽는 중 오류가 발생했습니다: ' + err.message);
      }
    },

    async handlePivotFile(file) {
      try {
        // 첨부파일명 앞 4자리 숫자(MMDD) 자동 추출 및 입력칸 반영
        const fileName = String(file.name || '').trim();
        const datePrefixMatch = fileName.match(/^(\d{4})/);
        if (datePrefixMatch && this.dom.virtualDate) {
          this.dom.virtualDate.value = datePrefixMatch[1];
        }

        // 파일명 내 B/L 번호 후보(영문+숫자 8자 이상) 추출
        const blInFileMatch = fileName.match(/([A-Z]{2,}[0-9]{4,}[A-Z0-9]*)/i);
        const fileBlHint = blInFileMatch ? blInFileMatch[1].toUpperCase() : '';

        const rows = await OfflineSheetReader.readFile(file);
        this.loadPivotRecords(rows, fileName, fileBlHint);
      } catch (err) {
        this.showToast('피벗 파일을 읽는 중 오류가 발생했습니다: ' + err.message);
      }
    },

    toNumber(val) {
      if (typeof val === 'number') return isNaN(val) ? 0 : val;
      const cleaned = String(val || '').replace(/[^0-9.-]/g, '');
      const num = Number(cleaned);
      return isNaN(num) ? 0 : num;
    },

    getPalletSizeNumber() {
      const n = this.toNumber(this.dom.palletSize.value);
      return n > 0 ? Math.floor(n) : 126000;
    },

    getMixRatioText() {
      const txt = String(this.dom.mixRatio.value || '').trim();
      return txt || '단독';
    },

    normalizeMmdd(rawVal, fallback = '1208') {
      const raw = String(rawVal || '').trim();
      const digits = raw.replace(/\D/g, '');
      if (digits.length >= 8) return digits.slice(4, 8);
      if (digits.length === 4) return digits;
      return fallback;
    },

    getVirtualMmdd() {
      return this.normalizeMmdd(this.dom.virtualDate ? this.dom.virtualDate.value : '', '1208');
    },

    getVirtualBlNoText() {
      return String(this.dom.virtualBlNo ? this.dom.virtualBlNo.value : '').trim().toUpperCase();
    },

    getVirtualLocationText() {
      const loc = String(this.dom.virtualLocation.value || '').trim().toUpperCase();
      return loc || 'LRN1';
    },

    buildVirtualBatchString(mmdd, effNum, grade) {
      const effFixed = Number(effNum).toFixed(1);
      return mmdd + '0' + effFixed + String(grade || '').toUpperCase();
    },

    parseBatchCode(batchStr) {
      const clean = String(batchStr || '').trim();
      const match = clean.match(/^(\d{4})\d(\d{2}\.\d+)([A-Za-z]+)$/);
      if (match) {
        const mmdd = match[1];
        const effNum = parseFloat(match[2]);
        const grade = match[3].toUpperCase();
        return {
          mmdd,
          effNum,
          effText: effNum.toFixed(2) + '%',
          grade
        };
      }
      const effMatch = clean.match(/(\d{2}\.\d+)/);
      const gradeMatch = clean.match(/([A-Za-z]+)$/);
      const effNum = effMatch ? parseFloat(effMatch[1]) : 0;
      return {
        mmdd: clean.slice(0, 4),
        effNum,
        effText: effNum.toFixed(2) + '%',
        grade: gradeMatch ? gradeMatch[1].toUpperCase() : '-'
      };
    },

    refreshVirtualBatchProperties() {
      if (this.state.pivotRecords.length === 0) return;
      const mmdd = this.getVirtualMmdd();
      const vLoc = this.getVirtualLocationText();
      this.state.pivotRecords.forEach(r => {
        r.mmdd = mmdd;
        r.location = vLoc;
        r.batch = this.buildVirtualBatchString(mmdd, r.effNum, r.grade);
      });
      this.syncCombinedRecords();
    },

    /**
     * [1] 일반 재고 데이터 로드 -> Unrestricted / Quality Inspection 각각 추출 ('입고 완료')
     */
    loadSapRecords(rows, sourceLabel) {
      const parsed = [];
      for (let i = 0; i < (rows || []).length; i++) {
        const row = rows[i];
        if (!row || row._isPivot) continue;
        const batch = String(row['Batch'] || '').trim();
        if (!batch) continue;
        const unrestricted = this.toNumber(row['Unrestricted']);
        const quality = this.toNumber(row['Quality Inspection']);
        if (unrestricted <= 0 && quality <= 0) continue;

        const loc = String(row['Storage location'] || 'UNKNOWN').trim().toUpperCase();
        const info = this.parseBatchCode(batch);
        parsed.push({
          status: '입고 완료',
          isPivot: false,
          location: loc,
          batch: batch,
          mmdd: info.mmdd,
          mfgDate: String(row['Date of Manufacture'] || '').trim(),
          effNum: info.effNum,
          effText: info.effText,
          grade: info.grade,
          unrestricted: unrestricted,
          quality: quality
        });
      }

      if (parsed.length === 0) {
        this.showToast('유효한 재고(Unrestricted 또는 Quality Inspection > 0) 데이터가 없습니다.');
        return;
      }

      this.state.sapRecords = parsed;
      this.dom.sapLoadedText.textContent = sourceLabel + ' (' + parsed.length + '건)';
      this.dom.sapStatusBadge.textContent = '입고 완료 ' + parsed.length + '건';
      this.syncCombinedRecords();
    },

    /**
     * [2] 피벗테이블 데이터 로드 -> B/L No 자동인식, 동일 B/L+로트+효율+색상+수량 중복 업데이트 및 신규 누적 추가 ('입고 예정')
     */
    loadPivotRecords(rows, sourceLabel, fileBlHint = '') {
      const mmdd = this.getVirtualMmdd();
      const vLoc = this.getVirtualLocationText();

      // 피벗 본문에서 추출된 B/L No -> 파일명 B/L 힌트 -> 상단 입력칸 B/L No 순으로 결정
      const parsedBl = (rows || []).map(r => r && r._pivotBlNo).find(v => v && String(v).trim() !== '');
      const resolvedBlNo = String(parsedBl || fileBlHint || this.getVirtualBlNoText() || '-').trim().toUpperCase();

      if (resolvedBlNo && resolvedBlNo !== '-' && this.dom.virtualBlNo) {
        this.dom.virtualBlNo.value = resolvedBlNo;
      }

      const incoming = [];
      for (let i = 0; i < (rows || []).length; i++) {
        const row = rows[i];
        if (!row || !row._isPivot) continue;

        const quality = this.toNumber(row['Quality Inspection']);
        if (quality <= 0) continue;

        const effNum = Number(row._pivotEffNum);
        const grade = String(row._pivotGrade || '').toUpperCase();
        const lotKey = String(row._pivotLot || '').trim();
        const virtualBatch = this.buildVirtualBatchString(mmdd, effNum, grade);
        const itemKey = resolvedBlNo + '||' + lotKey + '||' + effNum.toFixed(2) + '||' + grade + '||' + quality;

        incoming.push({
          status: '입고 예정',
          isPivot: true,
          blNo: resolvedBlNo,
          itemKey: itemKey,
          lotKey: lotKey,
          location: vLoc,
          batch: virtualBatch,
          mmdd: mmdd,
          mfgDate: '',
          effNum: effNum,
          effText: effNum.toFixed(2) + '%',
          grade: grade,
          unrestricted: 0,
          quality: quality
        });
      }

      if (incoming.length === 0) {
        this.showToast('인식된 피벗테이블 데이터가 없습니다. 행 레이블(색상→효율→로트)과 수량 열을 포함해 주세요.');
        return;
      }

      const existingMap = new Map();
      this.state.pivotRecords.forEach((rec, idx) => {
        existingMap.set(rec.itemKey, idx);
      });

      let addedCount = 0;
      let updatedCount = 0;

      incoming.forEach(item => {
        if (existingMap.has(item.itemKey)) {
          const targetIdx = existingMap.get(item.itemKey);
          this.state.pivotRecords[targetIdx].blNo = item.blNo;
          this.state.pivotRecords[targetIdx].location = item.location;
          this.state.pivotRecords[targetIdx].batch = item.batch;
          this.state.pivotRecords[targetIdx].mmdd = item.mmdd;
          updatedCount++;
        } else {
          this.state.pivotRecords.push(item);
          existingMap.set(item.itemKey, this.state.pivotRecords.length - 1);
          addedCount++;
        }
      });

      const totalCount = this.state.pivotRecords.length;
      this.dom.pivotLoadedText.textContent = sourceLabel + ' [' + resolvedBlNo + ' / ' + vLoc + ' / ' + mmdd + '] (누적 ' + totalCount + '건)';
      this.dom.pivotStatusBadge.textContent = '입고 예정 ' + totalCount + '건';
      this.syncCombinedRecords();
      this.saveToAutoSave();

      if (addedCount > 0 && updatedCount > 0) {
        this.showToast('신규 ' + addedCount + '건 추가, 중복 ' + updatedCount + '건은 [' + resolvedBlNo + ' / ' + vLoc + ' / ' + mmdd + ']로 업데이트되었습니다.');
      } else if (updatedCount > 0) {
        this.showToast('중복 피벗 ' + updatedCount + '건이 최신 [' + resolvedBlNo + ' / ' + vLoc + ' / ' + mmdd + '] 기준으로 업데이트되었습니다.');
      } else {
        this.showToast('[' + resolvedBlNo + ' / ' + vLoc + ' / ' + mmdd + '] 기준 가상 배치 ' + addedCount + '건이 등록되었습니다.');
      }
    },

    /**
     * 피벗 레코드 정규화 (구버전 저장 데이터 호환 및 그룹 키 산출)
     */
    getNormalizedPivotMeta(rec) {
      const blNo = String(rec.blNo || rec._pivotBlNo || '-').trim().toUpperCase() || '-';
      const location = String(rec.location || 'LRN1').trim().toUpperCase() || 'LRN1';
      const mmdd = this.normalizeMmdd(
        rec.mmdd || (rec.batch ? String(rec.batch).slice(0, 4) : ''),
        '1208'
      );
      const groupKey = blNo + '||' + location + '||' + mmdd;
      return { blNo, location, mmdd, groupKey };
    },

    /**
     * 등록 그룹 확인·수정 테이블 렌더링
     */
    renderPivotGroups() {
      const records = this.state.pivotRecords || [];
      const groupMap = new Map();

      records.forEach((rec, idx) => {
        const meta = this.getNormalizedPivotMeta(rec);
        rec.blNo = meta.blNo;
        rec.location = meta.location;
        rec.mmdd = meta.mmdd;

        if (!groupMap.has(meta.groupKey)) {
          groupMap.set(meta.groupKey, {
            groupKey: meta.groupKey,
            blNo: meta.blNo,
            location: meta.location,
            mmdd: meta.mmdd,
            items: [],
            totalQty: 0
          });
        }
        const grp = groupMap.get(meta.groupKey);
        grp.items.push({ rec, idx });
        grp.totalQty += (rec.quality || 0);
      });

      const groups = Array.from(groupMap.values());
      if (this.dom.pivotGroupCountBadge) {
        this.dom.pivotGroupCountBadge.textContent = groups.length;
      }
      if (this.dom.pivotGroupSummaryText) {
        this.dom.pivotGroupSummaryText.textContent = '총 ' + groups.length + '개 그룹 / ' + records.length + '건';
      }

      if (!this.dom.pivotGroupTbody) return;

      if (groups.length === 0) {
        this.dom.pivotGroupTbody.innerHTML = '<tr><td colspan="6" style="padding:18px; color:#64748b;">등록된 입고 예정(피벗) 그룹이 없습니다.</td></tr>';
        return;
      }

      const escAttr = str => String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      this.dom.pivotGroupTbody.innerHTML = groups.map(g => {
        const isExpanded = !!this.state.expandedGroupKeys[g.groupKey];
        const safeKey = escAttr(g.groupKey);
        let html =
          '<tr>' +
            '<td><input type="text" class="cp-group-input cp-font-mono cp-text-blue" data-field="blNo" value="' + escAttr(g.blNo === '-' ? '' : g.blNo) + '" placeholder="B/L No" style="width:132px;" /></td>' +
            '<td><input type="text" class="cp-group-input" data-field="location" value="' + escAttr(g.location) + '" style="width:68px;" /></td>' +
            '<td><input type="text" class="cp-group-input cp-font-mono" data-field="mmdd" maxlength="10" value="' + escAttr(g.mmdd) + '" style="width:74px; color:#d97706;" /></td>' +
            '<td class="cp-font-bold">' + g.items.length + '건</td>' +
            '<td class="cp-text-right cp-font-bold cp-text-emerald">' + g.totalQty.toLocaleString() + '</td>' +
            '<td>' +
              '<div style="display:inline-flex; gap:4px;">' +
                '<button type="button" class="cp-btn" data-action="UPDATE_GROUP" data-group-key="' + safeKey + '" style="padding:3px 8px; font-size:11px; background:#d97706; color:#fff; border-color:#b45309;">변경</button>' +
                '<button type="button" class="cp-btn" data-action="TOGGLE_DETAIL" data-group-key="' + safeKey + '" style="padding:3px 8px; font-size:11px;">' + (isExpanded ? '접기▲' : '상세▼') + '</button>' +
                '<button type="button" class="cp-btn" data-action="DELETE_GROUP" data-group-key="' + safeKey + '" style="padding:3px 8px; font-size:11px; color:#ef4444;">삭제</button>' +
              '</div>' +
            '</td>' +
          '</tr>';

        if (isExpanded) {
          const subRows = g.items.map(({ rec, idx }) =>
            '<tr>' +
              '<td class="cp-font-mono">' + escAttr(rec.lotKey || '-') + '</td>' +
              '<td><input type="text" class="cp-group-input" data-sub="grade" value="' + escAttr(rec.grade) + '" style="width:42px; height:22px; font-size:11px;" /></td>' +
              '<td><input type="text" class="cp-group-input" data-sub="eff" value="' + Number(rec.effNum).toFixed(2) + '" style="width:58px; height:22px; font-size:11px;" /></td>' +
              '<td class="cp-font-mono">' + escAttr(rec.batch) + '</td>' +
              '<td><input type="text" class="cp-group-input cp-text-right" data-sub="qty" value="' + (rec.quality || 0) + '" style="width:84px; height:22px; font-size:11px;" /></td>' +
              '<td>' +
                '<button type="button" class="cp-btn" data-action="SAVE_ITEM" data-group-key="' + safeKey + '" data-item-idx="' + idx + '" style="padding:2px 6px; font-size:10.5px;">수정</button> ' +
                '<button type="button" class="cp-btn" data-action="DELETE_ITEM" data-group-key="' + safeKey + '" data-item-idx="' + idx + '" style="padding:2px 6px; font-size:10.5px; color:#ef4444;">행삭제</button>' +
              '</td>' +
            '</tr>'
          ).join('');

          html +=
            '<tr class="cp-group-detail-row">' +
              '<td colspan="6">' +
                '<table class="cp-mini-table">' +
                  '<thead><tr><th>로트번호</th><th>색상</th><th>효율(%)</th><th>생성 가상배치</th><th>수량(PCS)</th><th>개별 관리</th></tr></thead>' +
                  '<tbody>' + subRows + '</tbody>' +
                '</table>' +
              '</td>' +
            '</tr>';
        }
        return html;
      }).join('');
    },

    /**
     * 그룹 단위로 B/L No, 셀 위치, 가상 날짜 일괄 변경 (체크/비고 상태 보존)
     */
    updatePivotGroup(oldGroupKey, newBlRaw, newLocRaw, newDateRaw) {
      const nextBl = String(newBlRaw || '').trim().toUpperCase() || '-';
      const nextLoc = String(newLocRaw || '').trim().toUpperCase() || 'LRN1';
      const nextMmdd = this.normalizeMmdd(newDateRaw, '');

      if (!nextMmdd || nextMmdd.length !== 4) {
        this.showToast('가상 날짜는 4자리 숫자(MMDD, 예: 1212)로 입력해 주세요.');
        return;
      }

      let changedCount = 0;
      this.state.pivotRecords.forEach(rec => {
        const meta = this.getNormalizedPivotMeta(rec);
        if (meta.groupKey === oldGroupKey) {
          rec.blNo = nextBl;
          rec.location = nextLoc;
          rec.mmdd = nextMmdd;
          rec.batch = this.buildVirtualBatchString(nextMmdd, rec.effNum, rec.grade);
          rec.itemKey = nextBl + '||' + (rec.lotKey || '') + '||' + Number(rec.effNum).toFixed(2) + '||' + rec.grade + '||' + (rec.quality || 0);
          changedCount++;
        }
      });

      if (changedCount === 0) {
        this.showToast('변경할 그룹 데이터를 찾지 못했습니다.');
        return;
      }

      const newGroupKey = nextBl + '||' + nextLoc + '||' + nextMmdd;
      if (this.state.expandedGroupKeys[oldGroupKey]) {
        delete this.state.expandedGroupKeys[oldGroupKey];
        this.state.expandedGroupKeys[newGroupKey] = true;
      }

      this.syncCombinedRecords();
      this.saveToAutoSave();
      this.showToast('[' + nextBl + ' / ' + nextLoc + ' / ' + nextMmdd + '] 그룹(' + changedCount + '건)의 가상 배치가 업데이트되었습니다.');
    },

    updatePivotItem(itemIdx, newGradeRaw, newEffRaw, newQtyRaw) {
      const rec = this.state.pivotRecords[itemIdx];
      if (!rec) return;
      const grade = String(newGradeRaw || rec.grade).trim().toUpperCase() || rec.grade;
      const effNum = parseFloat(String(newEffRaw || '').replace(/[^0-9.]/g, ''));
      const qty = this.toNumber(newQtyRaw);

      if (isNaN(effNum) || effNum <= 0 || qty <= 0) {
        this.showToast('효율과 수량을 올바르게 입력해 주세요.');
        return;
      }

      const meta = this.getNormalizedPivotMeta(rec);
      rec.grade = grade;
      rec.effNum = effNum;
      rec.effText = effNum.toFixed(2) + '%';
      rec.quality = qty;
      rec.batch = this.buildVirtualBatchString(meta.mmdd, effNum, grade);
      rec.itemKey = meta.blNo + '||' + (rec.lotKey || '') + '||' + effNum.toFixed(2) + '||' + grade + '||' + qty;

      this.syncCombinedRecords();
      this.saveToAutoSave();
      this.showToast('개별 항목(' + rec.batch + ')이 수정되었습니다.');
    },

    deletePivotGroup(groupKey) {
      const before = this.state.pivotRecords.length;
      this.state.pivotRecords = this.state.pivotRecords.filter(rec => this.getNormalizedPivotMeta(rec).groupKey !== groupKey);
      const removed = before - this.state.pivotRecords.length;
      delete this.state.expandedGroupKeys[groupKey];

      this.dom.pivotStatusBadge.textContent = this.state.pivotRecords.length > 0 ? ('입고 예정 ' + this.state.pivotRecords.length + '건') : '0건';
      this.dom.pivotLoadedText.textContent = this.state.pivotRecords.length > 0 ? ('피벗 누적 (' + this.state.pivotRecords.length + '건)') : '등록된 피벗 데이터 없음';
      this.syncCombinedRecords();
      this.saveToAutoSave();
      this.showToast('선택한 그룹(' + removed + '건)이 삭제되었습니다.');
    },

    deletePivotItem(itemIdx) {
      if (itemIdx < 0 || itemIdx >= this.state.pivotRecords.length) return;
      this.state.pivotRecords.splice(itemIdx, 1);
      this.dom.pivotStatusBadge.textContent = this.state.pivotRecords.length > 0 ? ('입고 예정 ' + this.state.pivotRecords.length + '건') : '0건';
      this.dom.pivotLoadedText.textContent = this.state.pivotRecords.length > 0 ? ('피벗 누적 (' + this.state.pivotRecords.length + '건)') : '등록된 피벗 데이터 없음';
      this.syncCombinedRecords();
      this.saveToAutoSave();
      this.showToast('선택한 피벗 항목 1건이 삭제되었습니다.');
    },

    syncCombinedRecords() {
      this.state.rawRecords = [...this.state.sapRecords, ...this.state.pivotRecords];
      this.renderPivotGroups();
      this.updateFilterDropdowns();
      this.recalculate();
    },

    updateFilterDropdowns() {
      const records = this.state.rawRecords;
      const prevBl = this.dom.filterBlNo ? this.dom.filterBlNo.value : 'ALL';
      const prevLoc = this.dom.filterLocation.value;
      const prevEff = this.dom.filterEfficiency.value;
      const prevGrade = this.dom.filterGrade.value;

      const blNos = Array.from(new Set(records.map(r => r.blNo).filter(v => v && v !== '-'))).sort();
      const locations = Array.from(new Set(records.map(r => r.location))).sort();
      const efficiencies = Array.from(new Set(records.map(r => r.effText))).sort((a, b) => parseFloat(b) - parseFloat(a));
      const grades = Array.from(new Set(records.map(r => r.grade))).sort();

      if (this.dom.filterBlNo) {
        this.dom.filterBlNo.innerHTML = '<option value="ALL">B/L No: 전체</option>' +
          blNos.map(bl => '<option value="' + escapeCellHtml(bl) + '">B/L No: ' + escapeCellHtml(bl) + '</option>').join('');
        if (blNos.includes(prevBl)) this.dom.filterBlNo.value = prevBl;
      }
      this.dom.filterLocation.innerHTML = '<option value="ALL">셀 위치: 전체</option>' +
        locations.map(loc => '<option value="' + escapeCellHtml(loc) + '">셀 위치: ' + escapeCellHtml(loc) + '</option>').join('');

      this.dom.filterEfficiency.innerHTML = '<option value="ALL">효율: 전체</option>' +
        efficiencies.map(eff => '<option value="' + escapeCellHtml(eff) + '">효율: ' + escapeCellHtml(eff) + '</option>').join('');

      this.dom.filterGrade.innerHTML = '<option value="ALL">색상: 전체</option>' +
        grades.map(gr => '<option value="' + escapeCellHtml(gr) + '">색상: ' + escapeCellHtml(gr) + '</option>').join('');

      if (locations.includes(prevLoc)) this.dom.filterLocation.value = prevLoc;
      if (efficiencies.includes(prevEff)) this.dom.filterEfficiency.value = prevEff;
      if (grades.includes(prevGrade)) this.dom.filterGrade.value = prevGrade;
    },

    recalculate() {
      const records = this.state.rawRecords;
      const palletSize = this.getPalletSizeNumber();
      const mixRatio = this.getMixRatioText();

      // 셀위치 · 효율 · 색상별 요약 집계 (Unrestricted / Quality Inspection 각각 분리 집계)
      const groupMap = new Map();
      records.forEach(r => {
        const key = r.location + '||' + r.effText + '||' + r.grade;
        if (!groupMap.has(key)) {
          groupMap.set(key, {
            location: r.location,
            effNum: r.effNum,
            effText: r.effText,
            grade: r.grade,
            batchCount: 0,
            unrestrictedQty: 0,
            qualityQty: 0
          });
        }
        const g = groupMap.get(key);
        g.batchCount += 1;
        g.unrestrictedQty += (r.unrestricted || 0);
        g.qualityQty += (r.quality || 0);
      });

      this.state.summaryGroups = Array.from(groupMap.values())
        .sort((a, b) => {
          if (a.location !== b.location) return a.location.localeCompare(b.location);
          if (b.effNum !== a.effNum) return b.effNum - a.effNum;
          return a.grade.localeCompare(b.grade);
        })
        .map(g => {
          const unresFull = Math.floor(g.unrestrictedQty / palletSize);
          const unresRem = g.unrestrictedQty % palletSize;
          const unresPallets = unresFull + (unresRem > 0 ? 1 : 0);

          const qualFull = Math.floor(g.qualityQty / palletSize);
          const qualRem = g.qualityQty % palletSize;
          const qualPallets = qualFull + (qualRem > 0 ? 1 : 0);

          const totalPallets = unresPallets + qualPallets;
          return Object.assign(g, {
            unresFull, unresRem, unresPallets,
            qualFull, qualRem, qualPallets,
            totalPallets
          });
        });

      // Unrestricted와 Quality Inspection을 합산하지 않고 각각 1파렛트 기준 수량 단위로 분할하여 행 생성
      const palletRows = [];
      let seqIdx = 0;

      records.forEach((rec, recIdx) => {
        const baseKey = (rec.isPivot ? ('PIVOT_' + (rec.lotKey || recIdx) + '_' + Number(rec.effNum).toFixed(2) + '_' + rec.grade) : ('SAP_' + rec.location + '_' + rec.batch + '_' + recIdx));
        const pushSplitRows = (stockType, stockQty) => {
          let remaining = stockQty;
          let splitSeq = 0;
          while (remaining > 0) {
            const qty = Math.min(palletSize, remaining);
            const rowId = baseKey + '__' + stockType + '__' + (splitSeq++);
            palletRows.push({
              rowId: rowId,
              origIndex: seqIdx++,
              status: rec.status || (rec.isPivot ? '입고 예정' : '입고 완료'),
              blNo: rec.blNo || '-',
              location: rec.location,
              batch: rec.batch,
              mmdd: rec.mmdd,
              mfgDate: rec.mfgDate,
              effNum: rec.effNum,
              efficiency: rec.effText,
              grade: rec.grade,
              mixRatio: mixRatio,
              qty: qty,
              remark: this.state.remarksByRowId[rowId] || '',
              isRemainder: qty < palletSize,
              isUsed: !!this.state.checkedRowIds[rowId]
            });
            remaining -= qty;
          }
        };

        if ((rec.unrestricted || 0) > 0) pushSplitRows('UNRES', rec.unrestricted);
        if ((rec.quality || 0) > 0) pushSplitRows('QUAL', rec.quality);
      });

      this.state.allPalletRows = palletRows;
      this.renderSummaryTable();
      this.renderDetailTable();
    },

    renderSummaryTable() {
      const groups = this.state.summaryGroups;
      const palletSize = this.getPalletSizeNumber();

      if (groups.length === 0) {
        this.dom.summaryTbody.innerHTML = '<tr><td colspan="9" class="cp-text-center" style="padding:20px; color:#64748b;">재고(Unrestricted / Quality Inspection) 데이터가 없습니다.</td></tr>';
        this.dom.kpiQualQty.textContent = '0 PCS';
        this.dom.kpiQualSub.textContent = 'Unrestricted 0 + Quality 0';
        this.dom.kpiQualPlt.textContent = '0 PLT';
        this.dom.kpiQualPltSub.textContent = 'Unrestricted 0 PLT + Quality 0 PLT';
        this.dom.kpiUnit.textContent = palletSize.toLocaleString() + ' PCS';
        this.dom.kpiGroup.textContent = '0 개 그룹';
        return;
      }

      let totalBatch = 0;
      let totalUnresQty = 0;
      let totalUnresPlt = 0;
      let totalQualQty = 0;
      let totalQualPlt = 0;
      let grandTotalPlt = 0;

      const rowsHtml = groups.map((g, idx) => {
        totalBatch += g.batchCount;
        totalUnresQty += g.unrestrictedQty;
        totalUnresPlt += g.unresPallets;
        totalQualQty += g.qualityQty;
        totalQualPlt += g.qualPallets;
        grandTotalPlt += g.totalPallets;

        const stripe = idx % 2 === 0 ? 'cp-row-odd' : 'cp-row-even';
        return (
          '<tr class="' + stripe + '">' +
            '<td class="cp-text-center cp-font-bold">' + escapeCellHtml(g.location) + '</td>' +
            '<td class="cp-text-center">' + escapeCellHtml(g.effText) + '</td>' +
            '<td class="cp-text-center cp-font-bold">' + escapeCellHtml(g.grade) + '</td>' +
            '<td class="cp-text-center">' + g.batchCount.toLocaleString() + '</td>' +
            '<td class="cp-text-right cp-font-bold cp-text-blue">' + g.unrestrictedQty.toLocaleString() + '</td>' +
            '<td class="cp-text-right cp-text-blue">' + g.unresPallets.toLocaleString() + ' PLT</td>' +
            '<td class="cp-text-right cp-font-bold cp-text-emerald">' + g.qualityQty.toLocaleString() + '</td>' +
            '<td class="cp-text-right cp-text-emerald">' + g.qualPallets.toLocaleString() + ' PLT</td>' +
            '<td class="cp-text-right cp-font-bold">' + g.totalPallets.toLocaleString() + ' PLT</td>' +
          '</tr>'
        );
      }).join('');

      const totalHtml =
        '<tr class="cp-summary-total">' +
          '<td colspan="3" class="cp-text-center">전체 합계 (Unrestricted + Quality Inspection 각각 집계)</td>' +
          '<td class="cp-text-center">' + totalBatch.toLocaleString() + '</td>' +
          '<td class="cp-text-right cp-text-blue">' + totalUnresQty.toLocaleString() + '</td>' +
          '<td class="cp-text-right cp-text-blue">' + totalUnresPlt.toLocaleString() + ' PLT</td>' +
          '<td class="cp-text-right cp-text-emerald">' + totalQualQty.toLocaleString() + '</td>' +
          '<td class="cp-text-right cp-text-emerald">' + totalQualPlt.toLocaleString() + ' PLT</td>' +
          '<td class="cp-text-right">' + grandTotalPlt.toLocaleString() + ' PLT</td>' +
        '</tr>';

      this.dom.summaryTbody.innerHTML = rowsHtml + totalHtml;

      // 상단 KPI 갱신
      const locCount = new Set(groups.map(g => g.location)).size;
      const grandQty = totalUnresQty + totalQualQty;
      this.dom.kpiQualQty.textContent = grandQty.toLocaleString() + ' PCS';
      this.dom.kpiQualSub.textContent = 'Unrestricted ' + totalUnresQty.toLocaleString() + ' + Quality ' + totalQualQty.toLocaleString();
      this.dom.kpiQualPlt.textContent = grandTotalPlt.toLocaleString() + ' PLT';
      this.dom.kpiQualPltSub.textContent = 'Unrestricted ' + totalUnresPlt.toLocaleString() + ' PLT + Quality ' + totalQualPlt.toLocaleString() + ' PLT';
      this.dom.kpiUnit.textContent = palletSize.toLocaleString() + ' PCS';
      this.dom.kpiGroup.textContent = groups.length.toLocaleString() + ' 개 그룹';
      this.dom.kpiGroupSub.textContent = '셀 위치 ' + locCount + '곳 (' + Array.from(new Set(groups.map(g => g.location))).join(', ') + ')';
    },

    updateSortIcons() {
      const keys = ['status', 'blNo', 'location', 'batch', 'effNum', 'grade', 'mixRatio', 'qty', 'remark'];
      keys.forEach(k => {
        const iconEl = document.getElementById('cpSortIcon_' + k);
        if (!iconEl) return;
        if (this.state.sortKey === k) {
          iconEl.textContent = this.state.sortDir === 'ASC' ? '▲' : '▼';
        } else {
          iconEl.textContent = '';
        }
      });
    },

    renderDetailTable() {
      const usedFilter = this.dom.filterUsed.value;
      const blFilter = this.dom.filterBlNo ? this.dom.filterBlNo.value : 'ALL';
      const statusFilter = this.dom.filterStatus.value;
      const locFilter = this.dom.filterLocation.value;
      const effFilter = this.dom.filterEfficiency.value;
      const gradeFilter = this.dom.filterGrade.value;
      const searchVal = String(this.dom.filterBatchSearch.value || '').trim().toLowerCase();

      // 최신 체크 상태 및 비고 반영
      this.state.allPalletRows.forEach(r => {
        r.isUsed = !!this.state.checkedRowIds[r.rowId];
        r.remark = this.state.remarksByRowId[r.rowId] || '';
      });

      // 1) 필터 적용
      const filtered = this.state.allPalletRows.filter(r => {
        if (usedFilter === 'UNUSED' && r.isUsed) return false;
        if (usedFilter === 'USED' && !r.isUsed) return false;
        if (blFilter !== 'ALL' && (r.blNo || '-') !== blFilter) return false;
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (locFilter !== 'ALL' && r.location !== locFilter) return false;
        if (effFilter !== 'ALL' && r.efficiency !== effFilter) return false;
        if (gradeFilter !== 'ALL' && r.grade !== gradeFilter) return false;
        if (searchVal && !r.batch.toLowerCase().includes(searchVal) && !(r.blNo || '').toLowerCase().includes(searchVal) && !(r.remark || '').toLowerCase().includes(searchVal)) return false;
        return true;
      });

      // 2) 정렬 적용
      const sortKey = this.state.sortKey;
      const dirMult = this.state.sortDir === 'DESC' ? -1 : 1;

      const sorted = filtered.slice().sort((a, b) => {
        if (sortKey === 'DEFAULT') {
          return a.origIndex - b.origIndex;
        }
        let cmp = 0;
        if (sortKey === 'status') {
          cmp = a.status.localeCompare(b.status);
        } else if (sortKey === 'blNo') {
          cmp = (a.blNo || '-').localeCompare(b.blNo || '-');
        } else if (sortKey === 'location') {
          cmp = a.location.localeCompare(b.location);
        } else if (sortKey === 'batch') {
          cmp = a.batch.localeCompare(b.batch);
        } else if (sortKey === 'effNum') {
          cmp = a.effNum - b.effNum;
        } else if (sortKey === 'grade') {
          cmp = a.grade.localeCompare(b.grade);
        } else if (sortKey === 'mixRatio') {
          cmp = a.mixRatio.localeCompare(b.mixRatio);
        } else if (sortKey === 'qty') {
          cmp = a.qty - b.qty;
        } else if (sortKey === 'remark') {
          cmp = (a.remark || '').localeCompare(b.remark || '');
        }
        if (cmp !== 0) return cmp * dirMult;
        return a.origIndex - b.origIndex;
      });

      this.state.displayedRows = sorted;
      this.updateSortIcons();

      const totalQty = sorted.reduce((acc, r) => acc + r.qty, 0);
      const usedPlt = sorted.filter(r => r.isUsed).length;
      const unusedPlt = sorted.length - usedPlt;
      const donePlt = sorted.filter(r => r.status === '입고 완료').length;
      const planPlt = sorted.filter(r => r.status === '입고 예정').length;

      this.dom.badgeFilteredPlt.textContent = '조회 파렛트: ' + sorted.length.toLocaleString() + ' PLT (미투입 ' + unusedPlt + ' / 투입완료 ' + usedPlt + ')';
      this.dom.badgeFilteredQty.textContent = '조회 수량 합계: ' + totalQty.toLocaleString() + ' PCS';

      // 필터 요약 바 지표 및 적용 조건 태그 갱신
      this.dom.summaryMetricCount.textContent = sorted.length.toLocaleString() + ' PLT';
      this.dom.summaryMetricDone.textContent = donePlt.toLocaleString();
      this.dom.summaryMetricPlan.textContent = planPlt.toLocaleString();
      this.dom.summaryMetricUnused.textContent = unusedPlt.toLocaleString();
      this.dom.summaryMetricQty.textContent = totalQty.toLocaleString() + ' PCS';

      const tags = [];
      if (usedFilter !== 'ALL') tags.push('투입상태: ' + (usedFilter === 'UNUSED' ? '미투입만' : '투입완료만'));
      if (blFilter !== 'ALL') tags.push('B/L No: ' + blFilter);
      if (statusFilter !== 'ALL') tags.push('구분: ' + statusFilter);
      if (locFilter !== 'ALL') tags.push('셀 위치: ' + locFilter);
      if (effFilter !== 'ALL') tags.push('효율: ' + effFilter);
      if (gradeFilter !== 'ALL') tags.push('색상: ' + gradeFilter);
      if (searchVal) tags.push('검색: "' + searchVal + '"');

      if (tags.length === 0) {
        this.dom.activeFilterTags.innerHTML = '<span style="font-weight:800;" class="cp-text-blue">📊 전체 재고 조회 중 (필터 미적용)</span>';
      } else {
        this.dom.activeFilterTags.innerHTML =
          '<span style="font-weight:800;" class="cp-text-blue">🔍 필터 적용 (' + tags.length + '개 조건):</span>' +
          tags.map(t => '<span class="cp-filter-tag">' + escapeCellHtml(t) + '</span>').join('');
      }

      if (this.dom.checkAllVisible) {
        this.dom.checkAllVisible.checked = sorted.length > 0 && sorted.every(r => r.isUsed);
      }

      if (sorted.length === 0) {
        this.dom.detailTbody.innerHTML = '<tr><td colspan="10" class="cp-text-center" style="padding:26px; color:#64748b;">조건에 해당하는 재고 파렛트 내역이 없습니다.</td></tr>';
        if (this.dom.detailTfoot) this.dom.detailTfoot.innerHTML = '';
        return;
      }

      this.dom.detailTbody.innerHTML = sorted.map((r, idx) => {
        const stripe = idx % 2 === 0 ? 'cp-row-odd' : 'cp-row-even';
        const remCls = r.isRemainder ? ' cp-row-rem' : '';
        const usedCls = r.isUsed ? ' cp-row-used' : '';
        const statusBadge = r.status === '입고 예정'
          ? '<span class="cp-status-pill-plan">입고 예정</span>'
          : '<span class="cp-status-pill-done">입고 완료</span>';
        return (
          '<tr class="' + stripe + remCls + usedCls + '">' +
            '<td class="cp-text-center"><input type="checkbox" class="cp-check-input cp-row-checkbox" data-row-id="' + escapeCellHtml(r.rowId) + '"' + (r.isUsed ? ' checked' : '') + ' /></td>' +
            '<td class="cp-text-center">' + statusBadge + '</td>' +
            '<td class="cp-text-center cp-font-mono cp-text-blue">' + escapeCellHtml(r.blNo || '-') + '</td>' +
            '<td class="cp-text-center cp-font-bold">' + escapeCellHtml(r.location) + '</td>' +
            '<td class="cp-text-center cp-font-mono cp-font-bold">' + escapeCellHtml(r.batch) + '</td>' +
            '<td class="cp-text-center">' + escapeCellHtml(r.efficiency) + '</td>' +
            '<td class="cp-text-center cp-font-bold">' + escapeCellHtml(r.grade) + '</td>' +
            '<td class="cp-text-center">' + escapeCellHtml(r.mixRatio) + '</td>' +
            '<td class="cp-text-right cp-qty-cell">' + r.qty.toLocaleString() + '</td>' +
            '<td><input type="text" class="cp-remark-input" data-row-id="' + escapeCellHtml(r.rowId) + '" value="' + escapeCellHtml(r.remark) + '" placeholder="비고 입력..." /></td>' +
          '</tr>'
        );
      }).join('');

      if (this.dom.detailTfoot) {
        this.dom.detailTfoot.innerHTML =
          '<tr>' +
            '<td colspan="4" class="cp-text-center">조회 결과 합계</td>' +
            '<td class="cp-text-center cp-text-blue">총 ' + sorted.length.toLocaleString() + ' PLT (미투입 ' + unusedPlt + ' / 완료 ' + usedPlt + ')</td>' +
            '<td colspan="3" class="cp-text-center">입고완료 ' + donePlt + ' PLT / 입고예정 ' + planPlt + ' PLT</td>' +
            '<td class="cp-text-right cp-text-emerald">' + totalQty.toLocaleString() + ' PCS</td>' +
            '<td></td>' +
          '</tr>';
      }
    },

    copyCurrentDetailTable() {
      const rows = this.state.displayedRows;
      if (rows.length === 0) {
        this.showToast('복사할 목록 데이터가 없습니다.');
        return;
      }

      // 열 제목(헤더)을 제외하고 구분~비고(8개 열) 순수 데이터 행만 복사
      const lines = rows.map(r =>
        [r.status, r.blNo || '-', r.location, r.batch, r.efficiency, r.grade, r.mixRatio, r.qty, r.remark || ''].join('\t')
      );

      this.copyTextToClipboard(
        lines.join('\n'),
        '구분~비고 데이터 ' + rows.length + '행이 복사되었습니다. (항목 헤더 제외)'
      );
    },

    toggleDarkMode() {
      const isDark = this.root.classList.toggle('cp-dark');
      document.body.style.backgroundColor = isDark ? '#070b14' : '#f1f5f9';
      this.dom.btnToggleTheme.textContent = isDark ? '☀️ 라이트모드' : '🌙 다크모드';
      this.saveToAutoSave();
      this.showToast(isDark ? '다크모드가 적용되었습니다.' : '라이트모드로 전환되었습니다.');
    },

    buildBackupPayload() {
      return {
        version: 1,
        savedAt: new Date().toISOString(),
        sapRecords: this.state.sapRecords,
        pivotRecords: this.state.pivotRecords,
        checkedRowIds: this.state.checkedRowIds,
        remarksByRowId: this.state.remarksByRowId,
        settings: {
          palletSize: this.dom.palletSize.value,
          mixRatio: this.dom.mixRatio.value,
          virtualBlNo: this.dom.virtualBlNo ? this.dom.virtualBlNo.value : '',
          virtualDate: this.dom.virtualDate.value,
          virtualLocation: this.dom.virtualLocation.value,
          isDark: this.root.classList.contains('cp-dark')
        },
        labels: {
          sapLoadedText: this.dom.sapLoadedText.textContent,
          pivotLoadedText: this.dom.pivotLoadedText.textContent
        }
      };
    },

    saveToAutoSave() {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.buildBackupPayload()));
      } catch (e) {
        // 브라우저 저장공간 제한 환경 무시
      }
    },

    restoreFromAutoSave() {
      try {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw);
        if (!data || (!Array.isArray(data.sapRecords) && !Array.isArray(data.pivotRecords))) return false;
        if (data.sapRecords.length === 0 && data.pivotRecords.length === 0) return false;
        this.applyBackupPayload(data);
        return true;
      } catch (e) {
        return false;
      }
    },

    applyBackupPayload(data) {
      const sapRecords = data.sapRecords ?? [];
      const pivotRecords = data.pivotRecords ?? [];
      const validRecords = records => Array.isArray(records) && records.every(record =>
        record && typeof record === 'object' && !Array.isArray(record) &&
        ['location', 'batch', 'grade', 'effText'].every(field => typeof record[field] === 'string') &&
        ['status', 'blNo', 'itemKey', 'lotKey', 'mmdd', 'mfgDate'].every(field =>
          record[field] == null || typeof record[field] === 'string') &&
        ['effNum', 'unrestricted', 'quality'].every(field => record[field] == null || Number.isFinite(record[field])));
      if (!validRecords(sapRecords) || !validRecords(pivotRecords)) throw new Error('잘못된 재고 백업 레코드');
      this.state.sapRecords = sapRecords;
      this.state.pivotRecords = pivotRecords;
      this.state.checkedRowIds = (data.checkedRowIds && typeof data.checkedRowIds === 'object') ? data.checkedRowIds : {};
      this.state.remarksByRowId = Object.fromEntries(Object.entries(data.remarksByRowId ?? {})
        .filter(([, remark]) => typeof remark === 'string'));

      if (data.settings) {
        if (data.settings.palletSize) this.dom.palletSize.value = data.settings.palletSize;
        if (data.settings.mixRatio) this.dom.mixRatio.value = data.settings.mixRatio;
        if (data.settings.virtualBlNo && this.dom.virtualBlNo) this.dom.virtualBlNo.value = data.settings.virtualBlNo;
        if (data.settings.virtualDate) this.dom.virtualDate.value = data.settings.virtualDate;
        if (data.settings.virtualLocation) this.dom.virtualLocation.value = data.settings.virtualLocation;
        const isDark = !!data.settings.isDark;
        this.root.classList.toggle('cp-dark', isDark);
        document.body.style.backgroundColor = isDark ? '#070b14' : '#f1f5f9';
        this.dom.btnToggleTheme.textContent = isDark ? '☀️ 라이트모드' : '🌙 다크모드';
      }

      this.dom.sapLoadedText.textContent = (data.labels && data.labels.sapLoadedText) || ('일반 재고 (' + this.state.sapRecords.length + '건)');
      this.dom.sapStatusBadge.textContent = this.state.sapRecords.length > 0 ? ('입고 완료 ' + this.state.sapRecords.length + '건') : '0건';

      this.dom.pivotLoadedText.textContent = (data.labels && data.labels.pivotLoadedText) || ('피벗 누적 (' + this.state.pivotRecords.length + '건)');
      this.dom.pivotStatusBadge.textContent = this.state.pivotRecords.length > 0 ? ('입고 예정 ' + this.state.pivotRecords.length + '건') : '0건';

      this.syncCombinedRecords();
    },

    exportBackupJson() {
      const payload = this.buildBackupPayload();
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const now = new Date();
      const stamp = now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') + '_' +
        String(now.getHours()).padStart(2, '0') +
        String(now.getMinutes()).padStart(2, '0');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '셀파렛트_재고백업_' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.saveToAutoSave();
      this.showToast('백업 파일(.json)이 다운로드되었습니다.');
    },

    async importBackupJson(file) {
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || (!Array.isArray(data.sapRecords) && !Array.isArray(data.pivotRecords))) {
          this.showToast('올바른 백업(.json) 파일 형식이 아닙니다.');
          return;
        }
        this.applyBackupPayload(data);
        this.saveToAutoSave();
        const checkedCount = Object.keys(this.state.checkedRowIds).length;
        this.showToast('복원 완료: 일반 ' + this.state.sapRecords.length + '건, 피벗 ' + this.state.pivotRecords.length + '건 (투입완료 ' + checkedCount + 'PLT)');
      } catch (err) {
        this.showToast('백업 파일을 복원하는 중 오류가 발생했습니다.');
      }
    },

    copyTextToClipboard(text, successMsg) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        this.showToast(successMsg);
      } catch (err) {
        this.showToast('복사에 실패했습니다. 브라우저 권한을 확인해 주세요.');
      }
      document.body.removeChild(textarea);
    },

    exportToExcel() {
      if (this.state.displayedRows.length === 0) {
        this.showToast('내보낼 재고 데이터가 없습니다.');
        return;
      }

      const now = new Date();
      const stamp = now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0');

      OfflineXlsxExporter.exportWorkbook(
        this.state.displayedRows,
        this.state.summaryGroups,
        '파렛트단위_재고목록_' + stamp + '.xlsx'
      );
      this.showToast('엑셀 파일(.xlsx)이 다운로드되었습니다.');
    },

    showToast(message) {
      const el = this.dom.toast;
      el.textContent = message;
      el.classList.add('cp-show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        el.classList.remove('cp-show');
      }, 3200);
    }
  };

  window.CellPalletCalculator = CellPalletCalculator;

  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'qworkflow-theme' && CellPalletCalculator.root) {
      const wantDark = event.data.theme === 'dark';
      CellPalletCalculator.root.classList.toggle('cp-dark', wantDark);
      document.body.style.backgroundColor = wantDark ? '#070b14' : '#f1f5f9';
      if (CellPalletCalculator.dom && CellPalletCalculator.dom.btnToggleTheme) {
        CellPalletCalculator.dom.btnToggleTheme.textContent = wantDark ? '☀️ 라이트모드' : '🌙 다크모드';
      }
      CellPalletCalculator.saveToAutoSave();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => CellPalletCalculator.init('#cellPalletModuleRoot'));
  } else {
    CellPalletCalculator.init('#cellPalletModuleRoot');
  }
})();
