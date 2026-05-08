import crypto from 'crypto';

const LINE_CHANNEL_TOKEN  = process.env.LINE_CHANNEL_TOKEN  || '';
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const FIREBASE_DB_URL     = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_DB_SECRET  = process.env.FIREBASE_DB_SECRET  || '';
const CLD_CLOUD           = process.env.CLOUDINARY_CLOUD_NAME  || '';
const CLD_KEY             = process.env.CLOUDINARY_API_KEY     || '';
const CLD_SECRET          = process.env.CLOUDINARY_API_SECRET  || '';

const EVENT_CODES = {
  '200':'ทะเลาะวิวาท','111':'ลักทรัพย์','221':'ทำร้ายบาดเจ็บ',
  '261':'อนาจาร','451':'บุคคลวิกลจริตอาละวาด','312':'บุกรุก',
  '181':'ทำให้เสียทรัพย์','931':'บุคคลเร่ร่อน','113':'รถจักรยานยนต์หาย',
  '211':'ทำร้ายร่างกายและจิตใจ','600':'นักเรียนตีกัน','121':'วิ่งราวทรัพย์',
  '151':'ฉ้อโกงทรัพย์','251':'หน่วงเหนี่ยวกักขัง','231':'ทำร้ายบาดเจ็บสาหัส',
  '910':'ก่อความเดือดร้อนรำคาญ'
};
const MISSION_TYPES    = ['ปิดเหตุ','ป้องกันเหตุทั่วไป','จับกุม','ทำประวัติ','Stop Walk & Talk','อื่นๆ'];
const NO_CODE_MISSIONS = ['ป้องกันเหตุทั่วไป', 'Stop Walk & Talk'];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') return res.status(200).send('Webhook OK');

  const events = req.body?.events || [];
  for (const ev of events) {
    if (ev.type !== 'message') continue;

    const groupId = ev.source?.groupId;
    const userId  = ev.source?.userId || '';

    // Auto-capture group ID
    if (groupId && FIREBASE_DB_SECRET) {
      await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/config/line_group_id.json?auth=${FIREBASE_DB_SECRET}`, {
        method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(groupId)
      });
    }

    // ── IMAGE: บันทึกภาพและผูกกับ record ล่าสุดของ userId เดียวกัน ─────────
    if (ev.message?.type === 'image') {
      await handleImage(ev, userId);
      continue;
    }

    // ── TEXT: รายงานผลการปฏิบัติ ─────────────────────────────────────────
    if (ev.message?.type !== 'text') continue;
    const text = ev.message.text.trim();
    if (!text.includes('📋 รายงานผลการปฏิบัติ')) continue;

    const parsed = parseReport(text, userId);
    const errors = validateReport(parsed);
    if (errors.length > 0) {
      await reply(ev.replyToken, '⚠️ รายงานไม่สมบูรณ์:\n' + errors.map(e=>`• ${e}`).join('\n'));
      continue;
    }
    await saveFirebase(parsed);
    const imgCount = await linkPendingImages(parsed);
    const imgNote  = imgCount > 0 ? ` | 📷 ${imgCount} ภาพ` : '';
    await reply(ev.replyToken, `✅ บันทึกแล้ว | ${parsed.officer} | ${parsed.mission} | ${parsed.v15?'ว.15':'ไม่ ว.15'}${imgNote}`);
  }
  // ส่ง 200 หลัง process เสร็จ (ไม่มี delay แล้ว รันภายใน ~2s)
  res.status(200).send('OK');
}

// ── Field parser ─────────────────────────────────────────────────────────────
function getField(text, ...keys) {
  for (const k of keys) {
    const m = text.match(new RegExp(k + '[:\\s]+([^\\n]+)'));
    if (m) return m[1].trim();
  }
  return '';
}

function parseReport(text, userId = '') {
  const now       = new Date();
  const officer   = getField(text,'👮‍♂️\\s*ผู้ปฏิบัติ','👮\\s*ผู้ปฏิบัติ','👮\\s*ชุดสายตรวจ','ผู้ปฏิบัติ','ชุดสายตรวจ');
  const unit      = getField(text, '🚓\\s*ประเภทสายตรวจ', 'ประเภทสายตรวจ');
  const unit_name = getField(text, '🏢\\s*หน่วยงาน', 'หน่วยงาน');
  const partner   = getField(text, '👥\\s*คู่ตรวจ', 'คู่ตรวจ');
  const zone      = getField(text,'📍\\s*สถานที่','📍\\s*จุดตรวจ','สถานที่','จุดตรวจ');
  const detail    = getField(text, '📝\\s*รายละเอียด', 'รายละเอียด');
  const mission   = getField(text,'-\\s*ภารกิจ','ภารกิจ','📝\\s*ประเภทภารกิจ','ประเภทภารกิจ');
  let code = '';
  if (mission === 'ปิดเหตุ') {
    const codeMatch = detail.match(/เหตุ\s*(\d{3})/)
      || text.match(/รหัส(?:เหตุ)?\s*[:\s]\s*(\d{3})/)
      || text.match(/(?<![.\d])(\d{3})(?![.\d])/);
    code = codeMatch ? codeMatch[1] : getField(text, '🚨\\s*รหัสเหตุ', 'รหัสเหตุ');
  }
  const datetime   = getField(text, '⏱️\\s*เวลา', '⏰\\s*เวลา', 'เวลา');
  const coordMatch = text.match(/[?&]q=([-\d.]+),([-\d.]+)/);
  const lat = coordMatch ? parseFloat(coordMatch[1]) : 0;
  const lng = coordMatch ? parseFloat(coordMatch[2]) : 0;
  const v15Keywords   = ['ว.15','ว15','ว. 15','วัด.15','ว.l5','ว.๑๕'];
  const noV15Keywords = ['ไม่ ว.15','ไม่ว.15','ไม่พบ','ไม่ วัด.15','ไม่วัด.15'];
  const hasNo  = noV15Keywords.some(k => text.includes(k));
  const hasYes = v15Keywords.some(k => text.includes(k));
  const v15 = hasYes && !hasNo;
  const id  = `PTW_${now.toISOString().replace(/[-:T.Z]/g,'').slice(0,14)}_${Math.floor(Math.random()*1000)}`;
  return { id, ts: now.toISOString(), datetime, officer, unit, unit_name, partner, zone,
           code, event_name: EVENT_CODES[code]||code, mission, detail, v15, lat, lng,
           userId, raw: text };
}

function validateReport(p) {
  const e = [];
  if (!p.officer)  e.push('ไม่พบ ผู้ปฏิบัติ');
  if (!p.zone)     e.push('ไม่พบ จุดตรวจ/สถานที่');
  if (!p.code && p.mission === 'ปิดเหตุ') e.push('ไม่พบ รหัสเหตุ (เช่น เหตุ910)');
  if (!p.mission)  e.push('ไม่พบ ภารกิจ');
  if (p.mission && !MISSION_TYPES.includes(p.mission)) e.push(`ภารกิจ "${p.mission}" ไม่ถูกต้อง`);
  return e;
}

async function saveFirebase(p) {
  if (!FIREBASE_DB_SECRET) return;
  // บันทึก patrol record
  await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/patrols/${p.id}.json?auth=${FIREBASE_DB_SECRET}`, {
    method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(p)
  });
  // บันทึก index สำหรับ match ภาพ (หมดอายุเองเมื่อ record ใหม่มาทับ)
  if (p.userId) {
    await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/user_last_patrol/${p.userId}.json?auth=${FIREBASE_DB_SECRET}`, {
      method: 'PUT', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ id: p.id, ts: p.ts, officer: p.officer, zone: p.zone,
                             mission: p.mission, code: p.code, datetime: p.datetime })
    });
  }
}

// ── Image pipeline ───────────────────────────────────────────────────────────
async function handleImage(ev, userId) {
  const messageId = ev.message?.id;
  if (!messageId) return;

  // ดาวน์โหลดทันที
  const imgBuf = await downloadLineImage(messageId);
  if (!imgBuf) { console.error(`[IMG] immediate LINE download failed msgId=${messageId}`); return; }
  console.log(`[IMG] immediate download OK msgId=${messageId} size=${imgBuf.length}`);

  const rec = await findRecentRecord(userId);
  if (rec) {
    // ภาพมาหลัง text — process + overlay ทันที
    const processed = await processImage(imgBuf, rec);
    const url = await uploadCloudinary(processed, `patrol_${rec.id}`);
    if (url) await updatePatrolImage(rec.id, url);
  } else {
    // ภาพมาก่อน text — upload raw ไป Cloudinary pending แล้วเก็บ URL
    // ใช้ messageId เป็น key เพื่อ deduplicate กรณี LINE retry ซ้ำ
    const ts    = Date.now();
    const penId = `pending_${userId.slice(-8)}_${messageId}`;
    const url   = await uploadCloudinary(imgBuf, penId, 'sn_pathumwan_pending');
    if (url) await savePendingUrl(userId, url, ts, messageId);
    console.log(`[IMG] saved pending CLD msgId=${messageId} url=${url}`);
  }
}

async function savePendingUrl(userId, url, ts, key) {
  if (!FIREBASE_DB_SECRET || !userId) return;
  await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/pending_images/${userId}/${key}.json?auth=${FIREBASE_DB_SECRET}`, {
    method: 'PUT', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ url, ts })
  });
}

