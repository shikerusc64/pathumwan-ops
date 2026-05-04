import crypto from 'crypto';

const LINE_CHANNEL_TOKEN = process.env.LINE_CHANNEL_TOKEN || '';
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const FIREBASE_DB_URL = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_DB_SECRET = process.env.FIREBASE_DB_SECRET || '';

const EVENT_CODES = {
  '200':'ทะเลาะวิวาท','111':'ลักทรัพย์','221':'ทำร้ายบาดเจ็บ',
  '261':'อนาจาร','451':'บุคคลวิกลจริตอาละวาด','312':'บุกรุก',
  '181':'ทำให้เสียทรัพย์','931':'บุคคลเร่ร่อน','113':'รถจักรยานยนต์หาย',
  '211':'ทำร้ายร่างกายและจิตใจ','600':'นักเรียนตีกัน','121':'วิ่งราวทรัพย์',
  '151':'ฉ้อโกงทรัพย์','251':'หน่วงเหนี่ยวกักขัง','231':'ทำร้ายบาดเจ็บสาหัส',
  '910':'ก่อความเดือดร้อนรำคาญ'
};
const MISSION_TYPES = ['ปิดเหตุ','ป้องกันเหตุทั่วไป','จับกุม','ทำประวัติ','Stop Walk & Talk','อื่นๆ'];
const NO_CODE_MISSIONS = ['ป้องกันเหตุทั่วไป', 'Stop Walk & Talk'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('Webhook OK');
  const events = req.body?.events || [];
  for (const ev of events) {
    if (ev.type !== 'message' || ev.message?.type !== 'text') continue;
    const text = ev.message.text.trim();
    // Auto-capture group ID whenever any message arrives from a group
    const groupId = ev.source?.groupId;
    if (groupId && FIREBASE_DB_SECRET) {
      await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/config/line_group_id.json?auth=${FIREBASE_DB_SECRET}`, {
        method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(groupId)
      });
    }
    if (!text.includes('📋 รายงานผลการปฏิบัติ')) continue;
    const parsed = parseReport(text);
    const errors = validateReport(parsed);
    if (errors.length > 0) {
      await reply(ev.replyToken, '⚠️ รายงานไม่สมบูรณ์:\n' + errors.map(e=>`• ${e}`).join('\n'));
      continue;
    }
    await saveFirebase(parsed);
    await reply(ev.replyToken, `✅ บันทึกแล้ว | ${parsed.officer} | ${parsed.mission} | ${parsed.v15?'ว.15':'ไม่ ว.15'}`);
  }
  res.status(200).send('OK');
}

function getField(text, ...keys) {
  for (const k of keys) {
    const m = text.match(new RegExp(k + '[:\\s]+([^\\n]+)'));
    if (m) return m[1].trim();
  }
  return '';
}

function parseReport(text) {
  const now = new Date();
  const officer = getField(text,'👮‍♂️\\s*ผู้ปฏิบัติ','👮\\s*ผู้ปฏิบัติ','👮\\s*ชุดสายตรวจ','ผู้ปฏิบัติ','ชุดสายตรวจ');
  const unit = getField(text, '🚓\\s*ประเภทสายตรวจ', 'ประเภทสายตรวจ');
  const unit_name = getField(text, '🏢\\s*หน่วยงาน', 'หน่วยงาน');
  const partner = getField(text, '👥\\s*คู่ตรวจ', 'คู่ตรวจ');
  const zone = getField(text,'📍\\s*สถานที่','📍\\s*จุดตรวจ','สถานที่','จุดตรวจ');
  const detail = getField(text, '📝\\s*รายละเอียด', 'รายละเอียด');
  const mission = getField(text,'-\\s*ภารกิจ','ภารกิจ','📝\\s*ประเภทภารกิจ','ประเภทภารกิจ');
  // ตรวจจับรหัสเหตุ 3 หลัก เฉพาะภารกิจ "ปิดเหตุ" เท่านั้น
  let code = '';
  if (mission === 'ปิดเหตุ') {
    const codeMatch = detail.match(/เหตุ\s*(\d{3})/)
      || text.match(/รหัส(?:เหตุ)?\s*[:\s]\s*(\d{3})/)
      || text.match(/(?<![.\d])(\d{3})(?![.\d])/);
    code = codeMatch ? codeMatch[1] : getField(text, '🚨\\s*รหัสเหตุ', 'รหัสเหตุ');
  }
  const datetime = getField(text, '⏱️\\s*เวลา', '⏰\\s*เวลา', 'เวลา');
  const coordMatch = text.match(/[?&]q=([-\d.]+),([-\d.]+)/);
  const lat = coordMatch ? parseFloat(coordMatch[1]) : 0;
  const lng = coordMatch ? parseFloat(coordMatch[2]) : 0;
  const v15Keywords = ['ว.15','ว15','ว. 15','วัด.15','ว.l5','ว.๑๕'];
  const noV15Keywords = ['ไม่ ว.15','ไม่ว.15','ไม่พบ','ไม่ วัด.15','ไม่วัด.15'];
  const hasNo = noV15Keywords.some(k => text.includes(k));
  const hasYes = v15Keywords.some(k => text.includes(k));
  const v15 = hasYes && !hasNo;
  const id = `PTW_${now.toISOString().replace(/[-:T.Z]/g,'').slice(0,14)}_${Math.floor(Math.random()*1000)}`;
  return { id, ts: now.toISOString(), datetime, officer, unit, unit_name, partner, zone, code, event_name: EVENT_CODES[code]||code, mission, detail, v15, lat, lng, raw: text };
}

function validateReport(p) {
  const e = [];
  if (!p.officer) e.push('ไม่พบ ผู้ปฏิบัติ');
  if (!p.zone) e.push('ไม่พบ จุดตรวจ/สถานที่');
  if (!p.code && p.mission === 'ปิดเหตุ') e.push('ไม่พบ รหัสเหตุ (เช่น เหตุ910)');
  if (!p.mission) e.push('ไม่พบ ภารกิจ');
  if (p.mission && !MISSION_TYPES.includes(p.mission)) e.push(`ภารกิจ "${p.mission}" ไม่ถูกต้อง`);
  return e;
}

async function saveFirebase(p) {
  if (!FIREBASE_DB_SECRET) return;
  await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/patrols/${p.id}.json?auth=${FIREBASE_DB_SECRET}`,{
    method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(p)
  });
}

async function reply(token, text) {
  if (!LINE_CHANNEL_TOKEN || !token) return;
  await fetch('https://api.line.me/v2/bot/message/reply',{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':`Bearer ${LINE_CHANNEL_TOKEN}`},
    body:JSON.stringify({replyToken:token, messages:[{type:'text',text}]})
  });
}