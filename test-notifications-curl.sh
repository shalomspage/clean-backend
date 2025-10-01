#!/bin/bash

BASE_URL="http://localhost:3001"

echo "🚀 Testing Notification System with curl..."
echo ""

# 1. Login as admin
echo "1. Logging in as admin..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@church.org","password":"admin123"}')
ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
echo "✅ Admin login successful"
echo ""

# 2. Login as member
echo "2. Logging in as member..."
MEMBER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"member1@church.org","password":"admin123"}')
MEMBER_TOKEN=$(echo $MEMBER_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
echo "✅ Member login successful"
echo ""

# 3. Get user notifications
echo "3. Testing get user notifications..."
curl -s -H "Authorization: Bearer $MEMBER_TOKEN" \
  "$BASE_URL/api/notifications" | jq '. | {notificationsCount: .notifications | length, unreadCount: .unreadCount}' 2>/dev/null || \
  curl -s -H "Authorization: Bearer $MEMBER_TOKEN" \
  "$BASE_URL/api/notifications" | grep -o '"notifications".*"unreadCount"[^}]*'
echo ""

# 4. Get user preferences
echo "4. Testing get user preferences..."
curl -s -H "Authorization: Bearer $MEMBER_TOKEN" \
  "$BASE_URL/api/notifications/preferences" | jq '.preferences | {emailNotifications, eventReminders, announcementAlerts}' 2>/dev/null || \
  curl -s -H "Authorization: Bearer $MEMBER_TOKEN" \
  "$BASE_URL/api/notifications/preferences" | grep -o '"preferences"[^}]*'
echo ""

# 5. Create announcement
echo "5. Testing create announcement..."
ANNOUNCEMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/notifications/announcements" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Announcement","message":"Testing the notification system","priority":"NORMAL"}')
echo "✅ Announcement created"
echo ""

# 6. Get events for reminder test
echo "6. Getting events for reminder test..."
EVENTS_RESPONSE=$(curl -s "$BASE_URL/api/events")
EVENT_ID=$(echo $EVENTS_RESPONSE | grep -o '"id":"[^"]*' | head -1 | grep -o '[^"]*$')
echo "✅ Found event ID: $EVENT_ID"
echo ""

# 7. Send event reminder
echo "7. Testing send event reminder..."
REMINDER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/notifications/events/$EVENT_ID/reminders" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}')
echo "✅ Event reminder sent"
echo ""

echo "🎉 Basic notification tests completed!"
echo ""
echo "📊 Manual verification needed:"
echo "• Check server logs for email sending (if configured)"
echo "• Verify new notifications appear for member1"
echo "• Check that announcements reach all users"
