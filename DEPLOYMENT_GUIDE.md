# 🚀 RECTO — Production Deployment Guide
### Target Architecture: **Vercel (Frontend & Backend API) + Supabase (Database & Storage)**

This guide provides a comprehensive, step-by-step walkthrough to deploy the entire **RECTO Social Forum Platform** using **Vercel** and **Supabase**.

---

## 🏗️ Architecture Overview

```
                        ┌─────────────────────────────────────────┐
                        │              USER BROWSER               │
                        └───────────────────┬─────────────────────┘
                                            │
                    ┌───────────────────────┴───────────────────────┐
                    ▼                                               ▼
     ┌─────────────────────────────┐                 ┌─────────────────────────────┐
     │       Vercel Frontend       │                 │       Vercel Backend        │
     │   (React + Vite SPA)        │                 │    (FastAPI Serverless)     │
     │  https://recto.vercel.app   │──(REST API)────►│ https://recto-api.vercel.app│
     └─────────────────────────────┘                 └──────────────┬──────────────┘
                                                                    │
                                            ┌───────────────────────┴──────────────────────┐
                                            ▼                                              ▼
                             ┌─────────────────────────────┐                ┌─────────────────────────────┐
                             │    Supabase PostgreSQL      │                │   Supabase Storage Bucket   │
                             │ (Tables, Triggers, RLS)     │                │       ('recto-media')       │
                             └─────────────────────────────┘                └─────────────────────────────┘
```

---

## 📋 Prerequisites

