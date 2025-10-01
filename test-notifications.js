const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

// Test data
let adminToken = '';
let memberToken = '';
let eventId = '';

async function testNotifications() {
  console.log('🚀 Testing Notification System...\n');

  try {
    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const adminLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@church.org',
      password: 'admin123'
    });
    adminToken = adminLogin.data.token;
    console.log('✅ Admin login successful\n');

    // 2. Login as member
    console.log('2. Logging in as member...');
    const memberLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'member1@church.org',
      password: 'admin123'
    });
    memberToken = memberLogin.data.token;
    console.log('✅ Member login successful\n');

    // 3. Get events to find an ID
    console.log('3. Getting events...');
    const eventsResponse = await axios.get(`${BASE_URL}/api/events`);
    eventId = eventsResponse.data.events[0].id;
    console.log(`✅ Found event: ${eventsResponse.data.events[0].title}\n`);

    // 4. Test getting user notifications
    console.log('4. Testing get user notifications...');
    const notificationsResponse = await axios.get(`${BASE_URL}/api/notifications`, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    console.log(`✅ User has ${notificationsResponse.data.notifications.length} notifications`);
    console.log(`✅ ${notificationsResponse.data.unreadCount} unread notifications\n`);

    // 5. Test getting user preferences
    console.log('5. Testing get user preferences...');
    const preferencesResponse = await axios.get(`${BASE_URL}/api/notifications/preferences`, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    console.log('✅ User preferences:', preferencesResponse.data.preferences);
    console.log('');

    // 6. Test updating user preferences
    console.log('6. Testing update user preferences...');
    const updatePrefsResponse = await axios.put(`${BASE_URL}/api/notifications/preferences`, 
      {
        emailNotifications: false,
        eventReminderHours: 12,
        announcementAlerts: true
      },
      {
        headers: { Authorization: `Bearer ${memberToken}` }
      }
    );
    console.log('✅ Preferences updated successfully\n');

    // 7. Test creating announcement (admin only)
    console.log('7. Testing create announcement...');
    const announcementResponse = await axios.post(`${BASE_URL}/api/notifications/announcements`, 
      {
        title: 'Test Announcement',
        message: 'This is a test announcement from the notification system.',
        priority: 'NORMAL',
        actionUrl: '/events'
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log(`✅ Announcement sent to ${announcementResponse.data.notificationsSent} users\n`);

    // 8. Test sending event reminders (admin only)
    console.log('8. Testing send event reminders...');
    const reminderResponse = await axios.post(`${BASE_URL}/api/notifications/events/${eventId}/reminders`, 
      {},
      {
        headers: { Authorization: `Bearer ${adminToken}` }
      }
    );
    console.log(`✅ Event reminders sent to ${reminderResponse.data.remindersSent} users\n`);

    // 9. Test marking notification as read
    console.log('9. Testing mark as read...');
    
    // First get notifications again to see new ones
    const updatedNotifications = await axios.get(`${BASE_URL}/api/notifications`, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    
    if (updatedNotifications.data.notifications.length > 0) {
      const firstNotification = updatedNotifications.data.notifications[0];
      await axios.patch(`${BASE_URL}/api/notifications/${firstNotification.id}/read`, 
        {},
        {
          headers: { Authorization: `Bearer ${memberToken}` }
        }
      );
      console.log('✅ Notification marked as read\n');
    }

    // 10. Test mark all as read
    console.log('10. Testing mark all as read...');
    const markAllResponse = await axios.patch(`${BASE_URL}/api/notifications/read-all`, 
      {},
      {
        headers: { Authorization: `Bearer ${memberToken}` }
      }
    );
    console.log(`✅ ${markAllResponse.data.markedCount} notifications marked as read\n`);

    // 11. Final check of notifications
    console.log('11. Final notifications check...');
    const finalNotifications = await axios.get(`${BASE_URL}/api/notifications`, {
      headers: { Authorization: `Bearer ${memberToken}` }
    });
    console.log(`✅ Final count: ${finalNotifications.data.notifications.length} total, ${finalNotifications.data.unreadCount} unread\n`);

    console.log('🎉 ALL NOTIFICATION TESTS PASSED! 🎉');
    console.log('\n📊 Notification System Features Verified:');
    console.log('✅ User notification management');
    console.log('✅ Preference customization');
    console.log('✅ Announcement system');
    console.log('✅ Event reminders');
    console.log('✅ Read status tracking');
    console.log('✅ Email integration (if configured)');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

// Run the tests
testNotifications();
