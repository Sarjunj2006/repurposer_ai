def test_register_creates_tenant_and_returns_token(client):
    res = client.post(
        "/api/tenants/register",
        json={
            "tenant_name": "Auth Test Co",
            "owner_name": "Owner",
            "email": "authtest1@example.com",
            "password": "testpass123",
        },
    )
    assert res.status_code == 200
    assert "token" in res.json()


def test_register_rejects_duplicate_email(client):
    payload = {
        "tenant_name": "Dup Co",
        "owner_name": "Owner",
        "email": "dupe@example.com",
        "password": "testpass123",
    }
    res1 = client.post("/api/tenants/register", json=payload)
    assert res1.status_code == 200

    res2 = client.post("/api/tenants/register", json=payload)
    assert res2.status_code == 400


def test_login_with_correct_credentials(client):
    client.post(
        "/api/tenants/register",
        json={
            "tenant_name": "Login Co",
            "owner_name": "Owner",
            "email": "login1@example.com",
            "password": "correctpass",
        },
    )
    res = client.post(
        "/api/login", json={"email": "login1@example.com", "password": "correctpass"}
    )
    assert res.status_code == 200
    assert "token" in res.json()


def test_login_with_wrong_password_fails(client):
    client.post(
        "/api/tenants/register",
        json={
            "tenant_name": "Login Co 2",
            "owner_name": "Owner",
            "email": "login2@example.com",
            "password": "correctpass",
        },
    )
    res = client.post(
        "/api/login", json={"email": "login2@example.com", "password": "wrongpass"}
    )
    assert res.status_code == 401


def test_protected_endpoint_rejects_missing_token(client):
    res = client.get("/api/content")
    assert res.status_code in (401, 403)


def test_protected_endpoint_rejects_garbage_token(client):
    res = client.get("/api/content", headers={"Authorization": "Bearer not-a-real-token"})
    assert res.status_code == 401