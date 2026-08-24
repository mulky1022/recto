import requests

BASE_URL = "http://127.0.0.1:8000"

def run_e2e_tests():
    print("--- 1. Testing Health Check ---")
    r = requests.get(f"{BASE_URL}/api/health")
    assert r.status_code == 200, f"Health check failed: {r.text}"
    print("[PASS] Health Check Passed")

    print("\n--- 2. Testing Authentication Flow ---")
    reg_payload = {
        "username": "e2e_user",
        "email": "e2e_user@example.com",
        "password": "Password123!",
        "display_name": "E2E Tester"
    }
    r = requests.post(f"{BASE_URL}/api/auth/register", json=reg_payload)
    if r.status_code == 400: # Already registered
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"username": "e2e_user", "password": "Password123!"})
    assert r.status_code in [200, 201], f"Auth failed: {r.text}"
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("[PASS] Registration and Login Passed")

    # Verify /api/auth/me
    r = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
    assert r.status_code == 200
    user_id = r.json()["id"]
    print(f"[PASS] Current User Verified: @{r.json()['username']} (ID: {user_id})")

    print("\n--- 3. Testing Communities API ---")
    r = requests.get(f"{BASE_URL}/api/communities")
    assert r.status_code == 200
    comms = r.json()
    assert len(comms) > 0
    target_comm = comms[0]
    print(f"[PASS] Loaded {len(comms)} communities. Testing join on r/{target_comm['name']}")

    # Join community
    r = requests.post(f"{BASE_URL}/api/communities/{target_comm['id']}/join", headers=headers)
    assert r.status_code == 200
    assert r.json()["is_member"] is True
    print("[PASS] Community Join Passed")

    print("\n--- 4. Testing Post Creation & Image Upload Simulation ---")
    post_payload = {
        "title": "E2E Production Test Post",
        "content": "Verifying full stack reactive interactions on RECTO forum.",
        "image_url": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800",
        "community_id": target_comm["id"]
    }
    r = requests.post(f"{BASE_URL}/api/posts", json=post_payload, headers=headers)
    assert r.status_code == 201
    post_id = r.json()["id"]
    print(f"[PASS] Post Created: ID {post_id}")

    # Like post
    r = requests.post(f"{BASE_URL}/api/posts/{post_id}/like", headers=headers)
    assert r.status_code == 200
    assert r.json()["is_liked"] is True
    print("[PASS] Post Liking Passed")

    # Bookmark post
    r = requests.post(f"{BASE_URL}/api/posts/{post_id}/save", headers=headers)
    assert r.status_code == 200
    assert r.json()["is_saved"] is True
    print("[PASS] Post Bookmarking Passed")

    print("\n--- 5. Testing Nested Comments ---")
    # Root comment
    r = requests.post(f"{BASE_URL}/api/posts/{post_id}/comments", json={"content": "Root comment from tester"}, headers=headers)
    assert r.status_code == 201
    comment_id = r.json()["id"]

    # Reply to comment
    r = requests.post(f"{BASE_URL}/api/posts/{post_id}/comments", json={"content": "Nested reply from tester", "parent_id": comment_id}, headers=headers)
    assert r.status_code == 201
    print("[PASS] Nested Comment & Reply Passed")

    print("\n--- 6. Testing Global Search ---")
    r = requests.get(f"{BASE_URL}/api/search?q=Production")
    assert r.status_code == 200
    search_data = r.json()
    assert len(search_data["posts"]) > 0
    print(f"[PASS] Search returned {len(search_data['posts'])} matching posts")

    print("\n--- 7. Testing Messaging ---")
    # Send message to alexrivera
    r = requests.post(f"{BASE_URL}/api/messages", json={"receiver_id": "u-alex-1", "content": "Hello Alex from E2E!"}, headers=headers)
    assert r.status_code == 201
    print("[PASS] Direct Message Sent Passed")

    # Retrieve conversation threads
    r = requests.get(f"{BASE_URL}/api/messages/conversations", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) > 0
    print(f"[PASS] Loaded {len(r.json())} active conversations")

    print("\n--- 8. Testing Notifications ---")
    r = requests.get(f"{BASE_URL}/api/notifications", headers=headers)
    assert r.status_code == 200
    print(f"[PASS] Notifications retrieved: {len(r.json())}")

    print("\n=======================================================")
    print(" ALL 8 FULL-STACK E2E VERIFICATION SUITES PASSED 100% ")
    print("=======================================================")

if __name__ == "__main__":
    run_e2e_tests()
