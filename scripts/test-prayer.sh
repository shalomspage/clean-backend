#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🙏 PRAYER SYSTEM TEST"
echo "======================"

# Test basic prayer endpoints
echo "1. Testing GET /api/prayers/list..."
curl -s "$BASE_URL/api/prayers/list"
echo ""
echo ""

# Login as member
echo "2. Logging in as member..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
echo "Login response: $LOGIN_RESPONSE"

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token extracted"
echo ""

# Test creating prayer request
echo "3. Testing POST /api/prayers/create..."
curl -s -X POST "$BASE_URL/api/prayers/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Prayer for Healing",
    "description": "Please pray for my recovery from illness",
    "isPublic": true,
    "isUrgent": false
  }'
echo ""
echo ""

echo "🎉 Test completed!"
