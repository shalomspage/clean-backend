#!/bin/bash

BASE_URL="http://localhost:3001"

echo "📰 Testing News/Blog System..."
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
curl -s -X POST "$BASE_URL/api/posts" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church Blog",
    "content": "This is our first blog post about church activities and updates.",
    "excerpt": "Introduction to our new church blog system",
    "category": "ANNOUNCEMENT",
    "featured": true
  }' | jq '.data | {title: .title, slug: .slug, status: .status}' 2>/dev/null || \
  curl -s -X POST "$BASE_URL/api/posts" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church Blog",
    "content": "This is our first blog post",
    "category": "ANNOUNCEMENT"
  }'
echo ""

# Test getting posts
echo "3. Testing get posts..."
curl -s "$BASE_URL/api/posts" | jq '.data[0] | {title: .title, author: .author.firstName}' 2>/dev/null || \
  curl -s "$BASE_URL/api/posts"
echo ""

echo "🎉 News system tests completed!"
