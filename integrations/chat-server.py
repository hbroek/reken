#!/usr/bin/env python3
"""A simple chat server for the chat page of Reken's data-stream. Python 3.8+, standard library only.

    python3 integrations/chat-server.py [port]

Then open http://localhost:8765/ . Anyone on your network can join at http://<your-ip>:8765/ , the page shows a QR code.

/chat is a WebSocket. Every message a client sends is sent to everybody, the sender included.
A client sends {"name": "Ann", "text": "hi"}.
Everybody receives {"name": "Ann", "text": "hi", "time": "14:03"}, or {"system": true, "text": "..."}.
The last 50 messages are sent to a client when it connects.
"""
import json, sys, time
sys.dont_write_bytecode = True  # no __pycache__ folder in the repository
from wsserver import messages, send, send_all, serve

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
PAGES = {
    '/': 'integrations/chat.html',
    '/integrations/chat.html': 'integrations/chat.html',
    '/src/reken.js': 'src/reken.js',
}

clients = set()  # the StreamWriter of every connected client
history = []     # the last 50 messages


async def broadcast(obj):
    history.append(obj)
    del history[:-50]
    await send_all(clients, obj)


async def chat(reader, writer):
    clients.add(writer)
    for old in history:
        await send(writer, old)
    await broadcast({'system': True, 'text': f'Someone joined, {len(clients)} online'})
    try:
        async for raw in messages(reader, writer):
            try:
                msg = json.loads(raw)
                name, body = str(msg['name'])[:30].strip(), str(msg['text'])[:1000].strip()
            except (ValueError, KeyError, TypeError):
                continue
            if name and body:
                await broadcast({'name': name, 'text': body, 'time': time.strftime('%H:%M')})
    finally:
        clients.discard(writer)
        await broadcast({'system': True, 'text': f'Someone left, {len(clients)} online'})


serve(PAGES, {'/chat': chat}, PORT, 'Chat server')
