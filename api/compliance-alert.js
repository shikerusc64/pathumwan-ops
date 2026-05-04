const LINE_CHANNEL_TOKEN = process.env.LINE_CHANNEL_TOKEN || '';
const FIREBASE_DB_URL = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_DB_SECRET = process.env.FIREBASE_DB_SECRET || '';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body || {};
  const { type = 'daily', date } = body;
  if (!date) return res.status(400).json({ error: 'Missing date' });

  const groupId = process.env.COMPLIANCE_GROUP_ID
    || await readFirebase('sn_pathumwan/config/line_group_id');
  if (!groupId) {
    return res.status(500).json({ error: 'LINE Group ID not configured.' });
  }

  let msg, logKey, logData;

  // ─────────────────────────────────────────────────────────
  // TYPE: phase — สรุปรายเฟส
  // ─────────────────────────────────────────────────────────
  if (type === 'phase') {
    const { phase, tasks = [] } = body;
    if (!phase) return res.status(400).json({ error: 'Missing phase data' });

    const { name, pct, passed, n } = phase;
    const icon   = passed ? '✅' : pct >= 60 ? '⚠️' : '❌';
    const status = passed ? 'ผ่านเกณฑ์' : 'ไม่ผ่านเกณฑ์';

    const taskLines = tasks.map(t => {
      const mark = t.pass === null ? '❓' : t.pass ? '✓' : '✗';
      return `  ${mark} ${t.th || t.desc} — ${t.detail}`;
    });

    msg = [
      `${icon} สรุป${name} — สน.ปทุมวัน`,
      `📅 วันที่: ${date}`,
      `📊 คะแนน: ${pct}% (${status}) | ${n} รายงาน`,
      `─────────────────`,
      ...taskLines,
      `─────────────────`,
      `⏱ เกณฑ์: 80% | ระบบ C3I`,
    ].join('\n');

    logKey  = `${date}_${phase.id}`;
    logData = { type: 'phase', date, phase, sentAt: new Date().toISOString() };

  // ─────────────────────────────────────────────────────────
  // TYPE: daily — สรุปประจำวัน (ทั้งเวร)
  // ─────────────────────────────────────────────────────────
  } else {
    const { crew, overallPct, overallPass, totalPhases, phases = [] } = body;
    if (overallPct === undefined) return res.status(400).json({ error: 'Missing overallPct' });

    const icon   = overallPct >= 80 ? '✅' : overallPct >= 60 ? '⚠️' : '❌';
    const status = overallPct >= 80 ? 'ผ่านเกณฑ์' : 'ต่ำกว่าเกณฑ์';

    // สร้างบรรทัดสรุปรายเฟส
    const phaseLines = phases.length
      ? phases.map(ph => {
          const m = ph.passed ? '✓' : '✗';
          const phShort = ph.name.replace('PH.','Ph.').split('//')[0].trim();
          return `  ${m} ${phShort}: ${ph.pct}% (${ph.n} รายงาน)`;
        })
      : [];

    msg = [
      `${icon} สรุปประจำวัน (ทั้งเวร) — สน.ปทุมวัน`,
      `📅 เวร: ${date} 08:00 → วันถัดไป 08:00`,
      `🚔 ชุดสายตรวจ: ชุด ${crew}`,
      `📊 ผลรวม: ${overallPass}/${totalPhases} เฟส ผ่าน — ${overallPct}% (${status})`,
      `─────────────────`,
      ...phaseLines,
      `─────────────────`,
      `⏱ เกณฑ์: 80% | ระบบ C3I สน.ปทุมวัน`,
    ].join('\n');

    logKey  = `${date}_c${crew}_daily`;
    logData = { type: 'daily', date, crew, overallPct, overallPass, totalPhases, sentAt: new Date().toISOString() };
  }

  await sendLinePush(groupId, msg);

  // Log to Firebase
  if (FIREBASE_DB_SECRET) {
    await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/compliance_alerts/${logKey}.json?auth=${FIREBASE_DB_SECRET}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logData),
    });
  }

  return res.status(200).json({ ok: true, type, logKey });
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
