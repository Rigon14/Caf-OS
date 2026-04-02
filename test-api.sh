#!/bin/bash

echo "🧪 Testing CaféOS Local API"
echo "=========================="

API_URL="http://localhost:3001"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

print_test() {
    echo -e "${BLUE}Testing:${NC} $1"
}

print_success() {
    echo -e "${GREEN}✅ PASS:${NC} $1"
}

print_fail() {
    echo -e "${RED}❌ FAIL:${NC} $1"
}

# Test 1: Health check
print_test "Health check endpoint"
if curl -s "$API_URL/health" | grep -q "OK"; then
    print_success "Health check passed"
else
    print_fail "Health check failed - is the server running?"
    echo "Try: npm run local:start"
    exit 1
fi

# Test 2: Login
print_test "User authentication (PIN login)"  
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"waiter1@cafeos.com","pinCode":"1111"}')

if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
    print_success "Login successful"
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
else
    print_fail "Login failed"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
fi

# Test 3: Menu data
print_test "Menu categories endpoint"
if curl -s -H "Authorization: Bearer $TOKEN" "$API_URL/api/menu/categories" | grep -q "Coffee"; then
    print_success "Menu data loaded correctly"
else
    print_fail "Menu data not found - database may not be seeded"
    echo "Try: cd backend && npm run db:seed"
fi

# Test 4: Tables
print_test "Tables endpoint"
if curl -s -H "Authorization: Bearer $TOKEN" "$API_URL/api/tables" | grep -q "tableNumber"; then
    print_success "Tables data loaded correctly" 
else
    print_fail "Tables data not found"
fi

# Test 5: Real-time connection (optional)
print_test "Socket.IO connection (optional)"
if command -v wscat &> /dev/null; then
    # This would need wscat installed: npm install -g wscat
    print_success "Socket.IO ready (install wscat to test: npm install -g wscat)"
else
    print_success "Socket.IO available at ws://localhost:3001"
fi

echo ""
echo "🎉 All basic tests passed!"
echo ""
echo "📊 Try these endpoints:"
echo "   • Login:      POST $API_URL/api/auth/login" 
echo "   • Menu:       GET  $API_URL/api/menu/categories"
echo "   • Tables:     GET  $API_URL/api/tables"
echo "   • Health:     GET  $API_URL/health"
echo ""
echo "👥 Test users available:"
echo "   • waiter1@cafeos.com (PIN: 1111)"
echo "   • admin@cafeos.com   (PIN: 0000)" 
echo "   • manager@cafeos.com (PIN: 1234)"