async function linkPendingImages(record) {
  if (!FIREBASE_DB_SECRET || !record.userId) return 0;
  try {
    const r = await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/pending_images/${record.userId}.json?auth=${FIREBASE_DB_SECRET}`);
    const pending = await r.json();
    if (!pending || typeof pending !== 'object') return 0;
    const cutoff = Date.now() - 300000; // ภายใน 5 นาที
    const items  = Object.values(pending)
      .filter(v => v?.url && v.ts > cutoff)
      .sort((a, b) => a.ts - b.ts);
    console.log(`linkPendingImages: ${items.length} pending for ${record.userId}`);
    if (!items.length) return 0;
    let count = 0;
    for (const item of items) {
      // ดาวน์โหลดจาก Cloudinary pending URL แล้วใส่ overlay
      const imgBuf   = await fetchImageFromUrl(item.url);
      if (!imgBuf) { console.error(`[LINK] fetch failed url=${item.url}`); continue; }
      const processed = await processImage(imgBuf, record);
      const suffix    = count > 0 ? `_${count}` : '';
      const url       = await uploadCloudinary(processed, `patrol_${record.id}${suffix}`);
      if (!url) continue;
      if (count === 0) await updatePatrolImage(record.id, url);
      else {
        await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/patrols/${record.id}/imageUrls/${count}.json?auth=${FIREBASE_DB_SECRET}`, {
          method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(url)
        });
      }
      count++;
    }
    // ลบ pending ทั้งหมดของ userId นี้
    await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/pending_images/${record.userId}.json?auth=${FIREBASE_DB_SECRET}`, {
      method: 'DELETE'
    });
    return count;
  } catch { return 0; }
}

async function processAndSaveImage(messageId, recordId, info, idx = 0) {
  console.log(`[IMG] start msgId=${messageId} recordId=${recordId} idx=${idx}`);
  const imgBuf = await downloadLineImage(messageId);
  if (!imgBuf) { console.error(`[IMG] downloadLineImage returned null for ${messageId}`); return; }
  console.log(`[IMG] downloaded ${imgBuf.length} bytes`);
  const processed = await processImage(imgBuf, info);
  console.log(`[IMG] processed ${processed?.length} bytes`);
  const suffix    = idx > 0 ? `_${idx}` : '';
  const imageUrl  = await uploadCloudinary(processed, `patrol_${recordId}${suffix}`);
  console.log(`[IMG] uploadCloudinary result: ${imageUrl}`);
  if (!imageUrl) return;
  // เก็บเป็น imageUrl (ภาพแรก) หรือ imageUrls array
  if (idx === 0) {
    await updatePatrolImage(recordId, imageUrl);
  } else {
    await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/patrols/${recordId}/imageUrls/${idx}.json?auth=${FIREBASE_DB_SECRET}`, {
      method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(imageUrl)
    });
  }
}

