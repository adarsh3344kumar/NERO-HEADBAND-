# 🏗️ SMART NEURO BACKEND - ARCHITECTURE

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React/Next.js)                    │
│                                                                       │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   Waitlist   │    │  Pre-Order   │    │   Admin      │          │
│  │    Form      │    │   Checkout   │    │  Dashboard   │          │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘          │
│         │                   │                   │                   │
└─────────┼───────────────────┼───────────────────┼───────────────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │ HTTPS API Calls
          ┌───────────────────▼──────────────────┐
          │                                       │
          │    🧠 SMART NEURO BACKEND            │
          │       (Next.js App Router)           │
          │                                       │
          │  ┌─────────────────────────────────┐ │
          │  │     API ROUTES (src/app/api/)   │ │
          │  │                                 │ │
          │  │  ✅ POST /api/waitlist         │ │
          │  │  ✅ GET  /api/waitlist         │ │
          │  │  ✅ POST /api/razorpay/...     │ │
          │  │  ✅ GET  /api/admin/...        │ │
          │  │  ✅ GET  /api/health           │ │
          │  └─────────────────────────────────┘ │
          │                                       │
          │  ┌─────────────────────────────────┐ │
          │  │    MIDDLEWARE & UTILITIES       │ │
          │  │                                 │ │
          │  │  • CORS handling                │ │
          │  │  • Error handling               │ │
          │  │  • Input validation             │ │
          │  │  • Response formatting          │ │
          │  └─────────────────────────────────┘ │
          │                                       │
          └───────┬──────────┬──────────┬─────────┘
                  │          │          │
          ┌───────▼──┐  ┌────▼────┐  ┌─▼──────────┐
          │           │  │         │  │            │
          │ PostgreSQL│  │Razorpay│  │Google     │
          │ Database  │  │Gateway │  │Sheets     │
          │           │  │         │  │           │
          └───────────┘  └─────────┘  └────────────┘
```

---

## Data Flow Diagrams

### 1. Waitlist Signup Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                     USER SIGNUP FLOW                              │
└──────────────────────────────────────────────────────────────────┘

Frontend                    Backend                    Database
   │                          │                          │
   │  1. User enters         │                          │
   │     email & name        │                          │
   │                          │                          │
   ├─── POST /api/waitlist ──>                          │
   │     {name, email}       │                          │
   │                          │                          │
   │                      2. Validate input             │
   │                         • Check email format       │
   │                         • Check for duplicates     │
   │                          │                          │
   │                          ├── INSERT INTO Waitlist ─>
   │                          │   name, email           │
   │                          │                       INSERT ✓
   │                          │<─ Waitlist Record ─────┤
   │                          │                          │
   │                      3. Send to Google Sheets      │
   │                         (async, non-blocking)     │
   │                          │                          │
   │                      4. Return Response            │
   │<─── 201 Created ───────────                        │
   │     {success, data}     │                          │
   │                          │                          │
   └──────────────────────────────────────────────────────┘
```

### 2. Payment Flow (Razorpay Integration)

```
┌──────────────────────────────────────────────────────────────────┐
│                    PAYMENT PROCESSING FLOW                        │
└──────────────────────────────────────────────────────────────────┘

Frontend               Backend                Razorpay        Database
   │                     │                       │                │
   │                     │                       │                │
   │  1. User clicks    │                       │                │
   │     "Pre-Order"   │                        │                │
   │                    │                       │                │
   ├─ POST /create-order ─>                    │                │
   │  {email, amount}   │                       │                │
   │                    │                       │                │
   │                 2. Create Razorpay Order  │                │
   │                    ├─── Create Order ───> │                │
   │                    │                       │                │
   │                    │<─ Order ID ──────────┤                │
   │                    │   {id, amount, ...}  │                │
   │                    │                       │                │
   │                 3. Save to Database       │                │
   │                    │                   INSERT ──>           │
   │                    │                   Order Record         │
   │                    │                    (CREATED status)  │
   │                    │                       │              SAVE ✓
   │<─ 200 OK ─────────┤                       │                │
   │  {orderId,         │                       │                │
   │   razorpay_order} │                       │                │
   │                    │                       │                │
   │  4. Open Razorpay  │                       │                │
   │     Checkout       │                       │                │
   │  (Load SDK)        │                       │                │
   ├─────────────────────────── Checkout Script ─>                │
   │                    │                    Display              │
   │                    │                    Payment Form         │
   │  5. User enters    │                       │                │
   │     card details   │                       │                │
   │     & confirms     │                       │                │
   │                    │                    Process ────>        │
   │                    │                    Payment              │
   │                    │<───── Payment Confirmation ────         │
   │                    │   {payment_id, signature}             │
   │                    │                       │                │
   │  6. Get payment    │                       │                │
   │     response from  │                       │                │
   │     Razorpay SDK   │                       │                │
   │                    │                       │                │
   ├─ POST /verify-payment ─>                  │                │
   │  {order_id,        │                       │                │
   │   payment_id,      │                       │                │
   │   signature}       │                       │                │
   │                    │                       │                │
   │                 7. Verify Signature       │                │
   │                    │ (HMAC-SHA256)        │                │
   │                    │ ✅ Valid!            │                │
   │                    │                       │                │
   │                 8. Update Order Status   │                │
   │                    │                    UPDATE ──>          │
   │                    │                    status: PAID        │
   │                    │                    paymentId           │
   │                    │                       │              UPDATE ✓
   │<─ 200 OK ─────────┤                       │                │
   │  {success,         │                       │                │
   │   order}           │                       │                │
   │                    │                       │                │
   │  9. Show Success   │                       │                │
   │     Message        │                       │                │
   │                    │                       │                │
   └──────────────────────────────────────────────────────────────┘
```

