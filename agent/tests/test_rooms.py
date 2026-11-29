"""LiveKit の room の有無（reduce-agent-sync-requests design D1）。"""
import base64
import hashlib
import hmac
import json

import aiohttp
from aiohttp import web

from space_agent.rooms import RoomWatcher, http_url, room_list_token


def decode(part: str) -> dict:
    return json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))


def test_token_allows_only_room_list_and_is_signed():
    token = room_list_token("key", "secret", now=1000)
    header, claims, signature = token.split(".")
    assert decode(claims) == {"iss": "key", "nbf": 1000, "exp": 1060, "video": {"roomList": True}}
    expected = hmac.new(b"secret", f"{header}.{claims}".encode(), hashlib.sha256).digest()
    assert base64.urlsafe_b64decode(signature + "=" * (-len(signature) % 4)) == expected


def test_http_url():
    assert http_url("wss://x.livekit.cloud") == "https://x.livekit.cloud"
    assert http_url("ws://127.0.0.1:7880") == "http://127.0.0.1:7880"


async def test_any_room_calls_twirp():
    rooms = {"value": []}
    seen = {}

    async def list_rooms(request):
        seen["auth"] = request.headers.get("Authorization", "")
        return web.json_response({"rooms": rooms["value"]})

    app = web.Application()
    app.router.add_post("/twirp/livekit.RoomService/ListRooms", list_rooms)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = site._server.sockets[0].getsockname()[1]
    try:
        async with aiohttp.ClientSession() as http:
            watcher = RoomWatcher(http, "key", "secret")
            assert not await watcher.any_room(f"ws://127.0.0.1:{port}")
            rooms["value"] = [{"name": "space-1"}]
            assert await watcher.any_room(f"ws://127.0.0.1:{port}")
            assert seen["auth"].startswith("Bearer ")
    finally:
        await runner.cleanup()
