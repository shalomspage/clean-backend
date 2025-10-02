#!/bin/bash

BASE_URL="http://localhost:3001"

echo "📰 Testing News/Blog System (Debug Mode)..."
echo ""

# Login as admin
echo "1. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
echo "Login Response: $ADMIN_RESPONSE"
ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Admin Token: $ADMIN_TOKEN"
echo ""

# Test creating a post
echo "2. Testing create post (Full Response)..."
curl -s -X POST "$BASE_URL/api/posts" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church Blog",
    "content": "This is our first blog post about church activities and updates.",
    "excerpt": "Introduction to our new church blog system",
    "category": "ANNOUNCEMENT",
    "featured": true
  }'
echo ""
echo ""

# Test getting posts
echo "3. Testing get posts (Full Response)..."
curl -s "$BASE_URL/api/posts"
echo ""
