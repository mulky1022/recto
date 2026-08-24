import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.db import db

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"

def test_auth_registration_and_login():
    # Register test user
    reg_data = {
        "username": "tester1",
        "email": "tester1@example.com",
        "password": "password123",
        "display_name": "Test User"
    }
    res = client.post("/api/auth/register", json=reg_data)
    assert res.status_code == 201
    token = res.json()["access_token"]
    assert token is not None
    assert res.json()["user"]["username"] == "tester1"

    # Login
    login_data = {
        "username": "tester1",
        "password": "password123"
    }
    login_res = client.post("/api/auth/login", json=login_data)
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

    # Get Current User
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "tester1@example.com"

def test_post_lifecycle_and_authorization():
    # Login as tester1
    res = client.post("/api/auth/login", json={"username": "tester1", "password": "password123"})
    token1 = res.json()["access_token"]
    headers1 = {"Authorization": f"Bearer {token1}"}

    # Create post
    post_data = {
        "title": "A Great Discussion on Typography",
        "content": "Exploring the nuances of Geist and negative letter spacing.",
        "image_url": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8",
        "community_id": "c-design-1"
    }
    post_res = client.post("/api/posts", json=post_data, headers=headers1)
    assert post_res.status_code == 201
    created_post = post_res.json()
    post_id = created_post["id"]
    assert created_post["title"] == "A Great Discussion on Typography"

    # Like post
    like_res = client.post(f"/api/posts/{post_id}/like", headers=headers1)
    assert like_res.status_code == 200
    assert like_res.json()["is_liked"] is True

    # Save post
    save_res = client.post(f"/api/posts/{post_id}/save", headers=headers1)
    assert save_res.status_code == 200
    assert save_res.json()["is_saved"] is True

    # Test Unauthorized user cannot edit/delete post
    res_alex = client.post("/api/auth/login", json={"username": "alexrivera", "password": "password123"})
    token_alex = res_alex.json()["access_token"]
    headers_alex = {"Authorization": f"Bearer {token_alex}"}

    bad_edit = client.put(f"/api/posts/{post_id}", json={"title": "Hacked Title"}, headers=headers_alex)
    assert bad_edit.status_code == 403

    bad_delete = client.delete(f"/api/posts/{post_id}", headers=headers_alex)
    assert bad_delete.status_code == 403

    # Authorized delete
    good_delete = client.delete(f"/api/posts/{post_id}", headers=headers1)
    assert good_delete.status_code == 200

def test_comment_and_nested_replies():
    # Login as alex
    res = client.post("/api/auth/login", json={"username": "alexrivera", "password": "password123"})
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Add top-level comment
    comment_data = {"content": "This is a root comment test."}
    c_res = client.post("/api/posts/p-post-1/comments", json=comment_data, headers=headers)
    assert c_res.status_code == 201
    parent_comment = c_res.json()
    parent_id = parent_comment["id"]

    # Add reply to that comment
    reply_data = {"content": "This is a nested reply test.", "parent_id": parent_id}
    r_res = client.post("/api/posts/p-post-1/comments", json=reply_data, headers=headers)
    assert r_res.status_code == 201
    assert r_res.json()["parent_id"] == parent_id

    # Fetch comments tree
    list_res = client.get("/api/posts/p-post-1/comments")
    assert list_res.status_code == 200
    assert isinstance(list_res.json(), list)

def test_search_and_communities():
    # Global search
    search_res = client.get("/api/search?q=Design")
    assert search_res.status_code == 200
    data = search_res.json()
    assert len(data["communities"]) > 0 or len(data["posts"]) > 0

    # Communities list
    comms_res = client.get("/api/communities")
    assert comms_res.status_code == 200
    assert len(comms_res.json()) >= 4
