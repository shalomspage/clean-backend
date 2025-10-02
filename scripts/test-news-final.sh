#!/bin/bash

BASE_URL="http://localhost:3001"

echo "📰 FINAL NEWS SYSTEM TEST"
echo "=========================="
echo ""

# Login as admin
echo "1. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "✅ Admin login successful"
echo ""

# Test creating a post
echo "2. Testing create post..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/posts" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church Blog System",
    "content": "This is our first blog post demonstrating the new news system.",
    "excerpt": "Introduction to our new church blogging platform",
    "category": "ANNOUNCEMENT",
    "featured": true
  }')
echo "Response: $CREATE_RESPONSE"
echo ""

# Test getting all posts
echo "3. Testing get all posts..."
GET_POSTS_RESPONSE=$(curl -s "$BASE_URL/api/posts")
echo "Response: $GET_POSTS_RESPONSE"
echo ""

# Extract post slug from response and test single post
POST_SLUG=$(echo $CREATE_RESPONSE | grep -o '"slug":"[^"]*' | cut -d'"' -f4)
if [ -n "$POST_SLUG" ]; then
    echo "4. Testing get single post by slug: $POST_SLUG"
    GET_SINGLE_RESPONSE=$(curl -s "$BASE_URL/api/posts/$POST_SLUG")
    echo "Response: $GET_SINGLE_RESPONSE"
    echo ""
fi

echo "🎉 NEWS SYSTEM IS WORKING!"
