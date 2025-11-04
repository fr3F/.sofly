import base64
import hashlib

def verify_scrypt_hash(stored_hash: str, password: str) -> bool:
    try:
        parts = stored_hash.split('$')
        if len(parts) != 4 or not stored_hash.startswith('scrypt:'):
            return False

        params_part = parts[0]  # 'scrypt:32768:8:1'
        salt_b64 = parts[1]
        key_b64 = parts[2]

        # parse params
        _, n_str, r_str, p_str = params_part.split(':')
        n = int(n_str)
        r = int(r_str)
        p = int(p_str)

        salt = base64.b64decode(salt_b64)
        key = base64.b64decode(key_b64)

        # derive key from password
        dk = hashlib.scrypt(password.encode('utf-8'), salt=salt, n=n, r=r, p=p, dklen=len(key))

        return dk == key

    except Exception as e:
        print("Erreur dans verify_scrypt_hash:", e)
        return False
