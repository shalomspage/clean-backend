#!/bin/bash

BASE_URL="http://localhost:3001"

echo "📰 COMPREHENSIVE NEWS SYSTEM TEST"
echo "=================================="
echo ""

# Login as admin
echo "1. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
echo "Full login response: $ADMIN_RESPONSE"
ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Admin token extracted: ${ADMIN_TOKEN:0:20}..."
echo ""

# Test creating a post
echo "2. Testing create post..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/posts" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Welcome to Our Church Blog System",
    "content": "This is our first blog post demonstrating the new news system. We can now share updates, sermons, and announcements with our church community.",
    "excerpt": "Introduction to our new church blogging platform",
    "category": "ANNOUNCEMENT",
    "featured": true
  }')
echo "Create post response: $CREATE_RESPONSE"
echo ""

# Test getting all posts
echo "3. Testing get all posts..."
GET_POSTS_RESPONSE=$(curl -s "$BASE_URL/api/posts")
echo "Get posts response: $GET_POSTS_RESPONSE"
echo ""

# Extract post slug from response
POST_SLUG=$(echo $CREATE_RESPONSE | grep -o '"slug":"[^"]*' | cut -d'"' -f4)
if [ -n "$POST_SLUG" ]; then
    echo "4. Testing get single post by slug: $POST_SLUG"
    GET_SINGLE_RESPONSE=$(curl -s "$BASE_URL/api/posts/$POST_SLUG")
    echo "Get single post response: $GET_SINGLE_RESPONSE"
    echo ""
fi

# Login as member to test comments
echo "5. Logging in as member..."
MEMBER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
MEMBER_TOKEN=$(echo $MEMBER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Member token extracted: ${MEMBER_TOKEN:0:20}..."
echo ""

# Test adding a comment (if we have a post ID)
POST_ID=$(echo $CREATE_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)
if [ -n "$POST_ID" ]; then
    echo "6. Testing add comment to post: $POST_ID"
    COMMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/posts/$POST_ID/comments" \
      -H "Authorization: Bearer $MEMBER_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "content": "This is a test comment from a church member. Great post!"
      }')
    echo "Add comment response: $COMMENT_RESPONSE"
    echo ""
fi

echo "🎉 COMPREHENSIVE TEST COMPLETED!"
echo ""
echo "📋 Manual verification checklist:"
echo "   • Check server logs for any errors"
echo "   • Verify posts appear in the database"
echo "   • Test different categories and features"
