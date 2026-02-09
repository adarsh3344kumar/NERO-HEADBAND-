# Smart Neuro Headband - Complete Project Setup Guide

## 🎯 Project Overview
Complete full-stack application for Smart Neuro Headband pre-orders with:
- ✅ Next.js 14 Backend (TypeScript)
- ✅ SQLite Database with Prisma ORM
- ✅ Razorpay Payment Integration
- ✅ Complete Frontend (HTML/CSS/JavaScript)
- ✅ Admin Dashboard
- ✅ Email Waitlist System

---

## 📁 Project Structure

```
d:\haed band\backend\
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/route.ts          # Health check endpoint
│   │   │   ├── waitlist/route.ts        # Email waitlist signup
│   │   │   ├── razorpay/
│   │   │   │   ├── create-order/        # Create payment order
│   │   │   │   └── verify-payment/      # Verify payment signature
│   │   │   └── admin/
│   │   │       ├── waitlist/            # View all waitlist entries
│   │   │       └── orders/              # View all orders
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── lib/
│   │   ├── razorpay.ts                  # Razorpay utilities
│   │   ├── googleSheets.ts              # Google Sheets integration
│   │   ├── db.ts                        # Database helpers
│   │   └── email.ts                     # Email service
│   └── types/
│       └── index.ts                     # TypeScript types
├── prisma/
│   ├── schema.prisma                    # Database schema
│   └── dev.db                           # SQLite database
├── public/
│   ├── index.html                       # Frontend HTML
│   ├── styles.css                       # Frontend Styles
│   ├── script.js                        # Frontend JavaScript
│   └── favicon.ico
├── .env                                 # Environment variables
├── .env.local                           # Local override
├── .env.example                         # Template
├── tsconfig.json                        # TypeScript config
├── next.config.js                       # Next.js config
├── package.json                         # Dependencies
├── README.md                            # Documentation
└── DEPLOYMENT.md                        # Deployment guide
```

---

## 🗄️ Database Schema

