# 🧠 Smart Neuro Backend - Complete Setup Guide

## 📋 Prerequisites

Before starting, you need:
- **Node.js 18+** (download from nodejs.org)
- **PostgreSQL 12+** or use PostgreSQL cloud service
- **Git** (for version control)
- **Razorpay Account** (free, for payments)
- **Google Cloud Account** (optional, for Google Sheets backup)

---

## 🚀 STEP 1: Database Setup

### Option A: Local PostgreSQL (Recommended for Development)

#### Windows
```bash
# Download PostgreSQL installer from postgresql.org
# Run installer, remember your password
# Default: user=postgres, password=your_password

# Open PowerShell as Admin and create database:
psql -U postgres
CREATE DATABASE smart_neuro;
\q
```

#### Mac
```bash
# Using Homebrew
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb smart_neuro
```

#### Linux
```bash
sudo apt-get install postgresql postgresql-contrib
sudo -u postgres psql
CREATE DATABASE smart_neuro;
\q
```

### Option B: Cloud PostgreSQL (Production)

Use **Railway.app**, **Vercel Postgres**, or **Supabase**:
```
Railway: https://railway.app
Vercel: https://vercel.com/postgres
Supabase: https://supabase.com
```

---

## 🔑 STEP 2: Get Razorpay API Keys

1. Go to **https://dashboard.razorpay.com**
2. Sign up / Login
3. Navigate to **Settings → API Keys**
4. Copy:
   - **Key ID** (starts with `rzp_test_` or `rzp_live_`)
   - **Key Secret** (keep SECRET!)

For testing, use **TEST mode** keys. Switch to LIVE mode in production.

---

## 📧 STEP 3: Setup Google Sheets (Optional)

If you want to backup waitlist to Google Sheets:

1. Go to **https://console.cloud.google.com**
2. Create new project: "Smart Neuro"
3. Enable **Google Sheets API**
4. Create **Service Account**:
   - Download JSON file
   - Copy: `client_email` & `private_key`
5. Create Google Sheet and share with service account email
6. Copy **Sheet ID** from URL

---

## 🏗️ STEP 4: Project Setup

### Clone/Create Project
```bash
# Navigate to your workspace
cd "d:\haed band\backend"

# Initialize as Git repo (optional)
git init

# Install dependencies
npm install
```

### Setup Environment Variables
```bash
# Copy example to .env.local
cp .env.example .env.local

# Edit .env.local with your credentials
# Windows: notepad .env.local
# Mac/Linux: nano .env.local
```

**Fill in these values:**
```
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/smart_neuro"
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxxxxxxx"
```

### Generate Prisma Client
```bash
npm run prisma:generate
```

### Run Database Migrations
```bash
npm run prisma:migrate
```

This creates tables: `Waitlist` and `Order`

---

## ✅ STEP 5: Verify Setup

### Test Database Connection
```bash
# Open Prisma Studio
npm run prisma:studio

# Should open UI at http://localhost:5555
# Shows database tables and data
```

### Start Development Server
```bash
npm run dev

# Output: ▲ Next.js 14.0.0
# Local:        http://localhost:3000
# Environments: .env.local
```

### Test API Health
```bash
# Open new terminal
curl http://localhost:3000/api/health

# Should return:
# {"success":true,"data":{"status":"healthy",...}}
```

---

## 🧪 STEP 6: Test All Endpoints

### 1. Test Waitlist
```bash
curl -X POST http://localhost:3000/api/waitlist \
  -H "Content-Type: application/json" \
  -d '{"name":"Rajesh Kumar","email":"rajesh@example.com"}'

# Expected Response:
# {"success":true,"data":{"id":"...","name":"Rajesh Kumar",...}}
```

### 2. Test Create Order
```bash
curl -X POST http://localhost:3000/api/razorpay/create-order \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","amount":4999,"name":"John Doe"}'

# Expected Response:
# {"success":true,"data":{"razorpayOrderId":"order_...",...}}
```

### 3. Test Admin Waitlist
```bash
curl http://localhost:3000/api/admin/waitlist

# Expected Response:
# {"success":true,"data":{"total":1,"count":1,"data":[...]}}
```

