// ============================================================
// patrol_parser.gs — LINE Patrol Report Parser
// สน.ปทุมวัน | Google Apps Script
// ============================================================
// วิธีใช้:
//   1. เปิด script.google.com → New Project → วาง code นี้
//   2. ตั้งค่า Script Properties (ดูหัวข้อ CONFIG)
//   3. Deploy → Web App → Anyone → Copy URL → ใส่ใน LINE webhook
// ============================================================

// ─── CONFIG (ตั้งใน Project Settings → Script Properties) ────
// FIREBASE_KEY_JSON  : service account JSON ทั้งก้อน
// LINE_CHANNEL_TOKEN : LINE Messaging API Channel Access Token
// SHEET_ID           : Google Sheet ID (จาก URL)
// ──────────────────────────────────────────────────────────────

const FIREBASE_DB_URL = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_SCOPE  = 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email';
const LINE_REPLY_URL  = 'https://api.line.me/v2/bot/message/reply';

// ─── Lookup Tables ────────────────────────────────────────────

const EVENT_CODES = {
  '200': 'ทะเลาะวิวาท',
  '111': 'ลักทรัพย์',
  '221': 'ทำร้ายบาดเจ็บ',
  '261': 'อนาจาร',
  '451': 'บุคคลวิกลจริตอาละวาด',
  '312': 'บุกรุก',
  '181': 'ทำให้เสียทรัพย์',
  '931': 'บุคคลเร่ร่อน',
  '113': 'รถจักรยานยนต์หาย',
  '211': 'ทำร้ายร่างกายและจิตใจ',
  '600': 'นักเรียนตีกัน',
  '121': 'วิ่งราวทรัพย์',
  '151': 'ฉ้อโกงทรัพย์',
  '251': 'หน่วงเหนี่ยวกักขัง',
  '231': 'ทำร้ายบาดเจ็บสาหัส',
  '910': 'ก่อความเดือดร้อนรำคาญ',
};

const MISSION_TYPES = [
  'ปิดเหตุ',
  'ป้องกันเหตุทั่วไป',
  'จับกุม',
  'ทำประวัติ',
  'Stop Walk & Talk',
  'อื่นๆ',
];

// V15 typo variants ที่พบบ่อย
const V15_FOUND    = ['ว.15', 'ว15', 'ว. 15'];
const V15_NOTFOUND = ['ไม่ ว.15', 'ไม่ว.15', 'ไม่พบ'];
const V15_TYPOS    = ['วัด.15', 'ว.l5', 'ว.๑๕'];

// ─── LINE Webhook Entry Point ─────────────────────────────────

function doPost(e) {
  try {
    const body   = JSON.parse(e.postData.contents);
    const events = body.events || [];

    events.forEach(event => {
      if (event.type !== 'message' || event.message.type !== 'text') return;

      const text        = event.message.text.trim();
      const replyToken  = event.replyToken;
      const sourceId    = event.source.groupId || event.source.userId || '';

      // เฉพาะข้อความที่มี header รายงาน
      if (!text.includes('📋 รายงานผลการปฏิบัติ')) return;

      const parsed   = parseReport(text);
      const errors   = validateReport(parsed);

      if (errors.length > 0) {
        // มี error → แจ้งกลับใน LINE
        const msg = '⚠️ รายงานไม่สมบูรณ์ กรุณาแก้ไข:\n' + errors.map(e => `• ${e}`).join('\n');
        replyToLine(replyToken, msg);
        logError(parsed, errors, text);
        return;
      }

      // บันทึกข้อมูล
      saveToSheets(parsed);
      saveToFirebase(parsed);

      // ยืนยันกลับ LINE
      const confirmMsg = `✅ บันทึกแล้ว | ${parsed.officer_main} | ${parsed.mission_type} | ${parsed.result_v15 ? 'ว.15' : 'ไม่ ว.15'}`;
      replyToLine(replyToken, confirmMsg);
    });

  } catch (err) {
    Logger.log('doPost error: ' + err.toString());
  }

  return ContentService.createTextOutput('OK');
}

