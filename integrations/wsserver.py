"""Shared by the servers of the Reken integrations (chat-server.py and block-party-server.py).
Python 3.8+, standard library only.

serve(pages, sockets, port) runs a server on one port that does three things:
  - serves a few files (pages) and nothing else, so the rest of the repository stays private
  - answers WebSockets on the urls in sockets, see messages() and send_all() for what a handler needs
  - /info.json and /qr.svg: the address other devices on the network can use to open a page, and a QR code for it.
    Add ?path=/some/page for another one of the pages.
"""
import asyncio, base64, hashlib, json, socket, struct
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent.parent  # the repository, pages are relative to it
TYPES = {'.html': 'text/html', '.js': 'text/javascript'}
GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'  # fixed by the WebSocket standard (RFC 6455)
MAX_MESSAGE = 64 * 1024
SEND_TIMEOUT = 5  # seconds a client may take to accept a message


# ---- A small QR code encoder: byte mode, error correction level L, versions 1 to 5 (up to 106 bytes) ----
DATA_WORDS = {1: 19, 2: 34, 3: 55, 4: 80, 5: 108}  # data codewords per version at level L
EC_WORDS = {1: 7, 2: 10, 3: 15, 4: 20, 5: 26}      # error correction codewords (one block)


def rs_remainder(data, degree):
    """Reed-Solomon error correction codewords, over GF(256) with polynomial 0x11D."""
    exp, log = [0] * 512, [0] * 256
    x = 1
    for i in range(255):
        exp[i] = x
        log[x] = i
        x <<= 1
        if x & 0x100:
            x ^= 0x11D
    for i in range(255, 512):
        exp[i] = exp[i - 255]
    mul = lambda a, b: 0 if a == 0 or b == 0 else exp[log[a] + log[b]]
    gen = [1]
    for i in range(degree):
        nxt = [0] * (len(gen) + 1)
        for j, c in enumerate(gen):
            nxt[j] ^= c
            nxt[j + 1] ^= mul(c, exp[i])
        gen = nxt
    rem = [0] * degree
    for byte in data:
        factor = byte ^ rem.pop(0)
        rem.append(0)
        for i in range(degree):
            rem[i] ^= mul(gen[i + 1], factor)
    return rem


def qr_matrix(text):
    """Returns the QR code for text as a list of rows of booleans (True is a dark module)."""
    data = text.encode()
    version = next((v for v in DATA_WORDS if len(data) <= DATA_WORDS[v] - 2), None)
    if version is None:
        raise ValueError('text too long for this QR encoder')
    size = 17 + 4 * version
    bits = '0100' + format(len(data), '08b') + ''.join(format(b, '08b') for b in data)
    capacity = DATA_WORDS[version] * 8
    bits += '0' * min(4, capacity - len(bits))
    bits += '0' * (-len(bits) % 8)
    words = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    pad = 0
    while len(words) < DATA_WORDS[version]:  # fill the rest with 0xEC, 0x11, 0xEC, ...
        words.append(0xEC if pad % 2 == 0 else 0x11)
        pad += 1
    codewords = words + rs_remainder(words, EC_WORDS[version])
    stream = ''.join(format(w, '08b') for w in codewords)

    fixed = [[False] * size for _ in range(size)]   # function modules: patterns and format bits
    base = [[False] * size for _ in range(size)]

    def put(x, y, dark):
        base[y][x] = dark
        fixed[y][x] = True

    for i in range(size):  # timing patterns
        put(6, i, i % 2 == 0)
        put(i, 6, i % 2 == 0)
    for cx, cy in ((3, 3), (size - 4, 3), (3, size - 4)):  # finder patterns with their separators
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < size and 0 <= y < size:
                    put(x, y, max(abs(dx), abs(dy)) not in (2, 4))
    if version >= 2:  # one alignment pattern
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                put(size - 7 + dx, size - 7 + dy, max(abs(dx), abs(dy)) != 1)
    put(8, size - 8, True)  # the always dark module
    for i in range(15):     # reserve the format bits
        for x, y in format_cells(i, size):
            fixed[y][x] = True

    cells, i = [], 0  # where each data bit goes, zigzag from the bottom right
    for right in range(size - 1, 0, -2):
        if right <= 6:  # the column pairs left of the vertical timing pattern are 5/4, 3/2 and 1/0
            right -= 1
        for vert in range(size):
            for j in range(2):
                x = right - j
                y = size - 1 - vert if ((right + 1) & 2) == 0 else vert
                if not fixed[y][x]:
                    cells.append((x, y))
    best = None
    for mask in range(8):
        m = [row[:] for row in base]
        for n, (x, y) in enumerate(cells):
            dark = n < len(stream) and stream[n] == '1'
            m[y][x] = dark != MASKS[mask](x, y)
        data_bits = (1 << 3) | mask  # error correction level L is 01
        rem = data_bits
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        fmt = ((data_bits << 10) | rem) ^ 0x5412
        for i in range(15):
            for x, y in format_cells(i, size):
                m[y][x] = (fmt >> i) & 1 == 1
        score = penalty(m)
        if best is None or score < best[0]:
            best = (score, m)
    return best[1]