---

## 🛠️ STEP 7: Project Structure

```
backend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── waitlist/route.ts           # Waitlist signup
│   │   │   ├── razorpay/
│   │   │   │   ├── create-order/route.ts   # Create payment
│   │   │   │   └── verify-payment/route.ts # Verify payment
│   │   │   ├── admin/
│   │   │   │   ├── waitlist/route.ts       # Admin waitlist
│   │   │   │   └── orders/route.ts         # Admin orders
│   │   │   └── health/route.ts             # Health check
│   │   ├── layout.tsx                      # Root layout
│   │   └── page.tsx                        # Homepage
│   ├── lib/
│   │   ├── prisma.ts                       # DB client
│   │   ├── razorpay.ts                     # Razorpay integration
│   │   ├── googleSheets.ts                 # Google Sheets integration
│   │   └── utils.ts                        # Helper functions
│   └── middleware.ts                       # CORS middleware
├── prisma/
│   └── schema.prisma                       # Database schema
├── .env.example                            # Environment template
├── .env.local                              # Your secrets (DO NOT COMMIT)
├── .gitignore                              # Git ignore rules
├── package.json                            # Dependencies
├── tsconfig.json                           # TypeScript config
├── next.config.js                          # Next.js config
└── README.md                               # Documentation
```

---

## 🚀 STEP 8: Deploy to Production

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts and set environment variables in Vercel dashboard
```

### Deploy to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Create project
railway init

# Deploy
railway up

# Set environment variables
railway variables set DATABASE_URL="..."
railway variables set RAZORPAY_KEY_ID="..."
railway variables set RAZORPAY_KEY_SECRET="..."
```

### Deploy to Render

1. Push code to GitHub
2. Go to **render.com**
3. Create new **Web Service**
4. Connect GitHub repo
5. Set environment variables
6. Deploy

---

## 🔒 Security Checklist

- [ ] **.env.local never committed** (use .gitignore)
- [ ] Razorpay keys kept SECRET
- [ ] Database backups configured
- [ ] HTTPS enabled in production
- [ ] Admin endpoints protected (add JWT later)
- [ ] Input validation on all endpoints
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Logs monitored for errors

---

## 🐛 Troubleshooting

### Error: "P1000 Authentication failed"
```
❌ DATABASE_URL is incorrect
✅ Solution: Check your PostgreSQL credentials in .env.local
```

### Error: "Razorpay credentials not found"
```
❌ RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET missing
✅ Solution: Add keys to .env.local
```

### Error: "Email already registered"
```
❌ That email is already in waitlist
✅ Solution: Use different email or delete from admin API
```

### Error: "Payment signature verification failed"
```
❌ Payment not from Razorpay or tampered
✅ Solution: Check Razorpay keys are correct
```

### Port 3000 already in use
```bash
# On Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# On Mac/Linux
lsof -i :3000
kill -9 <PID>
```

---

## 📊 Database Commands

```bash
# View database in UI
npm run prisma:studio

# Run migrations
npm run prisma:migrate

# Reset database (⚠️ deletes data)
npx prisma migrate reset

# Export data
pg_dump smart_neuro > backup.sql

# Import data
psql smart_neuro < backup.sql
```

---

## 🎯 Next Steps After Setup

1. **Connect Frontend** to these APIs
2. **Add JWT Authentication** for admin endpoints
3. **Setup Email Notifications** with Nodemailer
4. **Add Rate Limiting** with express-rate-limit
5. **Build Admin Dashboard** UI
6. **Monitor Errors** with Sentry
7. **Setup CI/CD** with GitHub Actions

---

## 📞 Support

- Backend Documentation: See README.md
- API Endpoints: http://localhost:3000/api/health
- Prisma Docs: https://www.prisma.io/docs/
- Razorpay Docs: https://razorpay.com/docs/

---

## 🎉 Congratulations!

Your Smart Neuro Backend is now production-ready! 🚀

**Made in India 🇮🇳 with ❤️**
