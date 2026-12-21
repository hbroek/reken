#!/usr/bin/env python3
"""The server for playing block-party.html with up to four players. Python 3.8+, standard library only.

    python3 integrations/block-party-server.py [port]

Then open http://localhost:8766/ . Other players scan the QR code on the page, or open http://<your-ip>:8766/
Without this server the page is a single player game, you can open it as a file or from any web host.

/game is a WebSocket. The server gives every player a seat: s, n, e or w (south, north, east, west), four at most.
It puts the seat of the player on every action the player sends, sends the action to all players and keeps a log of
the actions, so a player who joins later gets the game as it is. It does not know the rules of the game: every
page applies the actions in the same order with the same function.

A player sends {"a": {"k": "place", "x": 1.5, "z": 0.5, "color": "#e53935"}}.
The server sends {"t": "welcome", "seat": "n", "log": [...]} to a player who joins,
{"t": "seats", "seats": ["s", "n"]} to everybody when the players change,
{"t": "act", "a": {"k": "place", ..., "by": "n"}} to everybody for every action, and {"t": "full"} to a fifth player.
"""
import json, struct, sys
sys.dont_write_bytecode = True  # no __pycache__ folder in the repository
from wsserver import frame, messages, send, send_all, serve

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
PAGES = {
    '/': 'integrations/block-party.html',
    '/integrations/block-party.html': 'integrations/block-party.html',
    '/src/reken.js': 'src/reken.js',
}

players = {}   # the StreamWriter of every connected player -> its seat
game_log = []  # every action of the game
SEAT_ORDER = ['s', 'n', 'e', 'w']  # the first player sits south, the second north (opposite), then east and west
ACTIONS = {'place', 'erase', 'collect', 'clear', 'emote'}
FIELDS = {'k', 'x', 'z', 'color', 'id', 'text'}  # nothing else is kept, so an action is small
MAX_LOG = 20000


def seats():
    return sorted(players.values(), key=SEAT_ORDER.index)


async def game(reader, writer):
    seat = next((s for s in SEAT_ORDER if s not in players.values()), None)
    if seat is None:  # four players already
        await send(writer, {'t': 'full'})
        writer.write(frame(8, struct.pack('>H', 1000)))
        return
    players[writer] = seat
    await send(writer, {'t': 'welcome', 'seat': seat, 'log': game_log})
    await send_all(players, {'t': 'seats', 'seats': seats()})
    try:
        async for raw in messages(reader, writer):
            try:
                action = json.loads(raw)['a']
                if action['k'] not in ACTIONS:
                    continue
                # keep only the known fields, short, and take the seat from the connection, never from the client
                action = {k: (v if isinstance(v, (int, float, bool)) else str(v)[:50])
                          for k, v in action.items() if k in FIELDS and isinstance(v, (str, int, float, bool))}
            except (ValueError, KeyError, TypeError, AttributeError):
                continue
            action['by'] = seat
            game_log.append(action)
            del game_log[:-MAX_LOG]
            await send_all(players, {'t': 'act', 'a': action})
    finally:
        players.pop(writer, None)
        if not players:
            game_log.clear()  # an empty room starts a new game
        else:
            await send_all(players, {'t': 'seats', 'seats': seats()})


serve(PAGES, {'/game': game}, PORT, 'Block party server')
