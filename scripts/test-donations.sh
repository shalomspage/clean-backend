#!/bin/bash

BASE_URL="http://localhost:3001"

echo "💰 DONATIONS SYSTEM TEST"
echo "========================"
echo ""

# Test public donation endpoint
echo "1. Testing public donation (guest)..."
curl -s -X POST "$BASE_URL/api/donations/give" \
  -H "Content-Type: application/json" \
  -d '{
    "donorName": "John Smith",
    "email": "john@example.com",
    "amount": 50,
    "paymentMethod": "card",
    "message": "For the building fund",
    "isAnonymous": false,
    "category": "BUILDING"
  }'
echo ""
echo ""

# Login as member
echo "2. Logging in as member..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
echo "Login response: $LOGIN_RESPONSE"

MEMBER_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Member token extracted"
echo ""

# Test authenticated donation
echo "3. Testing authenticated donation..."
curl -s -X POST "$BASE_URL/api/donations/give" \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "donorName": "Member Donation",
    "amount": 25,
    "paymentMethod": "card",
    "category": "GENERAL"
  }'
echo ""
echo ""

# Test getting user donations
echo "4. Testing get user donations..."
curl -s -H "Authorization: Bearer $MEMBER_TOKEN" \
  "$BASE_URL/api/donations/my-donations"
echo ""
echo ""

# Test getting campaigns
echo "5. Testing get campaigns..."
curl -s "$BASE_URL/api/donations/campaigns"
echo ""
echo ""

# Login as admin for admin endpoints
echo "6. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
ADMIN_TOKEN=$(echo "$ADMIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Admin token extracted"
echo ""

# Test admin endpoints
echo "7. Testing admin donation summary..."
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" \
  "$BASE_URL/api/donations/admin/summary"
echo ""
echo ""

echo "8. Testing admin get all donations..."
curl -s -H "Authorization: Bearer $ADMIN_TOKEN" \
  "$BASE_URL/api/donations/admin/all"
echo ""
echo ""

echo "🎉 Donations system test completed!"
