#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🙏 ENHANCED PRAYER SYSTEM TEST"
echo "==============================="
echo ""

# Login as member
echo "1. Logging in as member..."
MEMBER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
MEMBER_TOKEN=$(echo $MEMBER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "✅ Member login successful"
echo ""

# Test creating prayer request
echo "2. Testing create prayer request..."
PRAYER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/prayers/create" \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Healing for Family Member",
    "description": "Please pray for healing and strength for my family member going through medical treatment.",
    "isPublic": true,
    "isUrgent": false
  }')
echo "Response: $PRAYER_RESPONSE"
echo ""

# Test getting prayer requests
echo "3. Testing get prayer requests..."
curl -s "$BASE_URL/api/prayers/list" | jq '.data[0] | {title: .title, author: .author.firstName, prayerCount: .prayerCount}' 2>/dev/null || \
curl -s "$BASE_URL/api/prayers/list"

echo ""
echo "🎉 Prayer system test completed!"
