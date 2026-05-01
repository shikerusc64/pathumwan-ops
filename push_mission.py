#!/usr/bin/env python3
"""
push_mission.py — Push missions ตรงเข้า Firebase Realtime Database
สน.ปทุมวัน | ใช้ Service Account Key (firebase_key.json)

Usage:
  python3 push_mission.py                  # push จาก missions_import.json
  python3 push_mission.py mission.json     # push จากไฟล์ที่ระบุ
"""

import sys, json, time, base64, os
import requests
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.backends import default_backend

# ─── Config ────────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
KEY_FILE   = os.path.join(BASE_DIR, 'firebase_key.json')
DB_URL     = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app'
DB_PATH    = 'sn_pathumwan/missions'
SCOPE      = 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email'
TOKEN_URL  = 'https://oauth2.googleapis.com/token'

# ─── Generate Google OAuth2 Access Token ───────────────────────────────────────
def get_access_token():
    with open(KEY_FILE) as f:
        key_data = json.load(f)

    now = int(time.time())
    header  = {'alg': 'RS256', 'typ': 'JWT'}
    payload = {
        'iss':   key_data['client_email'],
        'scope': SCOPE,
        'aud':   TOKEN_URL,
        'iat':   now,
        'exp':   now + 3600,
    }

    def b64(data):
        return base64.urlsafe_b64encode(
            json.dumps(data, separators=(',',':')).encode()
        ).rstrip(b'=').decode()

    signing_input = f'{b64(header)}.{b64(payload)}'.encode()

    private_key = serialization.load_pem_private_key(
        key_data['private_key'].encode(),
        password=None,
        backend=default_backend()
    )
    signature = private_key.sign(signing_input, padding.PKCS1v15(), hashes.SHA256())
    sig_b64   = base64.urlsafe_b64encode(signature).rstrip(b'=').decode()

    jwt_token = f'{signing_input.decode()}.{sig_b64}'

    resp = requests.post(TOKEN_URL, data={
        'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        'assertion':  jwt_token,
    })
    resp.raise_for_status()
    return resp.json()['access_token']

# ─── Push missions to Firebase ─────────────────────────────────────────────────
def push_missions(missions, token):
    results = []
    for m in missions:
        mid  = m.get('id') or f'mission_{int(time.time()*1000)}'
        url  = f'{DB_URL}/{DB_PATH}/{mid}.json?access_token={token}'
        resp = requests.put(url, json=m)
        resp.raise_for_status()
        results.append((mid, resp.status_code))
        print(f'  ✓ {mid} → {resp.status_code}')
    return results

# ─── Main ──────────────────────────────────────────────────────────────────────
def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE_DIR, 'missions_import.json')

    if not os.path.exists(src):
        print(f'ERROR: ไม่พบไฟล์ {src}')
        sys.exit(1)

    with open(src, encoding='utf-8') as f:
        missions = json.load(f)

    print(f'พบ {len(missions)} ภารกิจ จาก {os.path.basename(src)}')
    print('กำลังขอ Access Token...')
    token = get_access_token()
    print('Token: OK')
    print('กำลัง push...')
    push_missions(missions, token)
    print(f'\n✅ push {len(missions)} ภารกิจ เข้า Firebase เรียบร้อย')

if __name__ == '__main__':
    main()
