# 🚀 Smart Neuro Backend - Deployment Guide

## Quick Deployment Summary

| Platform | Cost | Time | Difficulty |
|----------|------|------|------------|
| **Vercel** | Free | 2 min | ⭐ Easy |
| **Railway** | $5-20/mo | 3 min | ⭐ Easy |
| **Render** | Free tier | 5 min | ⭐⭐ Medium |
| **AWS** | Variable | 15 min | ⭐⭐⭐ Hard |

---

## 🟦 OPTION 1: Deploy to Vercel (RECOMMENDED)

### Why Vercel?
✅ Perfect for Next.js
✅ Auto-deploys from GitHub
✅ Free tier available
✅ Handles serverless functions perfectly
✅ Global CDN

### Step 1: Push to GitHub

```bash
cd "d:\haed band\backend"

# Initialize git (if not done)
git init
git add .
git commit -m "Initial commit: Smart Neuro Backend"

# Create repo on github.com
# Then:
git remote add origin https://github.com/yourusername/smart-neuro-backend.git
git branch -M main
git push -u origin main
```

### Step 2: Create Vercel Account & Deploy

1. Go to **https://vercel.com/signup**
2. Sign up (using GitHub email)
3. Go to **https://vercel.com/new**
4. Import your GitHub repo
5. Click "Import"

### Step 3: Configure Environment Variables

In Vercel Dashboard:
1. Select your project
2. Go to **Settings → Environment Variables**
3. Add these variables:

```
DATABASE_URL = postgresql://user:password@host:port/database
RAZORPAY_KEY_ID = rzp_test_xxxxx
RAZORPAY_KEY_SECRET = xxxxx
GS_CLIENT_EMAIL = xxxx@developer.gserviceaccount.com
GS_PRIVATE_KEY = -----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
GS_SHEET_ID = xxxxxxxx
```

### Step 4: Deploy Database

You have 3 options:

#### Option A: Use Vercel Postgres (Easiest)
```bash
# In Vercel Dashboard:
# Storage → Postgres → Create
# Copy the connection string
```

#### Option B: Use Railway Postgres
```bash
# See Option 2 below
```

#### Option C: Use Supabase
```
https://supabase.com
- Create project
- Get connection string from "Database" settings
```

### Step 5: Run Migrations

```bash
# In your terminal:
npm run prisma:migrate

# This will create all tables in your Vercel database
```

### Step 6: Test Deployment

```bash
# Your backend is live at:
https://your-project.vercel.app

# Test it:
curl https://your-project.vercel.app/api/health
```

---

## 🚂 OPTION 2: Deploy to Railway (EASY ALTERNATIVE)

### Why Railway?
✅ Simple deployment
✅ Includes PostgreSQL
✅ Git auto-deploys
✅ $5/month free credit

### Step 1: Create Railway Account

1. Go to **https://railway.app**
2. Sign up with GitHub
3. Authorize Railway

### Step 2: Create New Project

1. Click "New Project"
2. Select "GitHub Repo"
3. Connect & select your `smart-neuro-backend` repo

### Step 3: Add PostgreSQL Database

1. In Railway dashboard: "+ Add Service"
2. Select "PostgreSQL"
3. Railway automatically sets `DATABASE_URL`

### Step 4: Add Environment Variables

In Railway Dashboard → Project Settings:

```
RAZORPAY_KEY_ID = rzp_test_xxxxx
RAZORPAY_KEY_SECRET = xxxxx
GS_CLIENT_EMAIL = xxxx@developer.gserviceaccount.com
GS_PRIVATE_KEY = (copy from Google Cloud)
GS_SHEET_ID = (copy from Google Sheet URL)
```

### Step 5: Deploy

```bash
# Push to GitHub (auto-deploys)
git push origin main

# Or deploy from Railway CLI:
npm i -g @railway/cli
railway login
railway up
```

### Step 6: Get Your URL

```
https://smart-neuro-backend.up.railway.app
```

---

## 🎨 OPTION 3: Deploy to Render

### Step 1: Sign Up

1. Go to **https://render.com**
2. Sign up with GitHub

### Step 2: Create New Web Service

1. Click "New +"
2. Select "Web Service"
3. Connect GitHub repository

### Step 3: Configure

```
Name: smart-neuro-backend
Environment: Node
Region: (choose closest to you)
Build Command: npm install && npm run prisma:generate
Start Command: npm start
```

### Step 4: Add Environment Variables

In Render Dashboard → Environment:

