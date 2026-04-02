# 🏠 CaféOS Local Development Setup

## 🚀 Quick Start - Everything Local (No Docker)

### ⚡ One-Command Setup

```bash
npm run local
```

That's it! This command will:
1. Install all dependencies
2. Set up local PostgreSQL and Redis (via Homebrew on macOS)
3. Create and migrate database
4. Seed sample data
5. Start the backend server

### 📋 Prerequisites

- **macOS** (script optimized for macOS, but adaptable)
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Homebrew** - [Install here](https://brew.sh/)

The setup script will automatically install:
- PostgreSQL 15
- Redis

### 🔧 Manual Setup (if automatic fails)

#### 1. Install Database Services

```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Install Redis  
brew install redis
brew services start redis

# Create database
createdb cafeos_local
```

#### 2. Install Dependencies & Setup

```bash
# Install dependencies
npm run setup

# Copy local environment config
cp .env.local .env

# Setup database
cd backend
npm run db:generate
npm run db:migrate
npm run db:seed
cd ..
```

#### 3. Start Development Server

```bash
npm run local:start
# or
cd backend && npm run dev
```

## 🧪 Test Your Setup

Once running, test these endpoints:

```bash
# Health check
curl http://localhost:3001/health

# Login test  
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"waiter1@cafeos.com","pinCode":"1111"}'

# Get menu
curl http://localhost:3001/api/menu/categories
```

## 📊 Local Services

- **API Server**: http://localhost:3001
- **PostgreSQL**: localhost:5432 (database: `cafeos_local`)
- **Redis**: localhost:6379
- **Prisma Studio**: `cd backend && npm run db:studio`

## 👥 Test Users

| Role | Email | PIN | Access |
|------|-------|-----|--------|
| Admin | admin@cafeos.com | 0000 | Full system |
| Manager | manager@cafeos.com | 1234 | Analytics & inventory |
| Waiter | waiter1@cafeos.com | 1111 | Orders & tables |
| Barista | barista1@cafeos.com | 3333 | Kitchen display |

## 🔧 Local Development Commands

```bash
# Start everything locally
npm run local                # Full setup + start

# Development commands
npm run local:start         # Just start (after setup)
npm run local:db:setup      # Just database setup
npm run local:db:reset      # Reset database

# Database management
cd backend
npm run db:studio           # Open database GUI
npm run db:migrate          # Run new migrations
npm run db:seed            # Re-seed data
npm run db:reset           # Fresh database
```

## 🔄 Reset Everything

```bash
# Reset database completely
npm run local:db:reset

# Stop services (if needed)
brew services stop postgresql@15
brew services stop redis

# Restart services
brew services start postgresql@15
brew services start redis
```

## 🐛 Troubleshooting

### PostgreSQL Issues
```bash
# Check if running
brew services list | grep postgresql

# Restart PostgreSQL
brew services restart postgresql@15

# Check connection
psql -h localhost -U postgres -d cafeos_local
```

### Redis Issues  
```bash
# Check if running
brew services list | grep redis

# Test Redis connection
redis-cli ping

# Restart Redis
brew services restart redis
```

### Port Issues
```bash
# Check what's using port 3001
lsof -i :3001

# Kill process if needed
kill -9 <PID>
```

### Fresh Start
```bash
# Complete reset
brew services stop postgresql@15 redis
dropdb cafeos_local
createdb cafeos_local
npm run local:db:setup
```

## 🚀 Next Steps

1. **Test API endpoints** with the sample users
2. **Set up React Native frontend** (coming next!)  
3. **Integrate real-time features** with Socket.IO
4. **Add payment processing** with Stripe

---

✅ **Your CaféOS backend is running locally!** Much faster than Docker for development.