// ─── Parser ───────────────────────────────────────────────────

function parseReport(text) {
  const get = (prefix) => {
    const re = new RegExp(prefix + '[:\\s]+(.+)');
    const m  = text.match(re);
    return m ? m[1].trim() : '';
  };

  // timestamp
  const tsRaw = get('⏱️ เวลา');
  const ts    = parseThaiTimestamp(tsRaw);

  // officer
  const officerMain    = get('👮‍♂️ ผู้ปฏิบัติ');
  const officerPartner = get('👥 คู่ตรวจ').split(' ผบ.')[0].trim();

  // patrol type + unit code
  const patrolRaw  = get('🚓 ประเภทสายตรวจ');
  const unitMatch  = patrolRaw.match(/ชุด\s*(\d+)/);
  const unitCode   = unitMatch ? unitMatch[1] : '';

  // checkpoint + district
  const checkpointRaw = get('📍 จุดตรวจ');
  const checkpointParts = checkpointRaw.split(',');
  const checkpointName  = checkpointParts[0].trim();
  const districtMatch   = checkpointRaw.match(/แขวง(\S+)/);
  const district        = districtMatch ? districtMatch[1] : '';

  // distance
  const distanceMatch = text.match(/ห่างจากที่ตั้ง[:\s]+([\d,]+)\s*ม/);
  const distance      = distanceMatch ? parseInt(distanceMatch[1].replace(',','')) : null;

  // mission type
  const missionMatch = text.match(/ภารกิจ[:\s]+(.+)/);
  const missionType  = missionMatch ? missionMatch[1].trim() : '';

  // detail
  const detail = get('📝 รายละเอียด');

  // event code from detail
  const eventMatch = detail.match(/เหตุ\s*(\d{3})/);
  const eventCode  = eventMatch ? eventMatch[1] : '';
  const eventName  = EVENT_CODES[eventCode] || '';

  // unit code from detail (e.g. ปทุม121-2)
  const unitFromDetail = detail.match(/ปทุม[\d]+-[\d]+/);
  const patrolUnit     = unitFromDetail ? unitFromDetail[0] : '';

  // v15 result
  const result_v15 = detectV15(detail);

  // coordinates
  const coordMatch = text.match(/q=([-\d.]+),([-\d.]+)/);
  const lat = coordMatch ? parseFloat(coordMatch[1]) : null;
  const lng = coordMatch ? parseFloat(coordMatch[2]) : null;

  // report_id
  const report_id = 'R' + Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMddHHmmss');

  return {
    report_id,
    timestamp:       tsRaw,
    timestamp_iso:   ts,
    station:         get('🏢 หน่วยงาน') || 'สน.ปทุมวัน',
    officer_main:    officerMain,
    officer_partner: officerPartner,
    patrol_type:     patrolRaw,
    patrol_unit_code: unitCode,
    checkpoint_name: checkpointName,
    district,
    distance_from_base: distance,
    mission_type:    missionType,
    event_code:      eventCode,
    event_name:      eventName,
    patrol_unit:     patrolUnit,
    raw_detail:      detail,
    result_v15,
    lat,
    lng,
    created_at:      new Date().toISOString(),
  };
}

// ─── Validators ───────────────────────────────────────────────

