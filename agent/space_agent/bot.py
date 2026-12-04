"""botたん（BOT-01〜06）。convo の会話に「名前: 発話」の文字を送り、返事の声を LiveKit に流す。"""
from __future__ import annotations

import asyncio
import json
from typing import Awaitable, Callable

import aiohttp
from livekit import rtc

from . import protocol
from .context import room_note
from .convo import ConvoClient
from .rtc import connect_safely, publish_safely

TTS_RATE = 24000
FRAME_SAMPLES = TTS_RATE // 50  # 20ms
ROOM_NOTE_DELAY_S = 2.0  # 入退室が続くときはまとめて伝える


class BotWorker:
    def __init__(self, space_id: str, kind: str, livekit_url: str, token: str, convo: ConvoClient,
                 log: Callable[[str], None], context: Callable[[str], Awaitable[str]] | None = None) -> None:
        self.space_id, self.kind, self.livekit_url, self.token = space_id, kind, livekit_url, token
        self.convo, self.log, self.context = convo, log, context
        self.room = rtc.Room()
        self.source = rtc.AudioSource(TTS_RATE, 1)
        self.sid: str | None = None
        self.ws: aiohttp.ClientWebSocketResponse | None = None
        self.reader: asyncio.Task | None = None
        self.failed = False
        self.closed = False
        self.room_sent = ""
        self.room_task: asyncio.Task | None = None

    async def start(self) -> None:
        # パブリックSpace は何人かで話す場、botたんSpace は二人きりの場（convo の使い方）
        # botたんSpace ではホストの最近の投稿を文脈として渡す（BOT-08。パブリックSpace では Nagi Space が空を返す）
        context = await self.context(self.space_id) if self.context and self.kind == "bot" else ""
        if context:
            self.log(f"ホストの最近の投稿を渡す（{context.count(chr(10) + '- ')} 件）")
        self.sid = await self.convo.create_session("space_bot" if self.kind == "bot" else "space", self.space_id,
                                                   context)
        self.ws = await self.convo.conversation(self.sid)
        await connect_safely(self.room, self.livekit_url, self.token, rtc.RoomOptions(auto_subscribe=False))
        track = rtc.LocalAudioTrack.create_audio_track("bot-tan", self.source)
        await self.room.local_participant.publish_track(
            track, rtc.TrackPublishOptions(source=rtc.TrackSource.SOURCE_MICROPHONE))
        self.reader = asyncio.create_task(self._read())
        if self.kind == "public":  # botたんSpace はホストと二人きりなので伝えない
            for event in ("participant_connected", "participant_disconnected", "participant_metadata_changed",
                          "participant_name_changed"):
                self.room.on(event, lambda *_: self._room_changed())
            self._room_changed(delay=0)
        self.log("botたんが参加した")

    def _room_changed(self, delay: float = ROOM_NOTE_DELAY_S) -> None:
        if self.room_task is not None and not self.room_task.done():
            self.room_task.cancel()
        self.room_task = asyncio.ensure_future(self._send_room(delay))

    async def _send_room(self, delay: float) -> None:
        """いま Space にいる人を convo に伝える（BOT-18）。返事のきっかけにはならない。"""
        await asyncio.sleep(delay)
        people = [(protocol.role_of(p.metadata), p.name or p.identity)
                  for p in self.room.remote_participants.values()
                  if p.identity not in (protocol.BOT_IDENTITY, protocol.CAPTIONS_IDENTITY)]
        note = room_note([(role, name) for role, name in people if role in ("host", "speaker", "listener")])
        if note == self.room_sent or self.ws is None or self.ws.closed:
            return
        try:
            await self.ws.send_str(json.dumps({"type": "context", "room": note}, ensure_ascii=False))
            self.room_sent = note
        except Exception as e:  # 切れていれば _read の側で退出を扱う
            self.log(f"⚠ 入室者を伝えられない: {type(e).__name__}")

    async def hear(self, name: str, text: str) -> None:
        """スピーカーの発話を、名前付きの文字で botたんに渡す（BOT-03）。"""
        if self.ws is not None and not self.ws.closed:
            await self.ws.send_str(json.dumps({"type": "input.text", "text": f"{name}: {text}"}, ensure_ascii=False))

    async def pause(self) -> None:
        """声がした。続くか分かるまで、いったん止める（BOT-04）。"""
        await self._control("pause")

    async def resume(self) -> None:
        """声は続かなかった（相づちや物音）。続きを話す。"""
        await self._control("resume")

    async def _control(self, action: str) -> None:
        if self.ws is not None and not self.ws.closed:
            await self.ws.send_str(json.dumps({"type": "control", "action": action}))

    async def interrupt(self) -> None:
        """人間が話し始めたら、botたんは話すのをやめる（BOT-04）。"""
        if self.ws is not None and not self.ws.closed:
            await self.ws.send_str(json.dumps({"type": "control", "action": "interrupt"}))

    async def _publish(self, payload: bytes, topic: str) -> None:
        await publish_safely(self.room, payload, topic, self.log)

    async def _read(self) -> None:
        assert self.ws is not None
        try:
            async for msg in self.ws:
                if msg.type == aiohttp.WSMsgType.BINARY:
                    parsed = protocol.parse_audio_out(msg.data)
                    if parsed:
                        await self._play(parsed[1])
                elif msg.type == aiohttp.WSMsgType.TEXT:
                    await self._event(json.loads(msg.data))
                elif msg.type in (aiohttp.WSMsgType.ERROR, aiohttp.WSMsgType.CLOSED):
                    break
        except Exception as e:  # convo との接続の失敗は、botたんの退出として扱う（BOT-06）
            self.log(f"⚠ botたんの会話が切れた: {type(e).__name__}")
        if not self.closed:
            self.failed = True
            self.log("⚠ convo との接続が切れたので、botたんを退出させる")
            await self.stop()

    async def _play(self, pcm: bytes) -> None:
        step = FRAME_SAMPLES * 2
        for i in range(0, len(pcm) - len(pcm) % 2, step):
            chunk = pcm[i:i + step]
            await self.source.capture_frame(rtc.AudioFrame(chunk, TTS_RATE, 1, len(chunk) // 2))

    async def _event(self, event: dict) -> None:
        kind = event.get("type")
        if kind == "reply.end":
            # 割り込まれたときは、実際に話したところまでを字幕にする（TRANS-01）
            text = (event.get("heard_text") if event.get("interrupted") else event.get("text")) or ""
            if text.strip():
                await self._publish(protocol.caption(protocol.BOT_IDENTITY, "botたん", text.strip()),
                                    protocol.CAPTION_TOPIC)
        elif kind == "audio.flush":
            self.source.clear_queue()
            await self._publish(protocol.bot_event("flush"), protocol.BOT_TOPIC)
        elif kind == "motion" and isinstance(event.get("category"), str):
            await self._publish(protocol.bot_event("motion", category=event["category"]), protocol.BOT_TOPIC)
        elif kind == "state":
            await self._publish(protocol.bot_event("state", phase=event.get("phase")), protocol.BOT_TOPIC)

    async def stop(self) -> None:
        if self.closed:
            return
        self.closed = True
        if self.room_task is not None:
            self.room_task.cancel()
        if self.reader is not None and self.reader is not asyncio.current_task():
            self.reader.cancel()
        if self.ws is not None:
            await self.ws.close()
        if self.sid is not None:
            try:
                await self.convo.delete_session(self.sid)
            except Exception as e:
                self.log(f"⚠ convo の会話を閉じられない: {type(e).__name__}")
        await self.room.disconnect()
        self.log("botたんが退出した")
