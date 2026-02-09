# 🧠 SMART NEURO BACKEND - QUICK REFERENCE

## 📋 Essential Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run database migrations
npm run prisma:migrate

# View database UI
npm run prisma:studio

# Generate Prisma client
npm run prisma:generate

# Build for production
npm run build

# Start production server
npm start
```

---

## 🔑 Environment Variables Checklist

```
✅ DATABASE_URL
✅ RAZORPAY_KEY_ID
✅ RAZORPAY_KEY_SECRET
⭐ GS_CLIENT_EMAIL (optional)
⭐ GS_PRIVATE_KEY (optional)
⭐ GS_SHEET_ID (optional)
```

---

## 🧪 Test API Endpoints

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Join Waitlist
```bash
curl -X POST http://localhost:3000/api/waitlist \
  -H "Content-Type: application/json" \
  -d '{"name":"Rajesh Kumar","email":"rajesh@example.com"}'
```

### Create Payment Order
```bash
curl -X POST http://localhost:3000/api/razorpay/create-order \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","amount":4999,"name":"John Doe","phone":"9876543210"}'
```

### Verify Payment
```bash
curl -X POST http://localhost:3000/api/razorpay/verify-payment \
  -H "Content-Type: application/json" \
  -d '{"razorpay_order_id":"order_xxx","razorpay_payment_id":"pay_xxx","razorpay_signature":"signature_xxx"}'
```

### Get Waitlist Stats
```bash
curl http://localhost:3000/api/waitlist
```

### Admin: View Waitlist
```bash
curl http://localhost:3000/api/admin/waitlist
```

### Admin: View Orders
```bash
curl http://localhost:3000/api/admin/orders
```

---

## 🗂️ Important Files

| File | Purpose |
|------|---------|
| `src/app/api/waitlist/route.ts` | Waitlist signup API |
| `src/app/api/razorpay/create-order/route.ts` | Create payment |
| `src/app/api/razorpay/verify-payment/route.ts` | Verify payment |
| `src/lib/prisma.ts` | Database client |
| `src/lib/razorpay.ts` | Razorpay utilities |
| `prisma/schema.prisma` | Database schema |
| `.env.local` | Your secrets (DO NOT COMMIT) |
| `SETUP.md` | Setup instructions |
| `DEPLOYMENT.md` | Deployment guide |

---

## 🚀 Deployment URLs

### After Vercel Deploy
```
https://your-project.vercel.app/api/health
```

### After Railway Deploy
```
https://your-project.up.railway.app/api/health
```

### Local Development
```
http://localhost:3000/api/health
```

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 3000 in use | Kill process: `lsof -i :3000` then `kill -9 <PID>` |
| DB connection error | Check DATABASE_URL in .env.local |
| Module not found | Run `npm install` and `npm run prisma:generate` |
| Razorpay keys invalid | Verify keys in Razorpay Dashboard |
| Migration fails | Run `npx prisma migrate reset` |

---

## 📱 Frontend Integration (React Example)

```typescript
// Import the API functions
import { joinWaitlist, openRazorpayCheckout } from '@/api/razorpay'

// Join Waitlist
const result = await joinWaitlist("John", "john@example.com")
if (result.success) alert("Joined!")

// Pre-Order with Payment
await openRazorpayCheckout(4999, "john@example.com", "John")
```

See `FRONTEND_INTEGRATION.ts` for complete examples.

---

## 💰 Pricing Tiers

| Tier | Price | Features |
|------|-------|----------|
| Lite | ₹4,999 | Hardware only |
| Pro | ₹6,999 + ₹99/month | Hardware + AI features |
| Enterprise | Custom | Custom integration |

---

## 🔒 Security Tips

```
🔴 DON'T:
❌ Commit .env.local
❌ Share Razorpay secrets
❌ Log sensitive data
❌ Expose API keys

🟢 DO:
✅ Use environment variables
✅ Verify Razorpay signatures
✅ Validate all inputs
✅ Use HTTPS in production
✅ Rotate keys regularly
```

---

## 📊 Monitoring

```bash
# View logs in development
npm run dev  # See logs in terminal

# View database
npm run prisma:studio

# Check health
curl http://localhost:3000/api/health

# Admin dashboard
http://localhost:3000/api/admin/waitlist
http://localhost:3000/api/admin/orders
```

---

## 🎯 Razorpay Test Payment

To test payments without real money:

1. Use Razorpay **TEST** keys (start with `rzp_test_`)
2. In checkout, use these test cards:

```
Visa:         4111 1111 1111 1111
Mastercard:   5555 5555 5555 4444
CVV:          Any 3 digits
Expiry:       Any future date
```

---

## 📈 Scaling Checklist

As users grow, implement:

```
⬜ Caching (Redis)
⬜ Rate limiting
⬜ Database optimization
⬜ CDN for static files
⬜ Error tracking (Sentry)
⬜ Monitoring (DataDog)
⬜ Auto-scaling
⬜ Database replication
```

---

## 🔗 Important Links

- **Razorpay Dashboard**: https://dashboard.razorpay.com
- **Vercel Dashboard**: https://vercel.com/dashboard
- **Railway Dashboard**: https://railway.app/dashboard
- **Prisma Studio**: http://localhost:5555 (local)
- **PostgreSQL**: https://www.postgresql.org
- **Next.js Docs**: https://nextjs.org/docs

---

## 📞 Emergency Contacts

| Issue | Contact |
|-------|---------|
| Payment Problems | support@razorpay.com |
| Hosting Issues | support@vercel.com or support@railway.app |
| Database Issues | Database provider support |

---

## ✨ Pro Tips

```bash
# Backup database
pg_dump smart_neuro > backup.sql

# Restore database
psql smart_neuro < backup.sql

# Clear database (WARNING: deletes all data)
npx prisma migrate reset

# Generate new migration
npx prisma migrate dev --name your_migration_name

# View Prisma logs
DEBUG=* npm run dev
```

---

## 🎓 Learning Path

1. **Start**: Read SETUP.md
2. **Understand**: Review FRONTEND_INTEGRATION.ts
3. **Deploy**: Follow DEPLOYMENT.md
4. **Integrate**: Connect your frontend
5. **Monitor**: Check admin endpoints
6. **Optimize**: Add caching/rate limiting

---

## 🎉 Quick Wins

✅ You have a production API
✅ Payment processing is ready
✅ Database is optimized
✅ Error handling is in place
✅ Security is implemented
✅ Admin APIs are available

**Now deploy and celebrate! 🚀**

---

**Made in India 🇮🇳 | Smart Neuro Headband**
