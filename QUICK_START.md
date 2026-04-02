# 🎯 CaféOS Local Development - Quick Reference

## ⚡ Get Started in 30 Seconds

```bash
# One command to rule them all
npm run local
```

## 🔧 Available Commands  

```bash
# Setup & Start
npm run local              # Full setup + start (first time)
npm run local:quick        # Quick start (if already setup)
npm run local:start        # Just start server

# Database
npm run local:db:setup     # Setup database only
npm run local:db:reset     # Reset & reseed database

# Testing
npm run test:api           # Test all API endpoints

# Backend only
cd backend && npm run dev  # Start backend directly
cd backend && npm run db:studio  # Database GUI
```

## 🧪 Quick API Test

After starting with `npm run local`:

```bash
# Test the API
npm run test:api

# Or manually:
curl http://localhost:3001/health
```

## 👥 Login Credentials

| Role | Email | PIN | Use Case |
|------|-------|-----|----------|
| **Waiter** | waiter1@cafeos.com | 1111 | Order taking |
| **Admin** | admin@cafeos.com | 0000 | Full access |
| **Manager** | manager@cafeos.com | 1234 | Analytics |
| **Barista** | barista1@cafeos.com | 3333 | Kitchen |

## 📊 What's Running

- **API Server**: http://localhost:3001
- **Database**: PostgreSQL on localhost:5432  
- **Cache**: Redis on localhost:6379
- **Sample Data**: Tables, menu, users loaded

## 🚨 Troubleshooting

```bash
# If PostgreSQL isn't running:
brew services start postgresql@15

# If Redis isn't running:  
brew services start redis

# Fresh database:
npm run local:db:reset

# Check what's on port 3001:
lsof -i :3001
```

## 🚀 Next Steps

1. **Test the API** - Use `npm run test:api` 
2. **Try endpoints** - Login, menu, tables, orders
3. **Build frontend** - React Native app (coming soon!)
4. **Real-time features** - Socket.IO integration

---

💡 **Pro tip**: Keep the server running and code away! It auto-reloads on file changes.