# ArtByShreya — Step-by-Step Supabase Setup & GitHub Pages Guide

This guide connects your live **GitHub Pages** storefront (`https://kadamshreya2007-commits.github.io/ArtByShreya/`) to a free **Supabase** cloud database, image storage bucket, and secure admin login.

> **Important Security Rule:**
> - **SAFE to put in `config.js` / GitHub:** Your **Project URL** (`https://xxxxx.supabase.co`) and your **public `anon` / publishable key**.
> - **NEVER put in `config.js`, `index.html`, or GitHub:** Your **`service_role` / secret key**, database password, or admin password.

---

## Step 1 — Create Your Free Supabase Project (2 minutes)

1. Go to [https://supabase.com](https://supabase.com) and sign in (you can use your GitHub account).
2. Click **New project**.
3. Fill in:
   - **Name:** `ArtByShreya`
   - **Database Password:** Generate/save a strong password privately (you won't need to paste it into your website code).
   - **Region:** Choose the closest region (e.g., **Mumbai / ap-south-1**).
   - **Plan:** **Free**.
4. Click **Create new project** and wait ~1–2 minutes until it says **Active**.

---

## Step 2 — Create Tables, Storage Bucket & Security Rules

1. In your Supabase Dashboard left sidebar, open **SQL Editor** → **New query**.
2. Open [supabase/schema.sql](supabase/schema.sql) from your project folder, copy all of it, paste it into the SQL Editor, and click **Run**.
   - You should see: `Success. No rows returned`.
   - This creates:
     - `public.artworks` (shared gallery database table)
     - `public.feedback` (collector reviews table)
     - `public.admin_users` (list of authorized admin emails)
     - `artworks` **public Storage bucket** (stores uploaded painting photos with public HTTPS URLs)
     - **Row Level Security (RLS)** rules so anyone can *view* paintings, and *only* your verified admin account can add/edit/delete paintings or upload images.

---

## Step 3 — Seed Your Existing 12 Paintings (Preserves Everything)

1. Open **SQL Editor** → **New query** again.
2. Copy everything inside [supabase/seed.sql](supabase/seed.sql), paste it, and click **Run**.
   - This adds your existing 12 paintings and 3 initial reviews safely (`on conflict do nothing` means re-running never overwrites edits).
3. You can confirm by opening **Table Editor** → **`artworks`**.

---

## Step 4 — Create Your Private Admin Account

1. Go to **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter:
   - **Email:** Your real email address (e.g., `yourname@gmail.com`)
   - **Password:** Choose a strong private password (only you know it!)
   - Check **Auto Confirm User** so you can log in immediately.
3. Click **Create user**.
4. Next, authorize that email as an Admin in **SQL Editor** → **New query**:
   ```sql
   insert into public.admin_users (email)
   values ('yourname@gmail.com')
   on conflict (email) do nothing;
   ```
   *(Replace `yourname@gmail.com` with the exact email you just created.)*

---

## Step 5 — Connect Your Website (`config.js`)

1. In Supabase Dashboard, go to **Project Settings** → **API** (or **API Keys**).
2. Copy ONLY these two public values:
   - **Project URL** (looks like `https://abcdefghijkl.supabase.co`)
   - **anon public** / **publishable** key (starts with `eyJ...` or `sb_publishable_...`)
   - *(Do NOT copy the `service_role` or secret key!)*
3. Open [config.js](config.js) in your `ArtByShreya` folder and replace the two placeholders:
   ```js
   window.ARTBYSHREYA_CONFIG = Object.assign(
     {
       SUPABASE_URL: "https://YOUR_REAL_PROJECT_ID.supabase.co",
       SUPABASE_ANON_KEY: "YOUR_REAL_ANON_PUBLIC_KEY",
       STORAGE_BUCKET: "artworks"
     },
     window.ARTBYSHREYA_CONFIG || {}
   );
   ```
4. *(Optional for local Node server)*: You can also copy `.env.example` to `.env` and put the same two public values there. `.env` is ignored by Git (`.gitignore`).

---

## Step 6 — Test Locally & Migrate Any `localStorage` Paintings

1. Run your local server:
   ```powershell
   npm start
   ```
2. Open `http://localhost:3000`.
3. Click the **Lock (Admin)** icon in the top-right corner and sign in with your **Admin Email + Password** from Step 4.
4. Check the badge says **`● Supabase Cloud Live`**.
5. **If you previously added paintings locally in your browser's `localStorage`:**
   - Inside **Manage Works**, click **`☁ Import Local to Cloud`**.
   - It will automatically upload any base64 photos to Supabase Storage and add missing paintings to your online database without duplicating or overwriting existing ones!
6. Test adding a brand-new painting by uploading a photo file, editing a painting, toggling availability (`Available` / `Only Prints` / `Sold Out`), and deleting a test painting.

---

## Step 7 — Push Updates to GitHub Pages & Verify Live

Upload/commit these files to your GitHub repository `kadamshreya2007-commits/ArtByShreya`:
- `index.html`
- `artbyshreya.html`
- `config.js` *(contains ONLY public URL & anon key — safe for GitHub!)*
- `supabase-service.js`
- `supabase/schema.sql` *(reference)*
- `supabase/seed.sql` *(reference)*
- `server.js`
- `package.json`
- `.env.example`
- `.gitignore`
- `SUPABASE_SETUP.md`
- **Do NOT upload** `.env` or `backup-2026-12-19/`.
- All files in `images/` (including your 8 newer images `arjun.jpeg`, `deepika.jpeg`, `diwali.jpeg`, etc.) remain completely untouched!

Once GitHub Pages finishes publishing (~1–2 minutes):
1. Open `https://kadamshreya2007-commits.github.io/ArtByShreya/` in an **Incognito window** or on your **phone**.
2. Confirm all paintings load from Supabase.
3. Log into the Admin Portal on the live site, add or edit a test painting, refresh in another device/browser, and confirm the change appears instantly!

---

## Troubleshooting

- **"Setup Required: Connect Supabase" appears in Admin login:** `config.js` still has the placeholder URL/key. Replace both values and refresh.
- **"This account is signed in, but is not authorized in public.admin_users":** Run the SQL `insert into public.admin_users (email) values ('...');` from Step 4 using the exact email you signed in with.
- **Image upload fails with permission/RLS error:** Make sure you ran all of `supabase/schema.sql` (including Step 4 Storage policies) and your email is in `public.admin_users`.
- **Static images like `images/arjun.jpeg` on GitHub Pages:** Those work if `images/arjun.jpeg` is uploaded to your GitHub repo. Paintings uploaded through the **Admin Portal file picker** go directly to Supabase Storage and do **not** need to be uploaded to GitHub!
