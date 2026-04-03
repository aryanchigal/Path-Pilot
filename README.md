# PathPilot MVP

AI-powered career roadmap platform for students.

## 1) Overall Architecture

- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Supabase (Auth + Postgres + APIs via JS client)
- **Routing**:
  - `/auth` -> signup/login
  - `/goals` -> choose predefined goal
  - `/dashboard` -> roadmap tasks + progress + streak
  - `/community` -> simple comments feed
- **AI roadmap generation (MVP)**:
  - `src/lib/roadmapService.js` uses local templates right now.
  - Later you can replace this with Claude/OpenAI calls without changing page flow.

## 2) Supabase Setup

1. Create a new project in Supabase.
2. Go to **SQL Editor** and run `supabase/schema.sql`.
3. In **Authentication -> Providers**, keep Email enabled.
4. In **Authentication -> URL Configuration**, add:
   - Site URL: `http://localhost:5173`
5. From **Project Settings -> API**, copy:
   - Project URL
   - `anon` public key
6. Copy `.env.example` to `.env` and fill values:

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## 3) Database Design

Core tables requested:

- `goals` (`id`, `name`)
- `roadmaps` (`id`, `goal_id`, `day_number`, `title`, `description`)
- `user_progress` (`id`, `user_id`, `roadmap_id`, `completed`)
- `comments` (`id`, `user_id`, `content`, `created_at`)

Auth users are handled by Supabase (`auth.users`).

Additional table used for profile + selected goal:

- `profiles` (`id`, `full_name`, `selected_goal_id`, `created_at`)

## 4) Frontend Code Structure

```text
src/
  components/
    AppLayout.jsx
    ProtectedRoute.jsx
  lib/
    supabase.js
    roadmapTemplates.js
    roadmapService.js
  pages/
    AuthPage.jsx
    GoalSelectionPage.jsx
    DashboardPage.jsx
    CommunityPage.jsx
  App.jsx
  main.jsx
  index.css
supabase/
  schema.sql
```

## 5) Supabase Query Examples Used

- **Signup/Login**: `supabase.auth.signUp`, `supabase.auth.signInWithPassword`
- **Store profile**: `supabase.from('profiles').upsert(...)`
- **Load goals**: `supabase.from('goals').select('*')`
- **Save generated roadmap**: `supabase.from('roadmaps').upsert(..., { onConflict: 'goal_id,day_number' })`
- **Load roadmap**: `supabase.from('roadmaps').select('*').eq('goal_id', selectedGoalId)`
- **Mark task complete**: `supabase.from('user_progress').upsert(..., { onConflict: 'user_id,roadmap_id' })`
- **Community comments**: `supabase.from('comments').insert(...)`, `select(...).order('created_at')`

## 6) Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## 7) MVP Notes

- This version is intentionally simple and uses Supabase client only (no custom backend).
- Roadmap generation is template-based now, but the service file is structured to plug in AI APIs later.
