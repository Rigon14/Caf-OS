#!/bin/bash

echo "🏠 Setting up CaféOS Local Development Environment"
echo "================================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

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

# Check if running on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    print_warning "This script is optimized for macOS. You may need to adapt commands for your OS."
fi

# Check if Homebrew is installed (macOS)
if [[ "$OSTYPE" == "darwin"* ]] && ! command -v brew &> /dev/null; then
    print_error "Homebrew is not installed. Please install it first:"
    echo "  /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    exit 1
fi

# Check Node.js version
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt "18" ]; then
    print_error "Node.js version 18 or higher is required. You have $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) is installed"

# Install PostgreSQL locally if not installed
if ! command -v psql &> /dev/null; then
    print_status "Installing PostgreSQL..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # Try different PostgreSQL versions
        brew install postgresql@15 || brew install postgresql@14 || brew install postgresql
        
        # Try to start the service with different version names
        brew services start postgresql@15 2>/dev/null || \
        brew services start postgresql@14 2>/dev/null || \
        brew services start postgresql 2>/dev/null
        
        # Add to PATH for different versions
        if [ -d "/opt/homebrew/opt/postgresql@15/bin" ]; then
            export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"
        elif [ -d "/opt/homebrew/opt/postgresql@14/bin" ]; then
            export PATH="/opt/homebrew/opt/postgresql@14/bin:$PATH"
        elif [ -d "/opt/homebrew/opt/postgresql/bin" ]; then
            export PATH="/opt/homebrew/opt/postgresql/bin:$PATH"
        fi
    else
        print_error "Please install PostgreSQL manually for your system"
        exit 1
    fi
    print_success "PostgreSQL installed"
else
    print_success "PostgreSQL is already installed"
fi

# Try to start PostgreSQL service if not running
if ! pg_isready -q 2>/dev/null; then
    print_status "Starting PostgreSQL service..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # Try different service names
        brew services restart postgresql@15 2>/dev/null || \
        brew services restart postgresql@14 2>/dev/null || \
        brew services restart postgresql 2>/dev/null || \
        {
            print_warning "Could not start PostgreSQL service automatically"
            print_status "Trying to create and start PostgreSQL manually..."
            
            # Try to initialize database if needed
            if [ ! -d "/opt/homebrew/var/postgresql@15" ] && [ ! -d "/opt/homebrew/var/postgresql" ]; then
                initdb -D /opt/homebrew/var/postgresql@15 2>/dev/null || \
                initdb -D /opt/homebrew/var/postgresql 2>/dev/null || \
                print_warning "Could not initialize PostgreSQL database"
            fi
            
            # Try manual start
            pg_ctl -D /opt/homebrew/var/postgresql@15 start 2>/dev/null || \
            pg_ctl -D /opt/homebrew/var/postgresql start 2>/dev/null || \
            print_error "Failed to start PostgreSQL manually"
        }
    fi
fi

# Install Redis locally if not installed
if ! command -v redis-server &> /dev/null; then
    print_status "Installing Redis..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install redis
        brew services start redis
    else
        print_error "Please install Redis manually for your system"
        exit 1
    fi
    print_success "Redis installed and started"
else
    print_success "Redis is already installed"
    
    # Try to start Redis service if not running  
    if ! redis-cli ping &> /dev/null; then
        print_status "Starting Redis service..."
        if [[ "$OSTYPE" == "darwin"* ]]; then
            brew services start redis
        fi
    fi
fi

# Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 5

# Check PostgreSQL connection with better error handling
print_status "Checking PostgreSQL connection..."
if ! pg_isready -q 2>/dev/null; then
    print_warning "PostgreSQL is not responding. Trying alternative approaches..."
    
    # Try to connect with different methods
    if psql -h localhost -U postgres -d postgres -c '\q' 2>/dev/null; then
        print_success "PostgreSQL is running (connected as postgres user)"
    elif psql -h localhost -U $(whoami) -d postgres -c '\q' 2>/dev/null; then
        print_success "PostgreSQL is running (connected as $(whoami) user)"
    else
        print_error "PostgreSQL is not ready. Let's try to fix this:"
        echo ""
        echo "📋 Troubleshooting steps:"
        echo "1. Check if PostgreSQL is installed:"
        echo "   brew list | grep postgresql"
        echo ""
        echo "2. Try to start PostgreSQL manually:"
        echo "   brew services start postgresql@15"
        echo "   # OR"
        echo "   brew services start postgresql"
        echo ""
        echo "3. Check PostgreSQL status:"
        echo "   brew services list | grep postgresql"
        echo ""
        
        read -p "🔧 Do you want me to try automatic PostgreSQL repair? (y/n): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_status "Attempting PostgreSQL repair..."
            
            # Stop any running instances
            brew services stop postgresql@15 2>/dev/null
            brew services stop postgresql@14 2>/dev/null 
            brew services stop postgresql 2>/dev/null
            
            # Reinstall and start
            print_status "Reinstalling PostgreSQL..."
            brew reinstall postgresql@15
            brew services start postgresql@15
            
            # Wait and check again
            sleep 5
            if pg_isready -q; then
                print_success "PostgreSQL repair successful!"
            else
                print_error "Repair failed. Please run: brew services start postgresql@15"
                exit 1
            fi
        else
            print_error "Please start PostgreSQL manually and try again:"
            echo "  brew services start postgresql@15"
            exit 1
        fi
    fi
else
    print_success "PostgreSQL is running"
fi

# Check Redis connection
if ! redis-cli ping &> /dev/null; then
    print_error "Redis is not ready. Please start it manually:"
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "  brew services start redis"
    fi
    exit 1
fi
print_success "Redis is running"

# Create database if it doesn't exist
print_status "Setting up local database..."
createdb cafeos_local 2>/dev/null || print_status "Database 'cafeos_local' already exists"

# Copy local env file
print_status "Setting up environment configuration..."
cp .env.local .env
print_success "Environment configured for local development"

# Install dependencies
if [ ! -d "node_modules" ] || [ ! -d "backend/node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
    cd backend && npm install && cd ..
    print_success "Dependencies installed"
else
    print_success "Dependencies already installed"  
fi

# Setup database  
print_status "Setting up database schema..."
cd backend

# Generate Prisma client
npm run db:generate
print_success "Prisma client generated"

# Run migrations
print_status "Running database migrations..."
npm run db:migrate --name init || print_warning "Migrations may have already been run"
print_success "Database migrations completed"

# Seed data
print_status "Adding sample data..."
npm run db:seed
print_success "Sample data added"

cd ..

print_success "🎉 CaféOS local environment is ready!"
echo ""
echo "📊 Local Services:"
echo "   • API Server:       http://localhost:3001 (will start next)"
echo "   • PostgreSQL:       localhost:5432 (database: cafeos_local)"
echo "   • Redis:            localhost:6379" 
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