function validateReport(p) {
  const errors = [];

  if (!p.officer_main)    errors.push('ไม่พบชื่อผู้ปฏิบัติ');
  if (!p.timestamp_iso)   errors.push('เวลาไม่ถูกต้อง (รูปแบบ: วว/ดด/ปปปป ชช:นน:วว)');
  if (!p.lat || !p.lng)   errors.push('ไม่พบพิกัด GPS (ต้องเป็นลิงก์ Google Maps)');
  if (!p.mission_type)    errors.push('ไม่พบประเภทภารกิจ');

  // ตรวจ mission type
  const validMission = MISSION_TYPES.some(m => p.mission_type.includes(m));
  if (p.mission_type && !validMission) {
    errors.push(`ประเภทภารกิจ "${p.mission_type}" ไม่อยู่ในรายการ (${MISSION_TYPES.join(' / ')})`);
  }

  // ตรวจ typo ว.15
  const hasTypo = V15_TYPOS.some(t => p.raw_detail.includes(t));
  if (hasTypo) errors.push('ตรวจพบ typo ของ ว.15 — กรุณาแก้ไขให้ถูกต้อง');

  // ตรวจพิกัดอยู่ในพื้นที่ สน.ปทุมวัน (bounding box)
  if (p.lat && p.lng) {
    const inBounds = p.lat >= 13.725 && p.lat <= 13.758 && p.lng >= 100.510 && p.lng <= 100.545;
    if (!inBounds) errors.push(`พิกัด (${p.lat}, ${p.lng}) อยู่นอกพื้นที่ สน.ปทุมวัน — กรุณาตรวจสอบ`);
  }

  return errors;
}

// ─── Save to Google Sheets ────────────────────────────────────

function saveToSheets(p) {
  const props   = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty('SHEET_ID');
  if (!sheetId) { Logger.log('SHEET_ID not set'); return; }

  const ss     = SpreadsheetApp.openById(sheetId);
  let   sheet  = ss.getSheetByName('รายงาน');

  // สร้าง sheet ถ้ายังไม่มี
  if (!sheet) {
    sheet = ss.insertSheet('รายงาน');
    const headers = [
      'report_id','timestamp','timestamp_iso','station',
      'officer_main','officer_partner','patrol_type','patrol_unit_code',
      'checkpoint_name','district','distance_from_base',
      'mission_type','event_code','event_name','patrol_unit',
      'raw_detail','result_v15','lat','lng','created_at'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  const row = [
    p.report_id, p.timestamp, p.timestamp_iso, p.station,
    p.officer_main, p.officer_partner, p.patrol_type, p.patrol_unit_code,
    p.checkpoint_name, p.district, p.distance_from_base,
    p.mission_type, p.event_code, p.event_name, p.patrol_unit,
    p.raw_detail, p.result_v15 ? 'พบ' : 'ไม่พบ', p.lat, p.lng, p.created_at
  ];
  sheet.appendRow(row);
}

// ─── Save to Firebase ─────────────────────────────────────────

function saveToFirebase(p) {
  try {
    const token = getFirebaseToken();
    const url   = `${FIREBASE_DB_URL}/sn_pathumwan/patrols/${p.report_id}.json?access_token=${token}`;
    const opts  = {
      method:      'put',
      contentType: 'application/json',
      payload:     JSON.stringify(p),
      muteHttpExceptions: true,
    };
    const resp = UrlFetchApp.fetch(url, opts);
    Logger.log('Firebase: ' + resp.getResponseCode() + ' ' + p.report_id);
  } catch (err) {
    Logger.log('Firebase error: ' + err.toString());
  }
}

// ─── Firebase Auth (Service Account JWT) ─────────────────────

function getFirebaseToken() {
  const props   = PropertiesService.getScriptProperties();
  const keyJson = props.getProperty('FIREBASE_KEY_JSON');
  if (!keyJson) throw new Error('FIREBASE_KEY_JSON not set in Script Properties');

  const key = JSON.parse(keyJson);
  const now = Math.floor(Date.now() / 1000);

  const header  = Utilities.base64EncodeWebSafe(JSON.stringify({alg:'RS256',typ:'JWT'})).replace(/=+$/,'');
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    iss:   key.client_email,
    scope: FIREBASE_SCOPE,
    aud:   'https://oauth2.googleapis.com/token',
    iat:   now,
    exp:   now + 3600,
  })).replace(/=+$/,'');

  const sigInput  = `${header}.${payload}`;
  const signature = Utilities.base64EncodeWebSafe(
    Utilities.computeRsaSha256Signature(sigInput, key.private_key)
  ).replace(/=+$/,'');

  const jwt  = `${sigInput}.${signature}`;
  const resp = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method:  'post',
    payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt },
    muteHttpExceptions: true,
  });

  return JSON.parse(resp.getContentText()).access_token;
}