```
DATABASE_URL = (from Render PostgreSQL)
RAZORPAY_KEY_ID = rzp_test_xxxxx
RAZORPAY_KEY_SECRET = xxxxx
```

### Step 5: Deploy PostgreSQL

1. Create New → PostgreSQL
2. Copy database URL to `DATABASE_URL`

---

## ☁️ OPTION 4: Deploy to AWS (ADVANCED)

### Using AWS Lambda + RDS

1. Install Serverless: `npm i -g serverless`
2. Configure AWS credentials
3. Deploy with: `serverless deploy`

For detailed AWS guide, see: https://aws.amazon.com/blogs/compute/deploying-next-js-applications-on-aws-lambda/

---

## 📊 Post-Deployment Checklist

After deploying, verify everything:

```bash
# 1. Health check
curl https://your-backend-url/api/health

# 2. Test waitlist
curl -X POST https://your-backend-url/api/waitlist \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com"}'

# 3. Test Razorpay order creation
curl -X POST https://your-backend-url/api/razorpay/create-order \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","amount":4999}'

# 4. View admin dashboard
curl https://your-backend-url/api/admin/orders
```

---

## 🔐 Production Security Checklist

- [ ] Never commit `.env.local` (use .gitignore)
- [ ] Rotate Razorpay keys periodically
- [ ] Use HTTPS only (all platforms support this)
- [ ] Enable database backups
- [ ] Monitor error logs
- [ ] Setup rate limiting on endpoints
- [ ] Add API key authentication for admin endpoints
- [ ] Regular database backups
- [ ] Monitor Razorpay fraud alerts

---

## 💰 Cost Estimate (Monthly)

### Vercel + Vercel Postgres
```
Backend hosting: FREE
Database: $15-30
Monthly total: $15-30
```

### Railway
```
Backend + PostgreSQL: $5-20
Monthly total: $5-20
```

### Supabase + Vercel
```
Backend: FREE
Database: FREE (up to 500MB)
Monthly total: FREE → $25 as you scale
```

---

## 🎯 CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## 🔄 Database Backups

### Vercel Postgres Backup
```bash
# Automatic daily backups included
# Download from Vercel dashboard → Storage → Postgres → Backups
```

### Railway PostgreSQL Backup
```bash
# Create backup:
pg_dump $DATABASE_URL > backup.sql

# Restore:
psql $DATABASE_URL < backup.sql
```

### Manual Backup
```bash
# Export
pg_dump smart_neuro > /backups/backup-$(date +%Y%m%d).sql

# Import
psql smart_neuro < backup-20240101.sql
```

---

## 🚨 Troubleshooting Deployment

### Error: "DATABASE_URL not set"
```
✅ Add DATABASE_URL to environment variables in your platform
```

### Error: "Razorpay credentials missing"
```
✅ Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set
✅ Check they're not in quotes (e.g., don't use "rzp_test_...")
```

### Error: "Module not found"
```bash
# Rebuild:
npm run prisma:generate
npm run build
```

### Error: "Port already in use" (local testing)
```bash
# Kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

---

## 📈 Scaling Your Backend

As your users grow:

1. **Database**: Increase PostgreSQL storage/compute
2. **API**: Vercel/Railway auto-scales
3. **Caching**: Add Redis for performance
4. **Monitoring**: Setup Sentry error tracking
5. **Webhooks**: Add Razorpay webhook handlers

---

## 🎓 Learning Resources

- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **Vercel Docs**: https://vercel.com/docs
- **Prisma Docs**: https://www.prisma.io/docs/
- **Razorpay API**: https://razorpay.com/docs/api/
- **PostgreSQL**: https://www.postgresql.org/docs/

---

## 📞 Support & Troubleshooting

### Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| 502 Bad Gateway | Check database connection |
| 401 Unauthorized | Verify API keys |
| 409 Conflict | Email already exists |
| 500 Server Error | Check logs in deployment dashboard |

### Get Help

- Backend Logs: Check dashboard logs
- Database: Use Prisma Studio
- Razorpay: Check webhook logs
- Deployment: Check platform dashboard

---

## 🎉 Deployment Complete!

Your Smart Neuro Backend is now **LIVE** 🚀

**Next steps:**
1. Connect your frontend to the backend URL
2. Test all payment flows
3. Monitor error logs
4. Setup alerts for issues

---

**Made in India 🇮🇳 with ❤️**
Smart Neuro Headband - India's First AI Memory Assistant
