# Stories API — Frontend Guide

> Backend endpoints for the Stories feature. Use this to wire up the story
> creation flow, story feed, and story viewer.

## 1. Conventions

- **Base URL (dev):** `http://localhost:3000`
  The frontend dev server proxies `/api` and `/uploads` to the backend, so
  call the endpoints with relative paths (e.g. `authFetch("/api/stories/feed")`).
- **Auth:** every endpoint requires a JWT.
  Send `Authorization: Bearer <token>`. The existing `authFetch` helper
  (`src/api/authFetch.ts`) already adds this header and redirects to login on
  `401` — reuse it.
- **Response envelope (success):**

  ```json
  { "success": true, "message": "...", "data": { ... } }
  ```

  `data` is an object or an array depending on the endpoint. `recordView` and
  `deleteStory` return `{ "success": true, "message": "..." }` with no `data`.
- **Response envelope (error):**

  ```json
  { "message": "Story not found" }
  ```

  The existing `handleResponse<T>` helper (`src/api/auth.ts`) already throws
  `new Error(message)` from this shape, so no extra work is needed.

### Error status codes

| Status | Meaning |
|--------|---------|
| `400`  | Invalid input (Zod) or invalid action (e.g. viewing your own story) |
| `401`  | Missing / invalid token |
| `403`  | Not the owner (viewers list, delete) |
| `404`  | Story or user not found (also returned when blocked / not allowed to view) |
| `500`  | Internal server error |

> **Important:** `404` is intentionally returned whenever the viewer is
> *not allowed* to see a story (blocked, private account without accepted
> follow, close-friends story without close-friend membership). Treat `404`
> as "invisible to me", not "does not exist".

---

## 2. Data model

### `StoryType`

```
IMAGE | VIDEO | TEXT
```

### Story lifecycle

- Every story gets `expires_at = created_at + 24h`.
- All list/feed endpoints **only return active (non-expired) stories**.
- A `StoryView` is recorded per `(user, story)` — used for `viewersCount`
  and the viewers list.

### Fields

| Field | Type | Notes |
|-------|------|-------|
| `id` | number | Story id |
| `type` | `StoryType` | IMAGE, VIDEO or TEXT |
| `mediaUrl` | `string \| null` | `/uploads/stories/<file>`. `null` for TEXT stories |
| `text` | `string \| null` | Story text (caption / TEXT content) |
| `isCloseFriends` | boolean | Visible only to the author's close friends |
| `createdAt` / `expiresAt` | ISO date string | |
| `viewersCount` | number | Number of users who viewed |
| `isViewed` | boolean | Whether the *current user* has viewed it |
| `author` | object | `{ id, user_name, display_name, profile_pic }` (feed / single story) |

---

## 3. Endpoints

### 3.1 Create a story

`POST /api/stories`

Content-Type: `multipart/form-data`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `type` | string | ✅ | `IMAGE` \| `VIDEO` \| `TEXT` |
| `media` | file | ⚠️ | Required for `IMAGE` and `VIDEO`. Ignored for `TEXT`. Max 20 MB. Allowed: JPEG, PNG, WebP, MP4, WebM, MOV. |
| `text` | string | ⚠️ | Required for `TEXT`. Optional otherwise. Max 2000 chars. |
| `isCloseFriends` | `"true"`/`"false"` | no | Defaults to `"false"` |

Example (`FormData`):

```ts
const formData = new FormData();
formData.append("type", "IMAGE");
formData.append("media", file);
formData.append("text", "hello!");
formData.append("isCloseFriends", "false");

const response = await authFetch("/api/stories", {
  method: "POST",
  body: formData,
});
```

**201 response**

```json
{
  "success": true,
  "message": "Story created successfully",
  "data": {
    "id": 7,
    "type": "IMAGE",
    "mediaUrl": "/uploads/stories/uuid.jpg",
    "text": "hello!",
    "isCloseFriends": false,
    "createdAt": "2026-11-19T18:30:00.000Z",
    "expiresAt": "2026-11-20T18:30:00.000Z",
    "viewersCount": 0,
    "isViewed": false
  }
}
```