1. A [GitHub](https://github.com/) account (with this repository pushed).
2. A [Supabase](https://supabase.com/) account.
3. A [Vercel](https://vercel.com/) account.
4. [Node.js 18+](https://nodejs.org/) and [Python 3.10+](https://python.org/) installed locally.

---

## 🗄️ Step 1: Set Up Supabase (Database & Storage)

### 1.1 Create a New Supabase Project
1. Log in to [Supabase Dashboard](https://supabase.com/dashboard).
2. Click **New Project**.
3. Fill in:
   - **Name**: `recto-production` (or any name you prefer)
   - **Database Password**: Enter a strong password (save it securely).
   - **Region**: Choose a region closest to your users.
4. Click **Create new project** and wait 1–2 minutes for initialization.

---

### 1.2 Run the PostgreSQL Schema & Triggers
1. In your Supabase project dashboard, open the **SQL Editor** tab (left sidebar icon with `>_`).
2. Click **New Query**.
3. Open the file [`supabase/schema.sql`](./supabase/schema.sql) in your project.
4. Copy the entire contents of `schema.sql`, paste it into the Supabase SQL Editor, and click **RUN**.
5. You should see `Success. No rows returned`.
6. Verify in the **Table Editor** that the following 10 tables exist:
   - `users`
   - `communities`
   - `community_members`
   - `posts`
   - `comments`
   - `likes`
   - `saved_posts`
   - `follows`
   - `notifications`
   - `messages`

---

### 1.3 Create the Storage Bucket for Media Uploads
1. Go to the **Storage** section (left sidebar).
2. Click **New Bucket**.
3. Name the bucket: `recto-media` (must match exactly).
4. Set **Public bucket** to **ON** (so uploaded avatars, post images, and banners are publicly viewable).
5. Click **Save bucket**.

---

### 1.4 Retrieve Supabase API Credentials
1. Go to **Project Settings** (gear icon at the bottom left) -> **API**.
2. Copy the following keys:
   - **Project URL**: `https://<your-project-ref>.supabase.co`
   - **service_role key (Secret)**: Required for backend serverless execution.
   - **anon / public key**: Standard public client key.

---

## ⚡ Step 2: Deploy Backend API to Vercel

The backend is built with FastAPI and pre-configured for Vercel Serverless deployment via [`backend/vercel.json`](./backend/vercel.json) and [`backend/api/index.py`](./backend/api/index.py).

### Method A: Deploy via Vercel Dashboard (Recommended)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New...** -> **Project**.
2. Import your GitHub repository.
3. Configure the Project Settings:
   - **Project Name**: `recto-api` (or similar)
   - **Framework Preset**: **Other**
   - **Root Directory**: Click **Edit** and select **`backend`**.
4. Expand **Environment Variables** and add the following:

| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | `production` | Enables production mode & strict CORS |
| `JWT_SECRET` | `your-32-char-random-jwt-secret-key-1234` | Secret string for hashing user auth tokens |
| `JWT_ALGORITHM` | `HS256` | Token hashing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `43200` | Token expiration (30 days) |
| `SUPABASE_URL` | `https://xyzcompany.supabase.co` | Your Supabase Project URL |
| `SUPABASE_KEY` | `eyJhbGciOi...` | Supabase `service_role` (or `anon`) key |
| `ALLOWED_ORIGINS` | `https://recto.vercel.app` | URL of your deployed frontend (update after Step 3) |

5. Click **Deploy**.
6. Once deployment finishes, copy your backend URL (e.g. `https://recto-api.vercel.app`).
7. Test the health endpoint by visiting: `https://recto-api.vercel.app/api/health`. You should receive:
   ```json
   {
     "status": "healthy",
     "service": "RECTO API",
     "version": "1.0.0",
     "environment": "production"
   }
   ```

---

## 💻 Step 3: Deploy Frontend to Vercel

The frontend is a Vite + React application configured with client-side SPA routing rewrites in [`frontend/vercel.json`](./frontend/vercel.json).

### Method A: Deploy via Vercel Dashboard

1. In the Vercel Dashboard, click **Add New...** -> **Project**.
2. Select the same GitHub repository.
3. Configure the Project Settings:
   - **Project Name**: `recto` (or `recto-frontend`)
   - **Framework Preset**: **Vite**
   - **Root Directory**: Click **Edit** and select **`frontend`**.
   - **Build Command**: `npm run build` (Default)
   - **Output Directory**: `dist` (Default)
4. Expand **Environment Variables** and add:

| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `https://recto-api.vercel.app` | The backend Vercel URL from Step 2 (NO trailing slash) |

5. Click **Deploy**.
6. Once deployed, copy your frontend production URL (e.g., `https://recto.vercel.app`).

---

## 🔗 Step 4: Link Frontend URL in Backend CORS

Now that your frontend has a live domain:
1. Go back to your **Backend Project** in Vercel (`recto-api`).
2. Go to **Settings** -> **Environment Variables**.
3. Update `ALLOWED_ORIGINS` to include your live frontend URL:
   ```env
   ALLOWED_ORIGINS=https://recto.vercel.app,https://recto-frontend.vercel.app
   ```
4. Go to **Deployments** -> Click the three dots `...` on the latest deployment -> Click **Redeploy** so the new CORS environment variable takes effect.

---

## 🔐 Environment Variables Quick Reference

### Backend (`backend/.env`)
```env
ENVIRONMENT=production
PORT=8000
JWT_SECRET=generate_a_random_32_character_string_here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=43200
SUPABASE_URL=https://[YOUR_PROJECT_ID].supabase.co
SUPABASE_KEY=eyJhbGciOi...[YOUR_SUPABASE_SERVICE_ROLE_OR_ANON_KEY]
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

### Frontend (`frontend/.env.production`)
```env
VITE_API_URL=https://your-backend-api.vercel.app
```

---

## 🛠️ Local Development Setup

To run both backend and frontend locally:

### 1. Backend:
```bash
cd backend
python -m venv venv
# Windows
.\venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔍 Troubleshooting Checklist

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **CORS Error** in browser console | `ALLOWED_ORIGINS` on backend does not match frontend domain | Add your frontend Vercel URL to `ALLOWED_ORIGINS` in backend Vercel settings and redeploy. |
| **404 on Page Refresh** (e.g., `/c/react`) | Client-side SPA routing not configured on Vercel | Verify [`frontend/vercel.json`](./frontend/vercel.json) exists with rewrite rules to `/index.html`. |
| **Image Uploads Fail** | Supabase storage bucket missing or private | Ensure the `recto-media` bucket exists in Supabase Storage and is set to **Public**. |
| **Database connection fails** | Invalid Supabase URL or Key | Double check `SUPABASE_URL` and `SUPABASE_KEY` in backend Vercel settings. |
| **Vercel Python Function Timeout** | Cold start or long request | Default serverless timeout is 10s (Hobby) or 60s (Pro). Ensure database queries use proper indexes. |

---

🎉 **Congratulations! Your RECTO platform is now live and fully operational on Vercel + Supabase!**
