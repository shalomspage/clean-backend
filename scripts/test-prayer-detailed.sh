#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🙏 DETAILED PRAYER SYSTEM TEST"
echo "==============================="

echo "1. Testing GET /api/prayers/list (should return empty array or data)..."
RESPONSE=$(curl -s -w "HTTP_STATUS:%{http_code}" "$BASE_URL/api/prayers/list")
HTTP_STATUS=$(echo "$RESPONSE" | grep -o "HTTP_STATUS:[0-9]*" | cut -d: -f2)
BODY=$(echo "$RESPONSE" | sed 's/HTTP_STATUS:.*//g')
echo "HTTP Status: $HTTP_STATUS"
echo "Response: $BODY"
echo ""

# Login as member
echo "2. Logging in as member..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
echo "Login success: $(echo "$LOGIN_RESPONSE" | grep -q '"success":true' && echo "YES" || echo "NO")"

TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token extracted: ${TOKEN:0:20}..."
echo ""

if [ -n "$TOKEN" ]; then
    echo "3. Testing POST /api/prayers/create..."
    CREATE_RESPONSE=$(curl -s -w "HTTP_STATUS:%{http_code}" -X POST "$BASE_URL/api/prayers/create" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "title": "Prayer for Healing Test",
        "description": "Please pray for my recovery from illness",
        "isPublic": true,
        "isUrgent": false
      }')
    HTTP_STATUS=$(echo "$CREATE_RESPONSE" | grep -o "HTTP_STATUS:[0-9]*" | cut -d: -f2)
    BODY=$(echo "$CREATE_RESPONSE" | sed 's/HTTP_STATUS:.*//g')
    echo "HTTP Status: $HTTP_STATUS"
    echo "Response: $BODY"
    echo ""
    
    # Extract prayer ID if creation was successful
    if [ "$HTTP_STATUS" -eq 201 ] || [ "$HTTP_STATUS" -eq 200 ]; then
        PRAYER_ID=$(echo "$BODY" | grep -o '"id":"[^"]*' | cut -d'"' -f4)
        echo "Prayer Request ID: $PRAYER_ID"
        
        if [ -n "$PRAYER_ID" ]; then
            echo "4. Testing GET /api/prayers/$PRAYER_ID..."
            curl -s "$BASE_URL/api/prayers/$PRAYER_ID"
            echo ""
        fi
    fi
fi

echo "🎉 Detailed test completed!"