### 3.2 Get my active stories

`GET /api/stories/me`

**200 response**

```json
{
  "success": true,
  "message": "Stories retrieved successfully",
  "data": [
    {
      "id": 7,
      "type": "IMAGE",
      "mediaUrl": "/uploads/stories/uuid.jpg",
      "text": "hello!",
      "isCloseFriends": false,
      "createdAt": "2026-11-19T18:30:00.000Z",
      "expiresAt": "2026-11-20T18:30:00.000Z",
      "viewersCount": 3,
      "isViewed": false
    }
  ]
}
```

### 3.3 Get the story feed

`GET /api/stories/feed`

Returns active stories of the current user **and** their accepted follows
(blocked users excluded, close-friends gated), grouped by author.

**200 response**

```json
{
  "success": true,
  "message": "Story feed retrieved successfully",
  "data": [
    {
      "author": {
        "id": 12,
        "user_name": "niki123",
        "display_name": "Niki",
        "profile_pic": "uploads/profiles/avatar.jpg"
      },
      "isOwnStory": false,
      "stories": [
        {
          "id": 7,
          "type": "IMAGE",
          "mediaUrl": "/uploads/stories/uuid.jpg",
          "text": "hello!",
          "isCloseFriends": false,
          "createdAt": "2026-11-19T18:30:00.000Z",
          "expiresAt": "2026-11-20T18:30:00.000Z",
          "viewersCount": 3,
          "isViewed": false
        }
      ]
    }
  ]
}
```

> Grouping is already done server-side: each element of `data` is one author.
> A group's `isOwnStory` is `true` for the current user.

### 3.4 Get a user's active stories

`GET /api/stories/user/:userId`

Respects privacy / block / close-friends (see §4). Returns an empty array when
the viewer is not allowed to see the account's stories.

**200 response** — same item shape as `3.2` (`data` is a flat array).

### 3.5 Get a single story

`GET /api/stories/:storyId`

> ⚠️ **Side effect:** viewing a story records a `StoryView` (unless it is your
> own story). If you want to control when views are counted, prefer `POST /view`.

**200 response**

```json
{
  "success": true,
  "message": "Story retrieved successfully",
  "data": {
    "id": 7,
    "type": "IMAGE",
    "mediaUrl": "/uploads/stories/uuid.jpg",
    "text": "hello!",
    "isCloseFriends": false,
    "createdAt": "2026-11-19T18:30:00.000Z",
    "expiresAt": "2026-11-20T18:30:00.000Z",
    "viewersCount": 3,
    "isViewed": true,
    "author": {
      "id": 12,
      "user_name": "niki123",
      "display_name": "Niki",
      "profile_pic": "uploads/profiles/avatar.jpg"
    }
  }
}
```

### 3.6 Record a story view

`POST /api/stories/:storyId/view`

Idempotent (upsert). Returns `400` if you try to view your own story.

**200 response**

```json
{ "success": true, "message": "Story view recorded successfully" }
```

### 3.7 Get story viewers

`GET /api/stories/:storyId/viewers`

Owner only (`403` otherwise).

**200 response**

```json
{
  "success": true,
  "message": "Story viewers retrieved successfully",
  "data": [
    {
      "userId": 5,
      "user_name": "sara",
      "display_name": "Sara",
      "profile_pic": "uploads/profiles/sara.jpg",
      "viewedAt": "2026-11-19T18:35:00.000Z"
    }
  ]
}
```

### 3.8 Delete a story

`DELETE /api/stories/:storyId`

Owner only (`403` otherwise). Also removes the media file from storage.

**200 response**

```json
{ "success": true, "message": "Story deleted successfully" }
```

---

## 4. Visibility rules (server-enforced)

For any story you request, the server already applies these rules and returns
`404` (or an empty array for the user list) when hidden:

1. **Block (either direction):** hidden.
2. **Private account:** only visible to accepted followers.
3. **Close friends (`isCloseFriends = true`):** only visible to the author's
   close friends.

