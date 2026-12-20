# PrimeStay — Production Deployment Guide (Render + Vercel)

## 1. Push to Private GitHub Repository

Create a **private** repository on GitHub (for example `primestay`), then run:

```bash
git remote add origin https://github.com/<your-username>/<your-private-repo>.git
git branch -M main
git push -u origin main
```

> Verify `.env` and `server/.env` are NOT tracked (`git status` should never list them).

## 2. Deploy Backend on Render (`server/`)

1. Go to [Render](https://render.com) → **New +** → **Web Service** (or **Blueprint** using `render.yaml`).
2. Connect your private GitHub repository.
3. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm ci`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Set Environment Variables on Render:
   - `NODE_ENV=production`
   - `PORT=10000`
   - `TRUST_PROXY=true`
   - `MONGO_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<strong 64+ char random secret>` (generate via `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - `CLIENT_URL=https://<your-app>.vercel.app`
   - `ALLOWED_ORIGINS=https://<your-app>.vercel.app`
   - `BCRYPT_SALT_ROUNDS=12`
   - `ALLOW_SEED_RESET=false`
5. In **MongoDB Atlas → Network Access**, allow Render's outbound IPs (or `0.0.0.0/0` with strong DB credentials).
6. Verify backend is live at `https://<your-render-service>.onrender.com/api/health`.

## 3. Deploy Frontend on Vercel (`client/`)

1. Update `client/vercel.json` and replace `https://REPLACE_WITH_YOUR_RENDER_URL.onrender.com` with your actual Render backend URL (this proxies `/api/*` through Vercel so `HttpOnly` auth cookies work reliably as same-origin on Safari and mobile browsers).
2. Commit and push the updated `client/vercel.json`.
3. Go to [Vercel](https://vercel.com) → **Add New → Project** → import your private GitHub repo.
4. Configure:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Leave `VITE_API_URL` **empty** so API requests go through the `/api/*` proxy in `client/vercel.json`.
6. Deploy! Then copy your final `https://<your-app>.vercel.app` URL back into Render's `CLIENT_URL` and `ALLOWED_ORIGINS` env vars if different.
