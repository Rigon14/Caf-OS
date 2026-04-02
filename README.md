# 🚀 CaféOS - Getting Started

This guide will get your CaféOS development environment running in minutes.

## ⚡ Quick Start - Local Development (Recommended)

### 🏠 One-Command Local Setup

```bash
npm run local
```

This will automatically:
- Install PostgreSQL and Redis locally (via Homebrew)
- Install all dependencies  
- Set up and migrate database
- Seed with sample data
- Start the backend server at http://localhost:3001

**Requirements**: macOS with Node.js 18+ and Homebrew

📖 **Need help?** See [QUICK_START.md](QUICK_START.md) | [LOCAL_SETUP.md](LOCAL_SETUP.md)

---

## 🐳 Alternative: Docker Setup

If you prefer Docker or aren't on macOS:

### 1. Start Database Services
```bash
# Start PostgreSQL, Redis, and other services  
npm run docker:up
```

### 2. Setup & Start
```bash
# Install dependencies & setup database
npm run setup
npm run db:migrate 
npm run db:seed

# Start backend
npm run dev:backend
```

🎉 **Your backend is now running!**

- **API Server**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **Database Admin**: http://localhost:8080 (pgAdmin)
- **File Storage**: http://localhost:9001 (MinIO Console)

## 🧪 Testing the API

### Quick Test
```bash
npm run test:api
```

### Manual Testing

```bash
# Login with sample user
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "waiter1@cafeos.com",
    "pinCode": "1111"
  }'
```

### Test Menu Data

```bash
# Get menu categories
curl http://localhost:3001/api/menu/categories

# Get all tables
curl http://localhost:3001/api/tables
```

### Test Order Creation

```bash
# Create a new order (replace {token} with JWT from login)
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "tableId": "table-id-from-tables-api",
    "items": [
      {
        "productId": "product-id-from-menu",
        "quantity": 1,
        "unitPrice": 4.50,
        "totalPrice": 4.50
      }
    ],
    "notes": "Test order"
  }'
```

## 👥 Sample Users

The seed data includes these users for testing:

| Role | Email | PIN | Description |
|------|-------|-----|-------------|
| **Admin** | admin@cafeos.com | 0000 | Full system access |
| **Manager** | manager@cafeos.com | 1234 | Management dashboard |
| **Waiter** | waiter1@cafeos.com | 1111 | John Waiter |
| **Waiter** | waiter2@cafeos.com | 2222 | Emma Smith |
| **Barista** | barista1@cafeos.com | 3333 | Mike Barista |
| **Cashier** | cashier@cafeos.com | 4444 | Lisa Cashier |

## 📊 Database Access

### pgAdmin (PostgreSQL GUI)
- **URL**: http://localhost:8080
- **Email**: admin@cafeos.local
- **Password**: admin123

### Direct Database Connection
- **Host**: localhost
- **Port**: 5432
- **Database**: cafeos_db
- **Username**: cafeos_user
- **Password**: cafeos_password

## 🔧 Development Commands

```bash
# Backend Development
npm run dev:backend          # Start backend in watch mode
npm run build:backend        # Build backend for production
npm run test:backend         # Run backend tests

# Database Management
npm run db:migrate           # Run new migrations
npm run db:seed             # Seed sample data
npm run db:studio           # Open Prisma Studio
npm run db:reset            # Reset database (development only)

# Docker Services
npm run docker:up           # Start all services
npm run docker:down         # Stop all services

# Code Quality
npm run lint                # Run ESLint
npm run format              # Format code with Prettier
```

## 🧹 Development Reset

If you need to start fresh:

```bash
# Stop all services
npm run docker:down

# Remove Docker volumes (deletes all data)
docker volume prune -f

# Start services and reseed
npm run docker:up
cd backend && npm run db:migrate && npm run db:seed
```

## 🌐 Environment Variables

Key environment variables (set in `.env`):

```env
# Database
DATABASE_URL=postgresql://cafeos_user:cafeos_password@localhost:5432/cafeos_db

# JWT Authentication
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=1h

# Redis Cache
REDIS_URL=redis://localhost:6379

# Server Configuration
PORT=3001
NODE_ENV=development
```

## 📡 Real-time Features

The backend includes Socket.IO for real-time updates:

- **Order status updates** between kitchen and waiters
- **Table status changes** across all devices  
- **Inventory alerts** to management
- **Staff notifications** system

## 🚨 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Reset database connection
npm run docker:down && npm run docker:up
```

### Port Already in Use
```bash
# Find process using port 3001
lsof -i :3001

# Kill the process
kill -9 <PID>
```

### Missing Dependencies
```bash
# Clean install all dependencies
rm -rf node_modules backend/node_modules
npm run setup
```

### Prisma Issues
```bash
# Regenerate Prisma client
cd backend && npm run db:generate

# Reset and remigrate
npm run db:reset
```

## 📈 Next Steps

1. **Frontend Development**: Set up React Native app
2. **Real-time Testing**: Test Socket.IO connections
3. **Payment Integration**: Set up Stripe test environment
4. **File Upload**: Configure receipt generation
5. **Production Deploy**: Set up CI/CD pipeline

## 📞 Need Help?

- Check the [API Documentation](docs/api.md)
- Review [Database Schema](docs/database-schema.md)
- Look at [System Architecture](docs/system-architecture.md)

---

🎉 **Happy coding!** Your CaféOS backend is ready for development.