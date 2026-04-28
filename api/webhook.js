const crypto = require('crypto');
const LINE_CHANNEL_TOKEN = process.env.LINE_CHANNEL_TOKEN || '';
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const FIREBASE_DB_URL = process.env.FIREBASE_DB_URL || 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app';
const FIREBASE_DB_SECRET = process.env.FIREBASE_DB_SECRET || '';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('Webhook OK');
  res.status(200).send('OK');
}
