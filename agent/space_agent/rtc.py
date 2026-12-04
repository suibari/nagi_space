"""LiveKit の room への出入り。"""
from __future__ import annotations

import asyncio
import contextlib

from livekit import rtc


async def connect_safely(room: rtc.Room, url: str, token: str, options: rtc.RoomOptions) -> None:
    """room につなぐ。つないでいる途中で取り消されても、つなぎ終わるのを待ってから抜ける。

    LiveKit の Python SDK は、接続の途中で待ちを取り消すと、中の部品（FFI）が「接続後の準備」を
    待ったまま時間切れになり、プロセスごと落ちる（2026-11-27、livekit 1.2.2 で確認）。
    """
    connect = asyncio.ensure_future(room.connect(url, token, options))
    try:
        await asyncio.shield(connect)
    except asyncio.CancelledError:
        with contextlib.suppress(Exception):
            await connect
        with contextlib.suppress(Exception):
            await room.disconnect()
        raise


async def publish_safely(room: rtc.Room, payload: bytes, topic: str, log) -> bool:
    """データメッセージを送る。送れなくても例外にしない。

    LiveKit のデータチャネルは張り直しの途中で一時的に送れなくなる（PublishDataError）。
    これを convo との切断と取り違えて botたんや字幕を止めていた（2026-12-03）ので、その1件を捨てるだけにする。
    """
    try:
        await room.local_participant.publish_data(payload, reliable=True, topic=topic)
        return True
    except Exception as e:
        log(f"⚠ データを送れなかった（捨てる）: {type(e).__name__}")
        return False
