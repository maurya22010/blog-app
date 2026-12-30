from uuid import UUID

from app.config.settings import settings

SAMPLE_BLOG = {
    "title": "Getting Started with FastAPI",
    "description": "A concise guide to building clean REST APIs with FastAPI and SQLAlchemy.",
    "content": "<h2>Welcome</h2><p>FastAPI makes building modern APIs enjoyable.</p>",
    "category": "Technology",
    "image_url": "https://example.com/fastapi.png",
}


def test_unauthorized_blog_creation(client):
    res = client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    assert res.status_code in {401, 403}


def test_create_blog_success(auth_client):
    res = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    assert body["data"]["title"] == SAMPLE_BLOG["title"]
    assert body["data"]["category"] == "Technology"
    # Confirm IDs are valid UUIDv4 strings
    assert UUID(body["data"]["id"]).version == 4
    assert UUID(body["data"]["created_by"]).version == 4


def test_create_blog_sanitizes_xss(auth_client):
    payload = {
        **SAMPLE_BLOG,
        "title": "Security Best Practices",
        "content": "<p>Safe text</p><script>alert('xss')</script>",
    }
    res = auth_client.post(f"{settings.api_prefix}/blogs", json=payload)
    assert res.status_code == 201
    assert "<script>" not in res.json()["data"]["content"]
    assert "Safe text" in res.json()["data"]["content"]


def test_create_blog_duplicate_title(auth_client):
    first = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    assert first.status_code == 201

    second = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    assert second.status_code == 409
    assert "already exists" in second.json()["message"].lower()


def test_create_blog_validation_errors(auth_client):
    res = auth_client.post(
        f"{settings.api_prefix}/blogs",
        json={
            "title": "Hi",
            "description": "",
            "content": "<p>   </p>",
            "category": "",
            "image_url": "",
        },
    )
    assert res.status_code == 422
    errors = res.json()["errors"]
    assert "title" in errors
    assert "description" in errors
    assert "content" in errors
    assert "category" in errors
    assert "image_url" in errors


def test_update_blog(auth_client):
    create_res = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    blog_id = create_res.json()["data"]["id"]

    updated_payload = {
        **SAMPLE_BLOG,
        "title": "Mastering FastAPI Architecture",
        "category": "Tutorials",
    }
    res = auth_client.put(f"{settings.api_prefix}/blogs/{blog_id}", json=updated_payload)
    assert res.status_code == 200
    assert res.json()["data"]["title"] == "Mastering FastAPI Architecture"
    assert res.json()["data"]["category"] == "Tutorials"


def test_delete_blog(auth_client):
    create_res = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    blog_id = create_res.json()["data"]["id"]

    delete_res = auth_client.delete(f"{settings.api_prefix}/blogs/{blog_id}")
    assert delete_res.status_code == 200

    get_res = auth_client.get(f"{settings.api_prefix}/blogs/{blog_id}")
    assert get_res.status_code == 404
    assert "couldn't find" in get_res.json()["message"].lower()


def test_pagination_search_and_category_filter(auth_client):
    blogs = [
        {
            **SAMPLE_BLOG,
            "title": "React Hooks Deep Dive",
            "category": "Technology",
        },
        {
            **SAMPLE_BLOG,
            "title": "Design Systems 101",
            "category": "Design",
        },
        {
            **SAMPLE_BLOG,
            "title": "Advanced React Patterns",
            "category": "Technology",
        },
    ]
    for blog in blogs:
        r = auth_client.post(f"{settings.api_prefix}/blogs", json=blog)
        assert r.status_code == 201

    # Paginated list
    page_res = auth_client.get(f"{settings.api_prefix}/blogs?page=1&limit=2&sort=title&order=asc")
    assert page_res.status_code == 200
    page_data = page_res.json()["data"]
    assert page_data["total"] == 3
    assert page_data["total_pages"] == 2
    assert len(page_data["items"]) == 2
    assert page_data["items"][0]["title"] == "Advanced React Patterns"

    # Search by title
    search_res = auth_client.get(f"{settings.api_prefix}/blogs?search=React")
    assert search_res.status_code == 200
    assert search_res.json()["data"]["total"] == 2

    # Category filter
    cat_res = auth_client.get(f"{settings.api_prefix}/blogs?category=Design")
    assert cat_res.status_code == 200
    cat_data = cat_res.json()["data"]
    assert cat_data["total"] == 1
    assert cat_data["items"][0]["title"] == "Design Systems 101"


def test_upload_blog_image(auth_client):
    png_bytes = (
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00"
        b"\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82"
    )
    res = auth_client.post(
        f"{settings.api_prefix}/blogs/upload-image",
        files={"file": ("cover.png", png_bytes, "image/png")},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    assert "/uploads/" in body["data"]["image_url"]
    assert body["data"]["image_url"].endswith(".png")


def test_upload_blog_image_rejects_invalid_type(auth_client):
    res = auth_client.post(
        f"{settings.api_prefix}/blogs/upload-image",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert res.status_code == 400
    assert "valid image file" in res.json()["message"].lower()


def test_update_blog_duplicate_title_conflict(auth_client):
    first = auth_client.post(f"{settings.api_prefix}/blogs", json=SAMPLE_BLOG)
    second = auth_client.post(
        f"{settings.api_prefix}/blogs",
        json={**SAMPLE_BLOG, "title": "Second Unique Article"},
    )
    assert first.status_code == 201
    assert second.status_code == 201

    second_id = second.json()["data"]["id"]
    res = auth_client.put(
        f"{settings.api_prefix}/blogs/{second_id}",
        json={**SAMPLE_BLOG, "title": SAMPLE_BLOG["title"].lower()},
    )
    assert res.status_code == 409
    assert "already exists" in res.json()["message"].lower()


def test_list_blogs_empty_returns_zero_results(client):
    res = client.get(f"{settings.api_prefix}/blogs?search=no-matching-title")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["items"] == []
    assert data["total"] == 0
    assert data["total_pages"] == 1
