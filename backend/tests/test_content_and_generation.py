from unittest.mock import patch


def _register(client, email):
    res = client.post(
        "/api/tenants/register",
        json={
            "tenant_name": "Gen Co",
            "owner_name": "Owner",
            "email": email,
            "password": "testpass123",
        },
    )
    return res.json()["token"]


def test_upload_and_list_content(client):
    token = _register(client, "content1@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Test blog content here"},
        headers=headers,
    )
    assert res.status_code == 200
    content_id = res.json()["content_id"]

    res_list = client.get("/api/content", headers=headers)
    assert res_list.status_code == 200
    ids = [c["content_id"] for c in res_list.json()]
    assert content_id in ids


@patch("app.routers.generation.generate_asset")
def test_generate_creates_assets_for_each_channel(mock_generate, client):
    mock_generate.return_value = "Mocked generated content"

    token = _register(client, "content2@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Some content"},
        headers=headers,
    )
    content_id = res.json()["content_id"]

    res_gen = client.post(
        f"/api/content/{content_id}/generate",
        json={"channels": ["tweet", "linkedin"]},
        headers=headers,
    )
    assert res_gen.status_code == 200
    assets = res_gen.json()
    assert len(assets) == 2
    assert {a["channel"] for a in assets} == {"tweet", "linkedin"}
    assert all(a["body"] == "Mocked generated content" for a in assets)
    assert mock_generate.called


@patch("app.routers.assets.generate_asset")
@patch("app.routers.generation.generate_asset")
def test_edit_asset_creates_version_history(mock_generate_gen, mock_generate_assets, client):
    mock_generate_gen.return_value = "Original content"
    mock_generate_assets.return_value = "Regenerated content"

    token = _register(client, "content3@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Content"},
        headers=headers,
    )
    content_id = res.json()["content_id"]

    res_gen = client.post(
        f"/api/content/{content_id}/generate",
        json={"channels": ["email"]},
        headers=headers,
    )
    asset_id = res_gen.json()[0]["asset_id"]

    res_patch = client.patch(
        f"/api/assets/{asset_id}",
        json={"body": "Edited content"},
        headers=headers,
    )
    assert res_patch.status_code == 200
    assert res_patch.json()["body"] == "Edited content"

    res_versions = client.get(f"/api/assets/{asset_id}/versions", headers=headers)
    assert res_versions.status_code == 200
    versions = res_versions.json()
    assert len(versions) == 1
    assert versions[0]["body"] == "Original content"


@patch("app.routers.generation.generate_asset")
def test_approve_and_delete_asset(mock_generate, client):
    mock_generate.return_value = "Content"

    token = _register(client, "content4@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Content"},
        headers=headers,
    )
    content_id = res.json()["content_id"]

    res_gen = client.post(
        f"/api/content/{content_id}/generate",
        json={"channels": ["tweet"]},
        headers=headers,
    )
    asset_id = res_gen.json()[0]["asset_id"]

    res_approve = client.patch(
        f"/api/assets/{asset_id}", json={"status": "approved"}, headers=headers
    )
    assert res_approve.json()["status"] == "approved"

    res_delete = client.delete(f"/api/assets/{asset_id}", headers=headers)
    assert res_delete.status_code == 200

    res_versions_after_delete = client.get(f"/api/assets/{asset_id}/versions", headers=headers)
    assert res_versions_after_delete.status_code == 404