### Waitlist Model
```typescript
model Waitlist {
  id        String   @id @default(uuid())
  name      String?
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Order Model
```typescript
model Order {
  id                String   @id @default(uuid())
  email             String
  amount            Int      // Amount in paise (₹4999 = 499900)
  razorpayOrderId   String   @unique
  razorpayPaymentId String?
  razorpaySignature String?
  status            String   @default("CREATED")
  customerName      String?
  phoneNumber       String?
  address           String?
  notes             String?
  quantity          Int      @default(1)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

---

## 🚀 API Endpoints

### 1. **Waitlist Management**
#### POST /api/waitlist
Join the waitlist
```json
{
  "email": "user@example.com"
}
```

#### GET /api/waitlist
Get waitlist statistics
```json
{
  "stats": {
    "totalWaitlist": 150,
    "totalOrders": 45,
    "totalRevenue": 2249550
  }
}
```

---

### 2. **Payment Processing**
#### POST /api/razorpay/create-order
Create a Razorpay payment order
```json
{
  "amount": 499900,
  "quantity": 1,
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+919876543210"
}
```

Response:
```json
{
  "orderId": "order_xxxxx",
  "amount": 499900,
  "currency": "INR"
}
```

#### POST /api/razorpay/verify-payment
Verify payment signature
```json
{
  "orderId": "order_xxxxx",
  "paymentId": "pay_xxxxx",
  "signature": "signature_xxxxx"
}
```

---

### 3. **Admin APIs**
#### GET /api/admin/waitlist
Get all waitlist entries
```json
{
  "waitlist": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2026-02-04T10:30:00Z"
    }
  ]
}
```

#### GET /api/admin/orders
Get all orders
```json
{
  "orders": [
    {
      "id": "uuid",
      "email": "john@example.com",
      "amount": 499900,
      "razorpayOrderId": "order_xxxxx",
      "paymentStatus": "PAID",
      "customerName": "John Doe",
      "quantity": 1,
      "createdAt": "2026-02-04T10:30:00Z"
    }
  ]
}
```

---

### 4. **Health Check**
#### GET /api/health
Check backend status
```json
{
  "status": "healthy",
  "timestamp": "2026-02-04T10:30:00Z",
  "database": "connected"
}
```

---

## 🌐 Frontend Features

### Pages
- **Home Page** - Hero section with product info
- **Features Section** - Key features showcase (4 feature cards)
- **Waitlist Form** - Email signup with validation
- **Pre-Order Section** - Payment form with Razorpay integration
- **Stats Dashboard** - Real-time statistics
- **Admin Panel** - Hidden admin dashboard (access via #admin)

### Admin Dashboard Access
1. Navigate to: `http://localhost:3000/#admin`
2. Enter password: `admin123`
3. View:
   - All waitlist entries
   - All pre-orders
   - Real-time statistics

### Frontend Features
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time price calculation
- ✅ Payment gateway integration (Razorpay)
- ✅ Email validation
- ✅ Success/Error notifications
- ✅ Loading states
- ✅ Smooth animations
- ✅ Admin dashboard with data tables

---

## ⚙️ Configuration

### Environment Variables (.env.local)
```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# Razorpay
RAZORPAY_KEY_ID="rzp_test_1234567890123"
RAZORPAY_KEY_SECRET="test_secret_1234567890123456"

# Google Sheets (Optional)
GS_CLIENT_EMAIL="your-email@appspot.gserviceaccount.com"
GS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
GS_SHEET_ID="1xxx..."

# Frontend
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

---

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
cd "d:\haed band\backend"
npm install
```

### 2. Setup Database
```bash
# Generate Prisma Client
npx prisma generate

# Create database and run migrations
npx prisma migrate dev --name init
```

### 3. Configure Environment
```bash
# Copy .env.example to .env.local
# Update with your Razorpay credentials
```

### 4. Run Development Server
```bash
npm run dev
```

Server starts at: **http://localhost:3000**

---

## 📊 Development Workflow

### Available NPM Scripts
```bash
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run ESLint
npx prisma studio       # Open Prisma Studio (database GUI)
npx prisma migrate dev  # Run migrations
npx prisma generate     # Generate Prisma client
```

---

## 💳 Razorpay Integration

### Test Credentials
- Key ID: `rzp_test_1234567890123`
- Key Secret: `test_secret_1234567890123456`

### Test Card Details
- Card Number: `4111111111111111`
- Expiry: Any future date (MM/YY)
- CVV: Any 3 digits

### Payment Flow
1. User fills pre-order form
2. Frontend sends order data to `/api/razorpay/create-order`
3. Backend creates Razorpay order
4. Razorpay modal opens for payment
5. User pays and signature is verified
6. Order saved to database with PAID status

---

## 🔐 Security Features

- ✅ HMAC-SHA256 signature verification for payments
- ✅ Environment variables for sensitive data
- ✅ SQLite database with indexed queries
- ✅ TypeScript for type safety
- ✅ CORS headers configured
- ✅ Input validation on all APIs

---

## 📱 Responsive Design

The frontend is fully responsive:
- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)
- ✅ Mobile (< 768px)

All breakpoints handled with CSS Grid and Flexbox.

---

## 🚢 Deployment Ready

The project is ready for production deployment on:
- ✅ Vercel (recommended for Next.js)
- ✅ Railway
- ✅ Render
- ✅ AWS (EC2, Lambda)
- ✅ Heroku

See `DEPLOYMENT.md` for detailed instructions.

---

## 📞 Support

### Common Issues

**Database not found?**
```bash
npx prisma migrate dev --name init
```

**PORT already in use?**
```bash
npm run dev -- -p 3001
```

**Types not recognized?**
```bash
npm install --save-dev @types/node
npx prisma generate
```

---

## 🎯 Project Status

✅ **Backend:** Complete and tested
✅ **Frontend:** Complete with all features
✅ **Database:** SQLite configured and migrated
✅ **Payment Gateway:** Razorpay integrated
✅ **Admin Panel:** Functional
✅ **Documentation:** Comprehensive

---

## 📈 Next Steps

1. **Test the application:**
   - Visit http://localhost:3000
   - Try waitlist signup
   - Test payment flow with test card

2. **Add real Razorpay credentials:**
   - Get from https://dashboard.razorpay.com
   - Update .env.local

3. **Deploy:**
   - Choose hosting platform
   - Configure production database
   - Deploy and test

4. **Monitor:**
   - Track orders in admin panel
   - Monitor payment failures
   - Export data as needed

---

## 📝 License

All rights reserved © 2026 Smart Neuro Headband

---

**Last Updated:** February 4, 2026
**Version:** 1.0.0
