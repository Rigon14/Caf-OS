#!/bin/bash

echo "🚀 Starting CaféOS Development Environment"
echo "=========================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker Desktop and try again."
    exit 1
fi

print_success "Docker is running"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt "18" ]; then
    print_error "Node.js version 18 or higher is required. You have $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) is installed"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ] || [ ! -d "backend/node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
    cd backend && npm install && cd ..
    print_success "Dependencies installed"
else
    print_success "Dependencies already installed"
fi

# Start Docker services
print_status "Starting Docker services (PostgreSQL, Redis, MinIO)..."
docker-compose up -d

# Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 10

# Check if PostgreSQL is ready
until docker exec cafeos_postgres pg_isready -U cafeos_user -d cafeos_db > /dev/null 2>&1; do
    print_status "Waiting for PostgreSQL..."
    sleep 2
done
print_success "PostgreSQL is ready"

# Check if Redis is ready
until docker exec cafeos_redis redis-cli ping > /dev/null 2>&1; do
    print_status "Waiting for Redis..."
    sleep 2
done
print_success "Redis is ready"

# Setup database
print_status "Setting up database..."
cd backend

# Generate Prisma client
npm run db:generate
print_success "Prisma client generated"

# Run migrations
npm run db:migrate --name init
print_success "Database migrations completed"

# Seed data
npm run db:seed
print_success "Sample data seeded"

cd ..

print_success "🎉 CaféOS backend is ready!"
echo ""
echo "📊 Services Available:"
echo "   • API Server:      http://localhost:3001"
echo "   • Health Check:    http://localhost:3001/health"
echo "   • Database Admin:  http://localhost:8080"
echo "   • File Storage:    http://localhost:9001"
echo ""
echo "👥 Sample Users:"
echo "   • Admin:    admin@cafeos.com    (PIN: 0000)"
echo "   • Manager:  manager@cafeos.com  (PIN: 1234)"
echo "   • Waiter:   waiter1@cafeos.com  (PIN: 1111)"
echo "   • Barista:  barista1@cafeos.com (PIN: 3333)"
echo ""
echo "🚀 Starting backend server..."
echo "   Press Ctrl+C to stop"
echo ""

# Start the backend server
cd backend && npm run dev