---

## Database Schema Relationships

```
┌─────────────────────────────┐
│        WAITLIST TABLE       │
├─────────────────────────────┤
│ • id (UUID) [PK]           │
│ • name (String)            │
│ • email (String) [UNIQUE]  │
│ • createdAt (DateTime)     │
│ • updatedAt (DateTime)     │
└─────────────────────────────┘

┌─────────────────────────────────────────────────┐
│            ORDERS TABLE                         │
├─────────────────────────────────────────────────┤
│ • id (UUID) [PK]                               │
│ • email (String) [FK to Users]                 │
│ • amount (Integer) - in paise                  │
│ • razorpayOrderId (String) [UNIQUE]           │
│ • razorpayPaymentId (String)                   │
│ • razorpaySignature (String)                   │
│ • status (Enum)                                │
│   - CREATED (awaiting payment)                 │
│   - PAID (payment successful)                  │
│   - FAILED (payment failed)                    │
│   - CANCELLED (order cancelled)                │
│ • customerName (String)                        │
│ • phoneNumber (String)                         │
│ • address (Text)                               │
│ • notes (Text)                                 │
│ • createdAt (DateTime)                         │
│ • updatedAt (DateTime)                         │
└─────────────────────────────────────────────────┘

Indexes:
• WAITLIST: email, createdAt
• ORDERS: email, razorpayOrderId, status, createdAt
```

---

## API Request/Response Flow

```
Client Request
    │
    ├─> Next.js API Route Handler
    │
    ├─> Middleware (CORS, Logging)
    │
    ├─> Validation Layer
    │   • Email format check
    │   • Required fields check
    │   • Amount validation
    │
    ├─> Business Logic
    │   • Check for duplicates
    │   • Create Razorpay order
    │   • Save to database
    │   • Call external APIs
    │
    ├─> Database Operations
    │   • Prisma Client
    │   • Execute queries
    │   • Transaction handling
    │
    ├─> Error Handling
    │   • Try-catch blocks
    │   • Proper status codes
    │   • User-friendly messages
    │
    └─> JSON Response
        {
          "success": true/false,
          "data": { ... } or
          "error": "message"
        }
```

---

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY ARCHITECTURE                    │
└─────────────────────────────────────────────────────────────┘

Layer 1: Input Validation
├─ Email format check
├─ Required field validation
└─ Data type validation

Layer 2: Business Logic
├─ Duplicate email check
├─ Amount range validation
└─ Signature verification

Layer 3: Database
├─ SQL injection prevention (Prisma ORM)
├─ Unique constraints
└─ Data integrity checks

Layer 4: API Security
├─ CORS headers
├─ HTTPS enforcement (production)
├─ Rate limiting (to be added)
└─ API key authentication (admin routes)

Layer 5: Environment
├─ Secrets in .env.local
├─ Keys never in code
└─ .gitignore prevents commits
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  DEPLOYMENT OPTIONS                         │
└─────────────────────────────────────────────────────────────┘

Option 1: VERCEL (Recommended)
┌─────────────┐
│   Frontend  │ ──────┐
└─────────────┘       │
                      ├─> Vercel Platform
┌─────────────┐       │
│   Backend   │ ──────┤
└─────────────┘       │
                      ├─> PostgreSQL (Vercel/Supabase)
┌─────────────┐       │
│ Google      │ ──────┘
│ Sheets      │
└─────────────┘

Option 2: RAILWAY
┌──────────────────────────────────────┐
│      Railway Platform                │
│                                      │
│  ┌──────────────┐  ┌─────────────┐ │
│  │   Backend    │  │ PostgreSQL  │ │
│  │  (Node.js)   │  │  Database   │ │
│  └──────────────┘  └─────────────┘ │
└──────────────────────────────────────┘
        ↑                    ↑
        └────────────────────┘
         Auto deploys on git push

