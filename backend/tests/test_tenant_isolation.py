def register_tenant(client, tenant_name, email, password="testpass123"):
    res = client.post(
        "/api/tenants/register",
        json={
            "tenant_name": tenant_name,
            "owner_name": "Test Owner",
            "email": email,
            "password": password,
        },
    )
    assert res.status_code == 200
    return res.json()["token"]


def test_tenant_cannot_see_another_tenants_content(client):
    token_a = register_tenant(client, "Tenant A", "a@example.com")
    token_b = register_tenant(client, "Tenant B", "b@example.com")

    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Tenant A uploads content
    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Secret content for tenant A only"},
        headers=headers_a,
    )
    assert res.status_code == 200
    content_id = res.json()["content_id"]

    # Tenant B should NOT see it in their content list
    res_b_list = client.get("/api/content", headers=headers_b)
    assert res_b_list.status_code == 200
    tenant_b_content_ids = [c["content_id"] for c in res_b_list.json()]
    assert content_id not in tenant_b_content_ids

    # Tenant A should see it
    res_a_list = client.get("/api/content", headers=headers_a)
    tenant_a_content_ids = [c["content_id"] for c in res_a_list.json()]
    assert content_id in tenant_a_content_ids


def test_tenant_cannot_generate_assets_for_another_tenants_content(client):
    token_a = register_tenant(client, "Tenant C", "c@example.com")
    token_b = register_tenant(client, "Tenant D", "d@example.com")

    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    res = client.post(
        "/api/content/upload",
        json={"type": "blog_post", "raw_text": "Tenant C's private content"},
        headers=headers_a,
    )
    content_id = res.json()["content_id"]

    # Tenant B tries to generate from Tenant C's content_id — must fail
    res = client.post(
        f"/api/content/{content_id}/generate",
        json={"channels": ["linkedin"]},
        headers=headers_b,
    )
    assert res.status_code == 404


def test_tokens_carry_different_tenant_ids(client):
    token_a = register_tenant(client, "Tenant E", "e@example.com")
    token_b = register_tenant(client, "Tenant F", "f@example.com")
    assert token_a != token_b