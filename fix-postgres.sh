#!/bin/bash

echo "🔧 CaféOS Manual PostgreSQL Fix"
echo "==============================="

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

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

# Check current PostgreSQL installations
print_status "Checking current PostgreSQL installations..."
POSTGRES_INSTALLED=$(brew list | grep postgresql || echo "none")

if [ "$POSTGRES_INSTALLED" = "none" ]; then
    print_status "No PostgreSQL found. Installing fresh..."
    brew install postgresql@15
else
    print_success "Found PostgreSQL: $POSTGRES_INSTALLED"
fi

# Stop any running PostgreSQL services
print_status "Stopping existing PostgreSQL services..."
brew services stop postgresql@15 2>/dev/null
brew services stop postgresql@14 2>/dev/null
brew services stop postgresql 2>/dev/null

# Start PostgreSQL service
print_status "Starting PostgreSQL..."
if brew services start postgresql@15; then
    print_success "PostgreSQL@15 started successfully"
elif brew services start postgresql; then
    print_success "PostgreSQL started successfully"
else
    print_error "Could not start PostgreSQL service"
    echo ""
    echo "Try these manual steps:"
    echo "1. brew reinstall postgresql@15"
    echo "2. brew services start postgresql@15"
    echo "3. createdb cafeos_local"
    exit 1
fi

# Wait for service to be ready
print_status "Waiting for PostgreSQL to be ready..."
sleep 3

# Test connection
if pg_isready -q; then
    print_success "PostgreSQL is ready and responding"
else
    print_warning "PostgreSQL may not be ready yet, trying to connect..."
    
    # Try different connection methods
    if createdb test_connection 2>/dev/null && dropdb test_connection 2>/dev/null; then
        print_success "PostgreSQL connection works!"
    else
        print_error "PostgreSQL connection failed"
        echo ""
        echo "Manual steps to try:"
        echo "1. Check status: brew services list | grep postgresql"
        echo "2. Restart: brew services restart postgresql@15"
        echo "3. View logs: brew services info postgresql@15"
        exit 1
    fi
fi

# Create the database
print_status "Creating cafeos_local database..."
createdb cafeos_local 2>/dev/null && print_success "Database created" || print_success "Database already exists"

# Test Redis
print_status "Checking Redis..."
if redis-cli ping >/dev/null 2>&1; then
    print_success "Redis is working"
else
    print_status "Starting Redis..."
    brew services start redis
    sleep 2
    if redis-cli ping >/dev/null 2>&1; then
        print_success "Redis is now working"
    else
        print_warning "Redis may need manual start: brew services start redis"
    fi
fi

print_success "🎉 Database services are ready!"
echo ""
echo "Next steps:"
echo "1. Copy environment: cp .env.local .env"
echo "2. Setup database: cd backend && npm run db:migrate && npm run db:seed"
echo "3. Start server: npm run local:start"