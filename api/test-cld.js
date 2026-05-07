import crypto from 'crypto';

// ทดสอบ Cloudinary upload โดยตรง — เปิด /api/test-cld ในเบราว์เซอร์
// ผลลัพธ์: JSON แสดงสถานะแต่ละขั้นตอน

const CLD_CLOUD  = process.env.CLOUDINARY_CLOUD_NAME  || '';
const CLD_KEY    = process.env.CLOUDINARY_API_KEY     || '';
const CLD_SECRET = process.env.CLOUDINARY_API_SECRET  || '';

export default async function handler(req, res) {
  const result = {
    env:    { cloud: !!CLD_CLOUD, key: !!CLD_KEY, secret: !!CLD_SECRET,
              cloudName: CLD_CLOUD || '(not set)' },
    steps:  []
  };

  // Step 1: ตรวจ env vars
  if (!CLD_CLOUD || !CLD_KEY || !CLD_SECRET) {
    result.steps.push({ step: 'env', status: 'FAIL', msg: 'Missing Cloudinary env vars' });
    return res.status(200).json(result);
  }
  result.steps.push({ step: 'env', status: 'OK' });

  // Step 2: สร้างภาพทดสอบขนาดเล็ก (1x1 pixel JPEG)
  const tinyJpeg = Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAARC' +
    'AABAAEDASIA2gABEQACEQADEQD/xAGiAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgsQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygYGRoQgj' +
    'QrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0' +
    'tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+foRAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1Lw' +
    'FWJy0QoWJDThJfEXGBkaJiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4' +
    'ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/AOgooA//2Q==',
    'base64'
  );
  result.steps.push({ step: 'create_test_image', status: 'OK', size: tinyJpeg.length });

  // Step 2.5: ตรวจ credentials ด้วย Cloudinary ping (GET /resources)
  try {
    const creds = Buffer.from(`${CLD_KEY}:${CLD_SECRET}`).toString('base64');
    const ping = await fetch(`https://api.cloudinary.com/v1_1/${CLD_CLOUD}/resources/image?max_results=1`, {
      headers: { 'Authorization': `Basic ${creds}` }
    });
    const pingData = await ping.json();
    if (ping.status === 401 || pingData.error) {
      result.steps.push({ step: 'credentials_check', status: 'FAIL', httpStatus: ping.status, error: pingData.error?.message || 'Unauthorized' });
      return res.status(200).json(result);
    }
    result.steps.push({ step: 'credentials_check', status: 'OK', httpStatus: ping.status });
  } catch(e) {
    result.steps.push({ step: 'credentials_check', status: 'EXCEPTION', error: String(e) });
    return res.status(200).json(result);
  }

  // Step 3: สร้าง signature
  const ts      = Math.round(Date.now() / 1000);
  const folder  = 'sn_pathumwan_test';
  const pubId   = `test_${ts}`;
  const sigStr  = `folder=${folder}&public_id=${pubId}&timestamp=${ts}${CLD_SECRET}`;
  const sig     = crypto.createHash('sha1').update(sigStr).digest('hex');
  result.steps.push({ step: 'signature', status: 'OK', sigStr: sigStr.replace(CLD_SECRET, '[SECRET]') });

  // Step 4: Upload (URL-based — ตัดปัญหา file encoding)
  try {
    const form = new FormData();
    form.append('file',       'https://res.cloudinary.com/demo/image/upload/sample.jpg');
    form.append('public_id',  pubId);
    form.append('folder',     folder);
    form.append('timestamp',  String(ts));
    form.append('api_key',    CLD_KEY);
    form.append('signature',  sig);

    const r = await fetch(`https://api.cloudinary.com/v1_1/${CLD_CLOUD}/image/upload`, {
      method: 'POST',
      body:   form,
    });
    const httpStatus = r.status;
    const rawText = await r.text();
    let d;
    try { d = JSON.parse(rawText); } catch(_) { d = { error: { message: rawText } }; }
    if (d.error) {
      result.steps.push({ step: 'upload', status: 'FAIL', httpStatus, error: d.error.message, raw: rawText.slice(0,500) });
    } else {
      result.steps.push({ step: 'upload', status: 'OK', url: d.secure_url, public_id: d.public_id });
      result.success = true;
      result.imageUrl = d.secure_url;
    }
  } catch(e) {
    result.steps.push({ step: 'upload', status: 'EXCEPTION', error: String(e) });
  }

  return res.status(200).json(result);
}
