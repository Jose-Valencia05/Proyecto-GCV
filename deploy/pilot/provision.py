"""Register the pilot accounts and grant credits once per account."""

import json
import os
from pathlib import Path
import secrets
import subprocess
import urllib.error
import urllib.request


ROOT = Path(__file__).resolve().parents[3]
CONFIG = Path(__file__).resolve().parent
ACCOUNTS = ROOT / "private" / "pilot-accounts.json"
API = "http://127.0.0.1:13000/api/backend/api"
GRANT = 10


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Session:
    def __init__(self):
        self.cookie = None
        self.key = None
        self.http = urllib.request.build_opener(NoRedirect())

    def request(self, endpoint, payload=None, extra_headers=None):
        headers = {"Accept": "application/json"}
        if self.cookie:
            headers["Cookie"] = self.cookie
        if self.key:
            headers["X-CV-Session"] = self.key
        if extra_headers:
            headers.update(extra_headers)
        data = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode()
        request = urllib.request.Request(API + endpoint, data=data, headers=headers)
        try:
            response = self.http.open(request, timeout=20)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            for candidate in response.headers.get_all("Set-Cookie", []):
                pair = candidate.split(";", 1)[0]
                if pair.startswith("GCV_SESSION="):
                    self.cookie = pair
            body = response.read()
            return response.status, json.loads(body) if body else {}

    def authenticate(self, method, account):
        status, token = self.request("/auth/csrf")
        if status != 200 or not isinstance(token.get("csrf"), str):
            raise RuntimeError("El proxy no devolvió el token CSRF.")
        return self.request(f"/auth/{method}", account, {"X-CSRF-TOKEN": token["csrf"]})


def accounts():
    ACCOUNTS.parent.mkdir(mode=0o700, exist_ok=True)
    try:
        with ACCOUNTS.open(encoding="utf-8") as file:
            return json.load(file)
    except FileNotFoundError:
        batch = secrets.token_hex(6)
        data = [
            {
                "email": f"piloto-gcv-{batch}-{number}@example.test",
                "fullName": f"Persona de prueba {number}",
                "password": secrets.token_urlsafe(27) + "aA1!",
            }
            for number in (1, 2)
        ]
        with open(ACCOUNTS, "x", encoding="utf-8", opener=lambda path, flags: os.open(path, flags, 0o600)) as file:
            json.dump(data, file, ensure_ascii=False, indent=2)
            file.write("\n")
        return data


def grant_credits(user_id):
    if type(user_id) is not int or user_id <= 0:
        raise ValueError("Identificador de cuenta inválido.")

    sql = f"""
START TRANSACTION;
SELECT id FROM tab_user WHERE id = {user_id} FOR UPDATE;
SET @grant_exists = EXISTS (
    SELECT 1 FROM tab_transaction_ledger
    WHERE user_id = {user_id} AND transaction_type = 'PILOT_GRANT'
);
INSERT INTO tab_transaction_ledger (user_id, transaction_type, amount_mxn, credits_altered)
SELECT id, 'PILOT_GRANT', 0, {GRANT} FROM tab_user
WHERE id = {user_id} AND NOT @grant_exists;
UPDATE tab_user SET download_credits = download_credits + {GRANT}
WHERE id = {user_id} AND NOT @grant_exists;
COMMIT;
"""
    subprocess.run(
        [
            "docker", "compose", "--env-file", str(ROOT / ".env"), "exec", "-T", "db",
            "sh", "-ec",
            'MYSQL_PWD="$MYSQL_PASSWORD" exec mysql --user="$MYSQL_USER" "$MYSQL_DATABASE" -N -s',
        ],
        cwd=CONFIG,
        input=sql,
        text=True,
        stdout=subprocess.DEVNULL,
        check=True,
    )


def main():
    for account in accounts():
        session = Session()
        status, profile = session.authenticate("register", account)
        if status == 400:
            status, profile = session.authenticate("login", account)
        if status not in (200, 201) or profile.get("user", {}).get("email") != account["email"]:
            raise RuntimeError(f"No se pudo autenticar una cuenta piloto. HTTP {status}.")
        session.key = profile["sessionKey"]
        status, wallet = session.request("/wallet/purchase/status")
        if status != 200 or wallet.get("available") is not False:
            raise RuntimeError("La disponibilidad de compras del piloto es incorrecta.")
        grant_credits(profile["user"]["id"])
        status, updated = session.request("/auth/me")
        if status != 200:
            raise RuntimeError("No se pudo verificar el saldo.")
        print(f'{account["email"]}: {updated["user"]["downloadCredits"]} créditos')
    print(f"Credenciales guardadas en {ACCOUNTS} con acceso privado.")


if __name__ == "__main__":
    main()
