def _register(client, email):
    res = client.post(
        "/api/tenants/register",
        json={
            "tenant_name": "Style Co",
            "owner_name": "Owner",
            "email": email,
            "password": "testpass123",
        },
    )
    return res.json()["token"]


def test_get_style_profile_creates_default_if_none_exists(client):
    token = _register(client, "style1@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/style-profile", headers=headers)
    assert res.status_code == 200
    assert res.json()["tone"] == "professional"


def test_upsert_style_profile_persists_changes(client):
    token = _register(client, "style2@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/style-profile",
        json={"tone": "witty", "vocabulary_rules": "no jargon", "formatting_rules": "short"},
        headers=headers,
    )
    assert res.status_code == 200
    assert res.json()["tone"] == "witty"

    res_get = client.get("/api/style-profile", headers=headers)
    assert res_get.json()["tone"] == "witty"
    assert res_get.json()["vocabulary_rules"] == "no jargon"


def test_style_profile_is_tenant_scoped(client):
    token_a = _register(client, "styleA@example.com")
    token_b = _register(client, "styleB@example.com")

    client.post(
        "/api/style-profile",
        json={"tone": "witty", "vocabulary_rules": "", "formatting_rules": ""},
        headers={"Authorization": f"Bearer {token_a}"},
    )

    res_b = client.get("/api/style-profile", headers={"Authorization": f"Bearer {token_b}"})
    assert res_b.json()["tone"] == "professional"  # B's default, unaffected by A's change