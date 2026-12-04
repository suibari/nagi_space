from space_agent.context import room_note


def test_no_listeners_tells_not_to_address_everyone():
    note = room_note([("host", "すいばり"), ("speaker", "なぎ")])
    assert "ホストのすいばりさん" in note and "スピーカーのなぎさん" in note
    assert "聴衆はいない" in note and "みんな" in note


def test_counts_listeners():
    note = room_note([("host", "すいばり"), ("listener", "きくひと1"), ("listener", "きくひと2")])
    assert "聴衆が2人" in note
    # 聴衆の名前は伝えない
    assert "きくひと" not in note
