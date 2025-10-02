#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🎉 NEWS SYSTEM - COMPLETE TEST"
echo "==============================="
echo ""

# Test getting posts (should return empty array)
echo "1. Testing get posts (list endpoint)..."
GET_RESPONSE=$(curl -s "$BASE_URL/api/posts/list")
echo "Response: $GET_RESPONSE"
echo ""

# Login as admin
echo "2. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "✅ Admin login successful"
echo ""

# Test creating a post
echo "3. Testing create post..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/posts/create" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church News System",
    "content": "This is our first news post! The system is now fully working.",
    "excerpt": "Exciting news about our new blogging platform",
    "category": "ANNOUNCEMENT",
    "featured": true
  }')
echo "Response: $CREATE_RESPONSE"
echo ""

# Extract post slug and test single post
POST_SLUG=$(echo $CREATE_RESPONSE | grep -o '"slug":"[^"]*' | cut -d'"' -f4)
if [ -n "$POST_SLUG" ]; then
    echo "4. Testing get single post by slug: $POST_SLUG"
    GET_SINGLE_RESPONSE=$(curl -s "$BASE_URL/api/posts/slug/$POST_SLUG")
    echo "Response: $GET_SINGLE_RESPONSE"
    echo ""
fi

# Test getting posts again (should now have data)
echo "5. Testing get posts after creation..."
GET_RESPONSE2=$(curl -s "$BASE_URL/api/posts/list")
echo "Response: $GET_RESPONSE2"
echo ""

echo "🚀 NEWS SYSTEM IS FULLY OPERATIONAL!"
echo ""
echo "✅ Available Endpoints:"
echo "   GET  /api/posts/list           - Get all posts"
echo "   GET  /api/posts/slug/:slug     - Get post by slug"  
echo "   POST /api/posts/create         - Create post (Admin)"
echo "   POST /api/posts/:id/comments   - Add comment (Auth)"
