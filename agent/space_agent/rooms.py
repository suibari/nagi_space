"""LiveKit に room があるかを確かめる（reduce-agent-sync-requests design D1）。Nagi Space を通さない。"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time

import aiohttp

TOKEN_TTL_S = 60


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def room_list_token(api_key: str, api_secret: str, now: float | None = None) -> str:
    """room の一覧だけを許したトークン。livekit-api に頼らず HS256 で署名する。"""
    issued = int(now if now is not None else time.time())
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    claims = _b64(json.dumps({"iss": api_key, "nbf": issued, "exp": issued + TOKEN_TTL_S,
                              "video": {"roomList": True}}).encode())
    signature = hmac.new(api_secret.encode(), f"{header}.{claims}".encode(), hashlib.sha256).digest()
    return f"{header}.{claims}.{_b64(signature)}"


def http_url(livekit_url: str) -> str:
    if livekit_url.startswith("wss://"):
        return "https://" + livekit_url[len("wss://"):]
    if livekit_url.startswith("ws://"):
        return "http://" + livekit_url[len("ws://"):]
    return livekit_url


class RoomWatcher:
    def __init__(self, http: aiohttp.ClientSession, api_key: str, api_secret: str) -> None:
        self.http, self.api_key, self.api_secret = http, api_key, api_secret

    async def any_room(self, livekit_url: str) -> bool:
        url = f"{http_url(livekit_url).rstrip('/')}/twirp/livekit.RoomService/ListRooms"
        token = room_list_token(self.api_key, self.api_secret)
        async with self.http.post(url, json={}, headers={"Authorization": f"Bearer {token}"},
                                  timeout=aiohttp.ClientTimeout(total=5)) as r:
            r.raise_for_status()
            body = await r.json()
        return bool(body.get("rooms"))