def format_cells(i, size):
    """The two places where bit i of the format information is stored."""
    a = (8, i) if i < 6 else (8, 7) if i == 6 else (8, 8) if i == 7 else (7, 8) if i == 8 else (14 - i, 8)
    b = (size - 1 - i, 8) if i < 8 else (8, size - 15 + i)
    return a, b


MASKS = [lambda x, y: (x + y) % 2 == 0, lambda x, y: y % 2 == 0, lambda x, y: x % 3 == 0,
         lambda x, y: (x + y) % 3 == 0, lambda x, y: (x // 3 + y // 2) % 2 == 0,
         lambda x, y: x * y % 2 + x * y % 3 == 0, lambda x, y: (x * y % 2 + x * y % 3) % 2 == 0,
         lambda x, y: ((x + y) % 2 + x * y % 3) % 2 == 0]


def penalty(m):
    """Lower is better: long runs, 2x2 blocks, finder-like patterns and an uneven balance of dark and light make a code harder to read."""
    size, score = len(m), 0
    for grid in (m, [list(col) for col in zip(*m)]):
        for row in grid:
            run = 1
            for a, b in zip(row, row[1:]):
                run = run + 1 if a == b else 1
                score += 3 if run == 5 else 1 if run > 5 else 0
    for y in range(size - 1):
        for x in range(size - 1):
            if m[y][x] == m[y][x + 1] == m[y + 1][x] == m[y + 1][x + 1]:
                score += 3
    finder_like = ((1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0), (0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1))
    for grid in (m, [list(col) for col in zip(*m)]):  # a false finder pattern can confuse a scanner
        for row in grid:
            for x in range(size - 10):
                if tuple(map(int, row[x:x + 11])) in finder_like:
                    score += 40
    dark = sum(map(sum, m))
    return score + abs(dark * 20 - size * size * 10) // (size * size) * 10


def qr_svg(text):
    m, border = qr_matrix(text), 4
    size = len(m) + 2 * border
    squares = ''.join(f'M{x + border},{y + border}h1v1h-1z' for y, row in enumerate(m) for x, dark in enumerate(row) if dark)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" shape-rendering="crispEdges">'
            f'<rect width="{size}" height="{size}" fill="white"/><path d="{squares}" fill="black"/></svg>')