async function findRecentRecord(userId) {
  if (!userId || !FIREBASE_DB_SECRET) return null;
  try {
    const r = await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/user_last_patrol/${userId}.json?auth=${FIREBASE_DB_SECRET}`);
    const d = await r.json();
    if (!d || !d.ts) return null;
    const age = Date.now() - new Date(d.ts).getTime();
    return age <= 300000 ? d : null; // match ภายใน 5 นาที
  } catch { return null; }
}

async function downloadLineImage(messageId) {
  try {
    const r = await fetch(`https://api-data.line.me/v2/bot/message/${messageId}/content`, {
      headers: { 'Authorization': `Bearer ${LINE_CHANNEL_TOKEN}` }
    });
    if (!r.ok) {
      const body = await r.text().catch(() => '');
      console.error(`[LINE] download failed msgId=${messageId} status=${r.status} body=${body.slice(0,200)}`);
      return null;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    console.log(`[LINE] download OK msgId=${messageId} size=${buf.length}`);
    return buf;
  } catch(e) {
    console.error(`[LINE] download exception msgId=${messageId}:`, String(e));
    return null;
  }
}

async function processImage(buf, info) {
  try {
    const { default: sharp } = await import('sharp');
    const { readFileSync } = await import('fs');
    const { join, dirname } = await import('path');
    const { fileURLToPath } = await import('url');
    const __dirname = dirname(fileURLToPath(import.meta.url));
    const meta = await sharp(buf).metadata();
    const w    = Math.min(meta.width || 1200, 1200);
    const ts   = (info.ts || '').slice(0, 16).replace('T', ' ');
    const l1   = escXml(`${info.officer || ''}  ${info.zone || ''}`);
    const l2   = escXml(`${info.datetime || ts}  ${info.mission || ''}${info.code ? ' '+info.code : ''}  sn.pathumwan`);
    let fontFace = '';
    try {
      const fontB64 = readFileSync(join(__dirname, 'fonts', 'NotoSansThai-Regular.ttf')).toString('base64');
      fontFace = `<defs><style>@font-face{font-family:'Thai';src:url('data:font/truetype;base64,${fontB64}');}</style></defs>`;
    } catch { /* ใช้ font default ถ้าไม่เจอไฟล์ */ }
    const fontFamily = fontFace ? 'Thai, sans-serif' : 'sans-serif';
    const svg  = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="64">
      ${fontFace}
      <rect width="${w}" height="64" fill="rgba(0,0,0,0.72)"/>
      <text x="12" y="26" font-size="19" fill="#FFD700" font-family="${fontFamily}">${l1}</text>
      <text x="12" y="54" font-size="16" fill="white"   font-family="${fontFamily}">${l2}</text>
    </svg>`;
    return sharp(buf)
      .resize(w)
      .composite([{ input: Buffer.from(svg), gravity: 'south' }])
      .jpeg({ quality: 72 })
      .toBuffer();
  } catch {
    return buf; // fallback: upload original ถ้า sharp ไม่พร้อม
  }
}

function escXml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

async function fetchImageFromUrl(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) { console.error(`[fetchUrl] ${r.status} for ${url}`); return null; }
    return Buffer.from(await r.arrayBuffer());
  } catch(e) { console.error('[fetchUrl] exception:', String(e)); return null; }
}

async function uploadCloudinary(buf, publicId, folder = 'sn_pathumwan') {
  if (!CLD_CLOUD || !CLD_KEY || !CLD_SECRET) {
    console.error('CLD env missing:', { cloud: !!CLD_CLOUD, key: !!CLD_KEY, secret: !!CLD_SECRET });
    return null;
  }
  try {
    const ts     = Math.round(Date.now() / 1000);
    const sigStr = `folder=${folder}&public_id=${publicId}&timestamp=${ts}${CLD_SECRET}`;
    const sig    = crypto.createHash('sha1').update(sigStr).digest('hex');
    const b64    = Buffer.isBuffer(buf) ? buf.toString('base64') : Buffer.from(buf).toString('base64');
    const form   = new FormData();
    form.append('file',       `data:image/jpeg;base64,${b64}`);
    form.append('public_id',  publicId);
    form.append('folder',     folder);
    form.append('timestamp',  String(ts));
    form.append('api_key',    CLD_KEY);
    form.append('signature',  sig);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${CLD_CLOUD}/image/upload`, {
      method: 'POST',
      body:   form,
    });
    const d = await r.json();
    if (d.error) { console.error(`[CLD] error http=${r.status}:`, d.error.message); return null; }
    console.log(`[CLD] upload OK: ${d.secure_url}`);
    return d.secure_url || null;
  } catch(e) { console.error('[CLD] except:', String(e)); return null; }
}

async function updatePatrolImage(recordId, imageUrl) {
  if (!FIREBASE_DB_SECRET) return;
  await fetch(`${FIREBASE_DB_URL}/sn_pathumwan/patrols/${recordId}/imageUrl.json?auth=${FIREBASE_DB_SECRET}`, {
    method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(imageUrl)
  });
}

async function reply(token, text) {
  if (!LINE_CHANNEL_TOKEN || !token) return;
  await fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'POST',
    headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${LINE_CHANNEL_TOKEN}`},
    body: JSON.stringify({ replyToken: token, messages: [{ type: 'text', text }] })
  });
}