You don't need to re-implement these checks on the frontend — just render what
the API returns.

---

## 5. TypeScript interfaces (drop-in)

Suggested types for `src/types/story.ts` / `storyViewer.ts`:

```ts
export type StoryType = "IMAGE" | "VIDEO" | "TEXT";

export interface StoryAuthor {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface StoryItem {
  id: number;
  type: StoryType;
  mediaUrl: string | null;
  text: string | null;
  isCloseFriends: boolean;
  createdAt: string;
  expiresAt: string;
  viewersCount: number;
  isViewed: boolean;
}

export interface StoryFeedGroup {
  author: StoryAuthor;
  isOwnStory: boolean;
  stories: StoryItem[];
}

export interface StoryDetail extends StoryItem {
  author: StoryAuthor;
}

export interface StoryViewer {
  userId: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
  viewedAt: string;
}
```

### Suggested client (`src/api/stories.ts`)

```ts
import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";

const BASE = "http://localhost:3000"; // or "" when using the Vite proxy

function fullUrl(path: string | null | undefined): string {
  if (!path) return "";
  return path.startsWith("/") ? `${BASE}${path}` : `${BASE}/${path}`;
}

export function createStory(data: {
  type: "IMAGE" | "VIDEO" | "TEXT";
  media?: File;
  text?: string;
  isCloseFriends?: boolean;
}) {
  const formData = new FormData();
  formData.append("type", data.type);
  if (data.media) formData.append("media", data.media);
  if (data.text) formData.append("text", data.text);
  formData.append("isCloseFriends", String(data.isCloseFriends ?? false));

  return authFetch("/api/stories", { method: "POST", body: formData });
}

export const getMyStories = () => authFetch("/api/stories/me");
export const getStoryFeed = () => authFetch("/api/stories/feed");
export const getUserStories = (userId: number) =>
  authFetch(`/api/stories/user/${userId}`);
export const getStory = (storyId: number) =>
  authFetch(`/api/stories/${storyId}`);
export const recordStoryView = (storyId: number) =>
  authFetch(`/api/stories/${storyId}/view`, { method: "POST" });
export const getStoryViewers = (storyId: number) =>
  authFetch(`/api/stories/${storyId}/viewers`);
export const deleteStory = (storyId: number) =>
  authFetch(`/api/stories/${storyId}`, { method: "DELETE" });
```

---

## 6. Mapping to the existing frontend mock

The current story UI (on the `origin/story` branch) uses in-memory
`StoryGroup` / `StorySlide` objects. Map the feed response to them like this:

| Backend (`StoryFeedGroup`) | Frontend (`StoryGroup`) |
|----------------------------|-------------------------|
| `author.id` | `id` → `String(author.id)`, `authorId` → `String(author.id)` |
| `author.display_name ?? author.user_name` | `authorName` |
| `fullUrl(author.profile_pic)` | `avatarUrl` |
| derive from latest `createdAt` | `ageLabel` |
| `stories[]` | `slides[]` |
| `isOwnStory` | `isOwnStory` |

| Backend (`StoryItem`) | Frontend (`StorySlide`) |
|-----------------------|-------------------------|
| `String(id)` | `id` |
| `fullUrl(mediaUrl)` | `imageUrl` |
| `text` | `caption` |
| `isCloseFriends` | `isCloseFriends` |
| `new Date(createdAt).getTime()` | `publishedAt` |
| `viewersCount` | `viewersCount` |

---

## 7. Quick reference

| Method | Path | Auth | Owner only |
|--------|------|------|------------|
| POST | `/api/stories` | ✅ | — |
| GET | `/api/stories/me` | ✅ | — |
| GET | `/api/stories/feed` | ✅ | — |
| GET | `/api/stories/user/:userId` | ✅ | — |
| GET | `/api/stories/:storyId` | ✅ | — |
| POST | `/api/stories/:storyId/view` | ✅ | — |
| GET | `/api/stories/:storyId/viewers` | ✅ | ✅ |
| DELETE | `/api/stories/:storyId` | ✅ | ✅ |
