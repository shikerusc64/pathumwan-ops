#!/usr/bin/env python3
import sys, json, time, base64, os
import requests
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.backends import default_backend

BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DB_URL    = 'https://pathumwan-ops-default-rtdb.asia-southeast1.firebasedatabase.app'
DB_PATH   = 'sn_pathumwan/missions'
SCOPE     = 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email'
TOKEN_URL = 'https://oauth2.googleapis.com/token'

def get_access_token():
    key_data = json.loads(os.environ.get('FIREBASE_KEY_JSON') or open(os.path.join(BASE_DIR,'firebase_key.json')).read())
    now = int(time.time())
    header  = {'alg':'RS256','typ':'JWT'}
    payload = {'iss':key_data['client_email'],'scope':SCOPE,'aud':TOKEN_URL,'iat':now,'exp':now+3600}
    def b64(d): return base64.urlsafe_b64encode(json.dumps(d,separators=(',',':')).encode()).rstrip(b'=').decode()
    signing_input = f'{b64(header)}.{b64(payload)}'.encode()
    private_key = serialization.load_pem_private_key(key_data['private_key'].encode(),password=None,backend=default_backend())
    sig = private_key.sign(signing_input, padding.PKCS1v15(), hashes.SHA256())
    jwt_token = f'{signing_input.decode()}.{base64.urlsafe_b64encode(sig).rstrip(b"=").decode()}'
    resp = requests.post(TOKEN_URL, data={'grant_type':'urn:ietf:params:oauth:grant-type:jwt-bearer','assertion':jwt_token})
    resp.raise_for_status()
    return resp.json()['access_token']

def main():
    src = sys.argv[1] if len(sys.argv)>1 else os.path.join(BASE_DIR,'missions_import.json')
    with open(src,encoding='utf-8') as f: missions = json.load(f)
    print(f'พบ {len(missions)} ภารกิจ')
    token = get_access_token()
    print('Token: OK')
    for m in missions:
        mid = m.get('id') or f'mission_{int(time.time()*1000)}'
        url = f'{DB_URL}/{DB_PATH}/{mid}.json?access_token={token}'
        resp = requests.put(url, json=m)
        resp.raise_for_status()
        print(f'  ✓ {mid} → {resp.status_code}')
    print(f'✅ push {len(missions)} ภารกิจ เรียบร้อย')

if __name__ == '__main__': main()
