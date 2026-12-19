"""Create tiny original Anki packages for browser tests; Python 3.14+."""
from base64 import b64decode
from compression import zstd
from hashlib import sha1
from io import BytesIO
from pathlib import Path
import json
import sqlite3
import sys
import wave
from zipfile import ZIP_DEFLATED, ZipFile

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE col(id INTEGER PRIMARY KEY, models TEXT, decks TEXT);
CREATE TABLE notes(id INTEGER PRIMARY KEY, mid INTEGER, flds TEXT);
CREATE TABLE cards(id INTEGER PRIMARY KEY, nid INTEGER, did INTEGER, ord INTEGER);
""")
db.execute("INSERT INTO col VALUES (1, ?, ?)", (
    json.dumps({"1": {"id": 1, "name": "Basic", "flds": [{"name": "Front"}, {"name": "Back"}]}}),
    json.dumps({"1": {"id": 1, "name": "Fixture"}}),
))
db.execute("INSERT INTO notes VALUES (1, 1, ?)", (
    '<b>hello</b>\x1fxin&nbsp;chào <img src="local.png"> [sound:local.wav]',
))
db.execute("INSERT INTO cards VALUES (1, 1, 1, 0)")
db.commit()
audio = BytesIO()
with wave.open(audio, "wb") as w:
    w.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
    w.writeframes(b"\0" * 4000)
media = {
    "local.png": b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP1sAAAAASUVORK5CYII="),
    "local.wav": audio.getvalue(),
}


def varint(n):
    result = bytearray()
    while n > 127:
        result.append((n & 127) | 128)
        n >>= 7
    result.append(n)
    return bytes(result)


def field(n, value):
    if isinstance(value, int):
        return varint(n << 3) + varint(value)
    return varint(n << 3 | 2) + varint(len(value)) + value


for version in ("legacy", "modern"):
    with ZipFile(out / f"{version}-fixture.apkg", "w", ZIP_DEFLATED) as z:
        if version == "legacy":
            z.writestr("collection.anki21", db.serialize())
            z.writestr("media", json.dumps(dict(enumerate(media))))
        else:
            z.writestr("meta", field(1, 3))
            z.writestr("collection.anki21b", zstd.compress(db.serialize()))
            entries = b"".join(field(1, field(1, name.encode()) + field(2, len(data)) + field(3, sha1(data).digest()))
                               for name, data in media.items())
            z.writestr("media", zstd.compress(entries))
        for i, data in enumerate(media.values()):
            z.writestr(str(i), zstd.compress(data) if version == "modern" else data)