// ─── LINE Reply ───────────────────────────────────────────────

function replyToLine(replyToken, message) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('LINE_CHANNEL_TOKEN');
  if (!token) { Logger.log('LINE_CHANNEL_TOKEN not set'); return; }

  UrlFetchApp.fetch(LINE_REPLY_URL, {
    method:      'post',
    contentType: 'application/json',
    headers:     { Authorization: 'Bearer ' + token },
    payload:     JSON.stringify({
      replyToken,
      messages: [{ type: 'text', text: message }]
    }),
    muteHttpExceptions: true,
  });
}

// ─── Helpers ──────────────────────────────────────────────────

function parseThaiTimestamp(str) {
  // รูปแบบ: วว/ดด/ปปปป (พ.ศ.) ชช:นน:วว
  const m = str.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2}):(\d{2})/);
  if (!m) return null;
  const year = parseInt(m[3]) - 543; // พ.ศ. → ค.ศ.
  return `${year}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:${m[6]}+07:00`;
}

function detectV15(detail) {
  if (V15_NOTFOUND.some(v => detail.includes(v))) return false;
  if (V15_FOUND.some(v => detail.includes(v)))    return true;
  if (V15_TYPOS.some(v => detail.includes(v)))    return true; // typo = ถือว่าพบ แต่จะ flag error แยก
  return null; // ไม่ระบุ
}

function logError(parsed, errors, rawText) {
  const props   = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty('SHEET_ID');
  if (!sheetId) return;

  const ss    = SpreadsheetApp.openById(sheetId);
  let   sheet = ss.getSheetByName('Error Log');
  if (!sheet) {
    sheet = ss.insertSheet('Error Log');
    sheet.getRange(1,1,1,4).setValues([['เวลา','ผู้ปฏิบัติ','ข้อผิดพลาด','ข้อความดิบ']]);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([new Date(), parsed.officer_main || '?', errors.join(' | '), rawText.substring(0,500)]);
}

// ─── Test Function (รันใน Apps Script Editor) ─────────────────

function testParse() {
  const sample = `📋 รายงานผลการปฏิบัติ
⏱️ เวลา: 27/04/2569 03:01:16
🏢 หน่วยงาน: สน.ปทุมวัน
👮‍♂️ ผู้ปฏิบัติ: ส.ต.ต.นที รัตนสมบูรณ์
👥 คู่ตรวจ: ส.ต.ต.ภูริณัฐ ศรีศักดา ผบ.หมู่ (ป.)สน.ปทุมวัน
🚓 ประเภทสายตรวจ: สายตรวจจักรยานยนต์ ชุด 222
📍 จุดตรวจ: ซอยวัดสามง่าม, ซอยวัดสามง่าม แขวงรองเมือง เขตปทุมวัน กรุงเทพมหานคร
- ห่างจากที่ตั้ง: 917 ม.
- ภารกิจ: ปิดเหตุ
📝 รายละเอียด: เหตุ910 ปทุม121-2 ตรวจสอบไม่ ว.15
🌐 พิกัด: https://www.google.com/maps?q=13.748336119167254,100.51986153915287`;

  const parsed = parseReport(sample);
  const errors = validateReport(parsed);

  Logger.log('=== PARSED ===');
  Logger.log(JSON.stringify(parsed, null, 2));
  Logger.log('=== ERRORS ===');
  Logger.log(errors.length === 0 ? 'ไม่มีข้อผิดพลาด ✓' : errors.join('\n'));
}
