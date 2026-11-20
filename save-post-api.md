# Save Post API — Frontend Guide

> Backend endpoints for the Save (bookmark) feature. Use this to wire up the
> "Save" button on posts and the "ذخیره شده" (Saved) tab on the profile page.

## 1. Conventions

- **Base URL (dev):** `http://localhost:3000`
  The frontend dev server proxies `/api` and `/uploads` to the backend, so call
  the endpoints with relative paths (e.g. `authFetch("/api/posts/3/save")`).
- **Auth:** every endpoint requires a JWT.
  Send `Authorization: Bearer <token>`. The existing `authFetch` helper
  (`src/api/authFetch.ts`) already adds this header and redirects to login on
  `401` — reuse it.
- **Response envelope (success):**

  ```json
  { "success": true, "message": "...", "data": { ... } }
  ```

  `data` is `{ "isSaved": boolean }` for save/unsave and an array of posts for
  the saved-posts list. A `pagination` object is included on the list endpoint.
- **Response envelope (error):**

  ```json
  { "message": "Post not found" }
  ```

  The existing `handleResponse<T>` helper (`src/api/auth.ts`) already throws
  `new Error(message)` from this shape, so no extra work is needed.

### Error status codes

| Status | Meaning |
|--------|---------|
| `400`  | Invalid input (Zod), e.g. a non-numeric `postId`, or invalid `page`/`limit` |
| `401`  | Missing / invalid token |
| `404`  | Post not found |
| `500`  | Internal server error |

---

## 2. Data model

### `SavedPost`

| Field | Type | Notes |
|-------|------|-------|
| `user_id` | number | The user who saved the post |
| `post_id` | number | The saved post |
| `created_at` | ISO date string | When it was saved |

- Saving is **idempotent**: saving an already-saved post is a no-op (it won't
  create a duplicate).
- Unsaving a post that isn't saved is also a no-op.

---

## 3. Endpoints

### 3.1 Save a post

`PUT /api/posts/:postId/save`

Marks a post as saved for the current user. Idempotent.

**Path parameters**

| Param | Type | Description |
|-------|------|-------------|
| `postId` | number | Id of the post to save |

**200 response**

```json
{
  "success": true,
  "message": "Post saved successfully",
  "data": { "isSaved": true }
}
```

**404 response** (post does not exist)

```json
{ "message": "Post not found" }
```

### 3.2 Unsave a post

`DELETE /api/posts/:postId/save`

Removes the post from the current user's saved list. Idempotent.

**Path parameters**

| Param | Type | Description |
|-------|------|-------------|
| `postId` | number | Id of the post to unsave |

**200 response**

```json
{
  "success": true,
  "message": "Post removed from saved successfully",
  "data": { "isSaved": false }
}
```

### 3.3 Get my saved posts

`GET /api/users/me/saved?page=1&limit=10`

Returns the current user's saved posts, newest-save first.

**Query parameters**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `page` | number | `1` | 1-based page number |
| `limit` | number | `10` | Page size, `1..50` |

**200 response**

```json
{
  "success": true,
  "message": "Saved posts retrieved successfully",
  "data": [
    {
      "id": 7,
      "user_id": 3,
      "caption": "a nice desk setup",
      "is_close_friends": false,
      "comments_disabled": false,
      "created_at": "2026-11-19T18:30:00.000Z",
      "updated_at": "2026-11-19T18:30:00.000Z",
      "media": [
        { "id": 1, "post_id": 7, "image_url": "/uploads/posts/abc.jpg", "position": 0 }
      ],
      "hashtags": [
        { "post_id": 7, "hashtag_id": 2, "hashtag": { "id": 2, "name": "setup" } }
      ],
      "likeCount": 12,
      "isLiked": false,
      "isSaved": true
    }
  ],
  "pagination": { "page": 1, "limit": 10 }
}
```

The post shape matches the existing profile posts response (`PostDetails`), so
the same rendering code can be reused. `isSaved` is always `true` here.

---

## 4. TypeScript interfaces (drop-in)

```ts
export interface SavedPostState {
  isSaved: boolean;
}

export interface SavePostResponse {
  success: boolean;
  message: string;
  data: SavedPostState;
}
```

Reuse `PostDetails` from `src/types/profile.ts` for the saved-posts list and add
`isSaved`:

```ts
import type { PostDetails } from "./profile";

export type SavedPostDetails = PostDetails & {
  isSaved: boolean;
};

export interface SavedPostsInfo {
  success: boolean;
  message: string;
  data: SavedPostDetails[];
  pagination: {
    page: number;
    limit: number;
  };
}
```

### Suggested client (`src/api/save.ts`)

```ts
import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type { SavePostResponse, SavedPostsInfo } from "../types/save";

export async function savePost(postId: number): Promise<SavePostResponse> {
  const response = await authFetch(`/api/posts/${postId}/save`, {
    method: "PUT",
  });
  return handleResponse<SavePostResponse>(response);
}

export async function unsavePost(postId: number): Promise<SavePostResponse> {
  const response = await authFetch(`/api/posts/${postId}/save`, {
    method: "DELETE",
  });
  return handleResponse<SavePostResponse>(response);
}

export async function getSavedPosts(
  page = 1,
  limit = 10,
): Promise<SavedPostsInfo> {
  const response = await authFetch(
    `/api/users/me/saved?page=${page}&limit=${limit}`,
    { method: "GET" },
  );
  return handleResponse<SavedPostsInfo>(response);
}
```

---

## 5. Quick reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PUT | `/api/posts/:postId/save` | ✅ | Save a post (idempotent) |
| DELETE | `/api/posts/:postId/save` | ✅ | Unsave a post (idempotent) |
| GET | `/api/users/me/saved` | ✅ | List the current user's saved posts (paginated) |
