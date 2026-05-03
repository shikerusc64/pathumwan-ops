const LINE_CHANNEL_TOKEN = process.env.LINE_CHANNEL_TOKEN || '';
const FIREBASE_DB_URL = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_DB_SECRET = process.env.FIREBASE_DB_SECRET || '';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { date, crew, overallPct, overallPass, totalPhases } = req.body || {};
  if (!date || overallPct === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Group ID: env var takes priority, fallback to Firebase config (saved by webhook.js)
  const groupId = process.env.COMPLIANCE_GROUP_ID || await readFirebase('sn_pathumwan/config/line_group_id');
  if (!groupId) {
    return res.status(500).json({ error: 'LINE Group ID not configured. Set COMPLIANCE_GROUP_ID env var or send a message from the group first.' });
  }

  const statusIcon = overallPct >= 80 ? '✅' : '⚠️';
  const statusTxt  = overallPct >= 80 ? 'ผ่านเกณฑ์' : 'ต่ำกว่าเกณฑ์';
  const msg = [
    `${statusIcon} ผลการปฏิบัติประจำวัน — สน.ปทุมวัน`,
    `📅 วันที่: ${date}`,
    `🚔 ชุดสายตรวจ: ชุด ${crew}`,
    `📊 คะแนนรวม: ${overallPct}% (${statusTxt})`,
    `✔ เฟสผ่าน: ${overallPass}/${totalPhases} เฟส`,
    `⏱ เกณฑ์: 80% | ระบบ C3I สน.ปทุมวัน`,
  ].join('\n');

  await sendLinePush(groupId, msg);

  // Log alert to Firebase to prevent duplicate sends
  if (FIREBASE_DB_SECRET) {
    const logKey = `${date}_c${crew}`;
    await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/compliance_alerts/${logKey}.json?auth=${FIREBASE_DB_SECRET}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, crew, overallPct, overallPass, totalPhases, sentAt: new Date().toISOString() }),
    });
  }

  return res.status(200).json({ ok: true, pct: overallPct });
}

async function readFirebase(path) {
  if (!FIREBASE_DB_SECRET) return null;
  try {
    const r = await fetch(`${FIREBASE_DB_URL}/${path}.json?auth=${FIREBASE_DB_SECRET}`);
    const d = await r.json();
    return d || null;
  } catch { return null; }
}

async function sendLinePush(to, text) {
  if (!LINE_CHANNEL_TOKEN || !to) return;
  await fetch('https://api.line.me/v2/bot/message/push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${LINE_CHANNEL_TOKEN}`,
    },
    body: JSON.stringify({ to, messages: [{ type: 'text', text }] }),
  });
}
