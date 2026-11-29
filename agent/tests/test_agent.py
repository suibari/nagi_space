import asyncio
import time

from space_agent.__main__ import Agent
from space_agent.config import Config
from space_agent.convo import Capacity


class FakeWorker:
    started: list[str] = []
    stopped: list[str] = []

    def __init__(self, job, url, convo, log, context=None):
        self.id = job["spaceId"]
        self.alive = True
        self.bot_token = None

    def launch(self):
        FakeWorker.started.append(self.id)

    def desire(self, token):
        self.bot_token = token

    async def stop(self):
        FakeWorker.stopped.append(self.id)


def job(sid, started, bot=False):
    return {"spaceId": sid, "kind": "public", "startedAt": started, "bot": bot,
            "captionsToken": "c", **({"botToken": "b"} if bot else {})}


async def test_reconcile_starts_oldest_within_limit_and_stops_ended():
    FakeWorker.started, FakeWorker.stopped = [], []
    cfg = Config("http://space", "s", "http://convo", "login")
    agent = Agent(cfg, http=None, convo=None, worker_factory=FakeWorker)
    body = {"livekitUrl": "ws://lk", "jobs": [job("new", "2026-01-02"), job("old", "2026-01-01", bot=True),
                                              job("newest", "2026-01-03")]}
    await agent.reconcile(body, captions_max=2)
    # 字幕のつなぎの上限までは古い Space から受け持つ
    assert FakeWorker.started == ["old", "new"]
    assert agent.workers["old"].bot_token == "b" and agent.workers["new"].bot_token is None

    await agent.reconcile({"livekitUrl": "ws://lk", "jobs": [job("new", "2026-01-02")]}, captions_max=2)
    await asyncio.gather(*agent.stopping)
    assert FakeWorker.stopped == ["old"]
    assert set(agent.workers) == {"new"}


class FakeRooms:
    def __init__(self, result):
        self.result, self.calls = result, 0

    async def any_room(self, url):
        self.calls += 1
        if isinstance(self.result, Exception):
            raise self.result
        return self.result


def idle_agent(rooms):
    cfg = Config("http://space", "s", "http://convo", "login", idle_sync_interval_s=60)
    agent = Agent(cfg, http=None, convo=None, worker_factory=FakeWorker, rooms=rooms)
    agent.synced_once, agent.livekit_url = True, "wss://lk.example"
    agent.reported = Capacity(1, 2, 1, 2)
    agent.last_sync_ok = time.monotonic()
    return agent


async def test_should_sync_skips_only_when_nothing_is_happening():
    cap = Capacity(1, 2, 1, 2)
    # room も受け持ちも無く、空きも変わらず、間もない
    assert not await idle_agent(FakeRooms(False)).should_sync(cap)
    # room ができた
    assert await idle_agent(FakeRooms(True)).should_sync(cap)
    # 空きが変わった（convo が止まったなど）
    assert await idle_agent(FakeRooms(False)).should_sync(Capacity(0, 0, 0, 0))
    # 受け持っている Space がある
    busy = idle_agent(FakeRooms(False))
    busy.workers["x"] = FakeWorker(job("x", "2026-01-01"), "", None, None)
    assert await busy.should_sync(cap)
    # 何も無くても60秒ごとには同期する
    stale = idle_agent(FakeRooms(False))
    stale.last_sync_ok -= 61
    assert await stale.should_sync(cap)


async def test_should_sync_falls_back_when_rooms_are_unknown():
    cap = Capacity(1, 2, 1, 2)
    assert await idle_agent(FakeRooms(RuntimeError("down"))).should_sync(cap)
    assert await idle_agent(None).should_sync(cap)
    first = idle_agent(FakeRooms(False))
    first.synced_once = False
    assert await first.should_sync(cap)