Option 3: DOCKER + KUBERNETES (Advanced)
┌─────────────────────────────────────┐
│     Docker Container                │
│  ┌───────────────────────────────┐  │
│  │   Next.js Backend             │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│    Kubernetes Cluster               │
│  (Scaling, Load Balancing)         │
└─────────────────────────────────────┘
```

---

## Monitoring & Logging

```
┌──────────────────────────────────────────────────────────────┐
│               MONITORING & OBSERVABILITY                     │
└──────────────────────────────────────────────────────────────┘

┌──────────────┐    ┌──────────────┐    ┌────────────────┐
│   Logs       │    │   Metrics    │    │   Errors       │
│              │    │              │    │                │
│ • API calls  │    │ • Uptime     │    │ • Exceptions   │
│ • DB queries │    │ • Response   │    │ • Failed       │
│ • Errors     │    │   time       │    │   payments     │
│ • Payment    │    │ • CPU usage  │    │ • DB errors    │
│   flows      │    │ • Memory     │    │                │
└──────────────┘    └──────────────┘    └────────────────┘
        │                   │                    │
        └───────────────────┼────────────────────┘
                           │
              ┌────────────▼────────────┐
              │   Dashboard             │
              │ (Monitoring & Alerts)   │
              └─────────────────────────┘
```

---

## Technology Stack Diagram

```
┌─────────────────────────────────────────────────────────┐
│                 TECHNOLOGY STACK                        │
└─────────────────────────────────────────────────────────┘

                    APPLICATION LAYER
                    ↓
         ┌─────────────────────────────┐
         │   Next.js 14 (App Router)   │
         │      TypeScript             │
         │      Express-like API       │
         └─────────────────────────────┘
                    ↓
         ┌─────────────────────────────┐
         │   Middleware & Utilities    │
         │   • CORS                    │
         │   • Validation              │
         │   • Error Handling          │
         └─────────────────────────────┘
                    ↓
              DATA ACCESS LAYER
              ↓
    ┌──────────────────────────────────────┐
    │   Prisma ORM                         │
    │   • Type-safe queries                │
    │   • Auto migrations                  │
    │   • Connection pooling               │
    └──────────────────────────────────────┘
              ↓
         DATABASE LAYER
         ↓
    ┌──────────────────────────────────────┐
    │   PostgreSQL                         │
    │   • Waitlist Table                   │
    │   • Orders Table                     │
    │   • Indexes for performance          │
    └──────────────────────────────────────┘

              EXTERNAL SERVICES
              ↓
    ┌──────────────┐   ┌────────────────┐
    │  Razorpay    │   │ Google Sheets  │
    │  • Payments  │   │ • Backup Data  │
    │  • Signature │   │ • Analytics    │
    │    Verify    │   │                │
    └──────────────┘   └────────────────┘
```

---

## Request Lifecycle

```
1. CLIENT REQUEST
   ↓
2. NEXT.JS RECEIVES REQUEST
   ├─ Parses URL
   ├─ Matches route
   └─ Calls handler
   ↓
3. MIDDLEWARE PROCESSING
   ├─ CORS headers
   ├─ Logging
   └─ Request validation
   ↓
4. HANDLER LOGIC
   ├─ Parse request body
   ├─ Validate input
   └─ Call business logic
   ↓
5. DATABASE OPERATIONS
   ├─ Connect via Prisma
   ├─ Execute query
   ├─ Handle errors
   └─ Commit transaction
   ↓
6. EXTERNAL API CALLS
   ├─ Razorpay API (if payment)
   ├─ Google Sheets API (if backup)
   └─ Handle responses
   ↓
7. RESPONSE FORMATTING
   ├─ Prepare data
   ├─ Add status code
   └─ Set headers
   ↓
8. SEND RESPONSE
   ├─ JSON format
   ├─ HTTP status
   └─ Return to client
   ↓
9. LOGGING & MONITORING
   ├─ Log success/error
   ├─ Track metrics
   └─ Update dashboards
```

---

## Error Handling Flow

```
REQUEST
   │
   ├─ Validation fails? ──> 400 Bad Request
   │
   ├─ Duplicate email? ──> 409 Conflict
   │
   ├─ Database error? ──> Log error, 500 Server Error
   │
   ├─ Razorpay error? ──> Log error, 500 Server Error
   │
   ├─ Success ──> Process & return data
   │
   └─ Unknown error ──> 500 Server Error + Log
```

---

**Architecture Version: 1.0**
**Last Updated: February 4, 2026**
