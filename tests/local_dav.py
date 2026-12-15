"""Optional loopback WebDAV integration fixture: wsgidav, cheroot and trustme."""
import secrets
from threading import Thread
from urllib.parse import urlsplit

import trustme
from cheroot.ssl.builtin import BuiltinSSLAdapter
from cheroot.wsgi import Server
from wsgidav.wsgidav_app import WsgiDAVApp


def start(root, url):
    folder = root / "dav"
    folder.mkdir()
    password = secrets.token_hex(24)
    app = WsgiDAVApp({
        "provider_mapping": {"/": str(folder)},
        "simple_dc": {"user_mapping": {"*": {"tester": {"password": password}}}},
        "http_authenticator": {"accept_basic": True, "accept_digest": False, "default_to_digest": False},
        "verbose": 0,
    })
    parsed = urlsplit(url)
    headers = [
        ("Access-Control-Allow-Origin", f"{parsed.scheme}://{parsed.netloc}"),
        ("Access-Control-Allow-Methods", "GET, PUT, OPTIONS"),
        ("Access-Control-Allow-Headers", "Authorization, Content-Type, If-Match, If-None-Match"),
        ("Access-Control-Expose-Headers", "ETag"),
    ]

    def cors(env, respond):
        if env["REQUEST_METHOD"] == "OPTIONS":
            respond("204 No Content", headers.copy())
            return []
        return app(env, lambda status, fields, exc=None: respond(status, fields + headers, exc))

    cert = trustme.CA().issue_cert("127.0.0.1")
    cert.cert_chain_pems[0].write_to_path(root / "server.crt")
    cert.private_key_pem.write_to_path(root / "server.key")
    server = Server(("127.0.0.1", 0), cors)
    server.ssl_adapter = BuiltinSSLAdapter(str(root / "server.crt"), str(root / "server.key"))
    server.prepare()
    Thread(target=server.serve, daemon=True).start()
    return server, f"https://127.0.0.1:{server.bind_addr[1]}/desk.json", password, folder / "desk.json"