def lan_url(port, path='/'):
    """The address other devices on the network can use. Connecting a UDP socket sends nothing, it only picks the network."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))
            ip = s.getsockname()[0]
    except OSError:
        ip = '127.0.0.1'
    return f'http://{ip}:{port}{path}'



async def read_frame(reader):
    """Returns (opcode, payload) of one WebSocket frame, or None when the client has gone."""
    try:
        b1, b2 = await reader.readexactly(2)
        size = b2 & 0x7F
        if size == 126:
            size, = struct.unpack('>H', await reader.readexactly(2))
        elif size == 127:
            size, = struct.unpack('>Q', await reader.readexactly(8))
        if size > MAX_MESSAGE:
            return None
        mask = await reader.readexactly(4) if b2 & 0x80 else None
        data = bytearray(await reader.readexactly(size))
    except (asyncio.IncompleteReadError, ConnectionError):
        return None
    if mask:
        for i in range(size):
            data[i] ^= mask[i % 4]
    return b1 & 0x0F, bytes(data), bool(b1 & 0x80)


def frame(opcode, payload=b''):
    """A server frame. Servers do not mask."""
    n = len(payload)
    head = bytes([0x80 | opcode])
    if n < 126:
        head += bytes([n])
    elif n < 65536:
        head += bytes([126]) + struct.pack('>H', n)
    else:
        head += bytes([127]) + struct.pack('>Q', n)
    return head + payload


async def messages(reader, writer):
    """Yields the text of every WebSocket message until the client goes. Answers pings and the close."""
    text = b''
    while True:
        got = await read_frame(reader)
        if got is None:
            return
        opcode, payload, final = got
        if opcode == 8:  # close
            writer.write(frame(8, payload[:2]))
            return
        if opcode == 9:  # ping
            writer.write(frame(10, payload))
        elif opcode in (0, 1):  # text, possibly in pieces
            text += payload
            if len(text) > MAX_MESSAGE:
                return
            if final:
                done, text = text, b''
                yield done.decode(errors='replace')


async def send(writer, obj):
    """Sends obj as JSON text. Returns False when the client has gone."""
    try:
        writer.write(frame(1, json.dumps(obj).encode()))
        await asyncio.wait_for(writer.drain(), SEND_TIMEOUT)
        return True
    except (ConnectionError, asyncio.TimeoutError):  # gone, or too slow to read: drop it so nobody waits for it
        writer.close()
        return False


async def send_all(writers, obj):
    """Sends obj to a set of writers, or to the keys of a dict of writers, and forgets the ones that have gone."""
    group = list(writers)
    results = await asyncio.gather(*(send(w, obj) for w in group))
    for w, ok in zip(group, results):
        if not ok:
            writers.discard(w) if isinstance(writers, set) else writers.pop(w, None)


def serve(pages, sockets, port, title):
    """Runs the server until Ctrl-C. pages is {url: file}, files relative to the repository, the only ones that are served.
    sockets is {url: handler}, handler(reader, writer) is called for every WebSocket on that url."""

    async def handle(reader, writer):
        try:
            head = await asyncio.wait_for(reader.readuntil(b'\r\n\r\n'), 10)
            lines = head.decode('latin-1').split('\r\n')
            method, path, _ = lines[0].split(' ', 2)
            headers = {k.lower(): v.strip() for k, v in (l.split(':', 1) for l in lines[1:] if ':' in l)}
            path, _, query = path.partition('?')
            page = parse_qs(query).get('path', ['/'])[0]  # the page a QR code or address is for
            if page not in pages:
                page = '/'

            if path in sockets and headers.get('upgrade', '').lower() == 'websocket':
                origin = urlsplit(headers['origin']) if 'origin' in headers else None
                if origin and (origin.scheme not in ('http', 'https')
                               or origin.netloc.lower() != headers.get('host', '').lower()):
                    # a page from another site (or "null"), it is not ours; no Origin at all is a script, let it in
                    writer.write(b'HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n')
                    await writer.drain()
                    return
                accept = base64.b64encode(hashlib.sha1((headers['sec-websocket-key'] + GUID).encode()).digest()).decode()
                writer.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
                              f'Sec-WebSocket-Accept: {accept}\r\n\r\n').encode())
                await writer.drain()
                await sockets[path](reader, writer)
            elif method == 'GET' and path in ('/info.json', '/qr.svg'):
                body, kind = ((json.dumps({'url': lan_url(port, page)}), 'application/json') if path == '/info.json'
                              else (qr_svg(lan_url(port, page)), 'image/svg+xml'))
                body = body.encode()
                writer.write((f'HTTP/1.1 200 OK\r\nContent-Type: {kind}\r\nContent-Length: {len(body)}\r\n'
                              'Cache-Control: no-store\r\nConnection: close\r\n\r\n').encode() + body)
            elif method == 'GET' and path in pages:
                file = ROOT / pages[path]
                body = file.read_bytes()
                writer.write((f'HTTP/1.1 200 OK\r\nContent-Type: {TYPES[file.suffix]}; charset=utf-8\r\n'
                              f'Content-Length: {len(body)}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n').encode() + body)
            else:
                writer.write(b'HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n')
            await writer.drain()
        except (asyncio.TimeoutError, asyncio.IncompleteReadError, asyncio.LimitOverrunError, ConnectionError, KeyError, ValueError):
            pass
        finally:
            writer.close()

    async def main():
        server = await asyncio.start_server(handle, '0.0.0.0', port)
        print(f'{title} on http://localhost:{port}/  Other devices: {lan_url(port)}  (the page shows a QR code)  Ctrl-C to stop', flush=True)
        async with server:
            await server.serve_forever()

    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
