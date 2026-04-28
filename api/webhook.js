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

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('Webhook OK');
  const events = req.body?.events || [];
  for (const ev of events) {
    if (ev.type !== 'message' || ev.message?.type !== 'text') continue;
    const text = ev.message.text.trim();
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

function parseReport(text) {
  const get = (k) => { const m = text.match(new RegExp(k+'[:\\s]+(.+)')); return m?m[1].trim():''; };
  const now = new Date();
  const v15raw = get('✅[\\s\\S]*?ผล ว\\.15')||get('ผล ว\\.15')||'';
  const id = `PTW_${now.toISOString().replace(/[-:T.]/g,'').slice(0,14)}_${Math.floor(Math.random()*1000)}`;
  return {
    id, ts: now.toISOString(),
    date: get('📅[\\s\\S]*?วันที่')||get('วันที่'),
    time: get('🕐[\\s\\S]*?เวลา')||get('เวลา'),
    officer: get('👮[\\s\\S]*?ชุดสายตรวจ')||get('ชุดสายตรวจ'),
    zone: get('📍[\\s\\S]*?จุดตรวจ')||get('จุดตรวจ'),
    code: get('🚨[\\s\\S]*?รหัสเหตุ')||get('รหัสเหตุ'),
    mission: get('📝[\\s\\S]*?ประเภทภารกิจ')||get('ประเภทภารกิจ'),
    detail: get('รายละเอียด'),
    v15: ['ว.15','ว15','พบ'].some(k=>v15raw.includes(k)),
    raw: text
  };
}

function validateReport(p) {
  const e = [];
  if (!p.officer) e.push('ไม่พบ ชุดสายตรวจ');
  if (!p.zone) e.push('ไม่พบ จุดตรวจ');
  if (!p.code) e.push('ไม่พบ รหัสเหตุ');
  if (!p.mission) e.push('ไม่พบ ประเภทภารกิจ');
  if (p.mission && !MISSION_TYPES.includes(p.mission)) e.push(`ประเภทภารกิจ "${p.mission}" ไม่ถูกต้อง`);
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
