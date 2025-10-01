import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
  await prisma.notification.deleteMany()
  await prisma.userPreferences.deleteMany()
  await prisma.attendance.deleteMany()
  await prisma.rSVP.deleteMany()
  await prisma.event.deleteMany()
  await prisma.worker.deleteMany()
  await prisma.ministry.deleteMany()
  await prisma.user.deleteMany()

  console.log('✅ Cleared existing data')

  // Create admin user and get the ID
  const hashedPassword = await bcrypt.hash('admin123', 12)
  const adminUser = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@church.org',
      password: hashedPassword,
      firstName: 'Church',
      lastName: 'Admin',
      role: 'ADMIN'
    }
  })

  // Create regular users
  const memberUser1 = await prisma.user.create({
    data: {
      username: 'member1',
      email: 'member1@church.org',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'MEMBER'
    }
  })

  const memberUser2 = await prisma.user.create({
    data: {
      username: 'member2',
      email: 'member2@church.org',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Smith',
      role: 'MEMBER'
    }
  })

  const memberUser3 = await prisma.user.create({
    data: {
      username: 'member3',
      email: 'member3@church.org',
      password: hashedPassword,
      firstName: 'Michael',
      lastName: 'Johnson',
      role: 'MEMBER'
    }
  })

  console.log('✅ Created users')

  // Create user preferences
  await prisma.userPreferences.createMany({
    data: [
      {
        userId: adminUser.id,
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        eventReminders: true,
        announcementAlerts: true,
        prayerRequestAlerts: true,
        eventReminderHours: 24
      },
      {
        userId: memberUser1.id,
        emailNotifications: true,
        smsNotifications: true,
        pushNotifications: true,
        eventReminders: true,
        announcementAlerts: true,
        prayerRequestAlerts: false,
        eventReminderHours: 12
      },
      {
        userId: memberUser2.id,
        emailNotifications: false,
        smsNotifications: false,
        pushNotifications: true,
        eventReminders: true,
        announcementAlerts: false,
        prayerRequestAlerts: true,
        eventReminderHours: 48
      },
      {
        userId: memberUser3.id,
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: false,
        eventReminders: false,
        announcementAlerts: true,
        prayerRequestAlerts: true,
        eventReminderHours: 24
      }
    ]
  })

  console.log('✅ Created user preferences')

  // Create sample ministries
  const worship = await prisma.ministry.create({
    data: { name: 'Worship Team', description: 'Music and worship ministry' }
  })
  const children = await prisma.ministry.create({
    data: { name: 'Children Ministry', description: 'Sunday school and kids programs' }
  })
  const hospitality = await prisma.ministry.create({
    data: { name: 'Hospitality', description: 'Welcome team and ushers' }
  })
  const outreach = await prisma.ministry.create({
    data: { name: 'Outreach', description: 'Community outreach and missions' }
  })

  console.log('✅ Created ministries')

  // Create sample workers
  await prisma.worker.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@church.org',
      phone: '555-0101',
      role: 'Worship Leader',
      occupation: 'Music Teacher',
      userId: adminUser.id,
      ministries: { connect: [{ id: worship.id }] }
    }
  })

  await prisma.worker.create({
    data: {
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael@church.org', 
      phone: '555-0102',
      role: 'Sunday School Teacher',
      occupation: 'Elementary Teacher',
      userId: adminUser.id,
      ministries: { connect: [{ id: children.id }] }
    }
  })

  await prisma.worker.create({
    data: {
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily@church.org',
      phone: '555-0103', 
      role: 'Greeter',
      occupation: 'Retired Nurse',
      userId: adminUser.id,
      ministries: { connect: [{ id: hospitality.id }] }
    }
  })

  console.log('✅ Created sample workers')

  // Create sample events
  const nextSunday = new Date()
  nextSunday.setDate(nextSunday.getDate() + (7 - nextSunday.getDay()))
  nextSunday.setHours(10, 0, 0, 0)

  const nextWednesday = new Date()
  nextWednesday.setDate(nextWednesday.getDate() + ((3 + 7 - nextWednesday.getDay()) % 7))
  nextWednesday.setHours(19, 0, 0, 0)

  // Sunday Service
  const sundayService = await prisma.event.create({
    data: {
      title: 'Sunday Worship Service',
      description: 'Join us for our weekly worship service with communion',
      date: nextSunday,
      startTime: '10:00 AM',
      endTime: '12:00 PM',
      location: 'Main Sanctuary',
      type: 'SERVICE',
      createdById: adminUser.id
    }
  })

  // Bible Study
  const bibleStudy = await prisma.event.create({
    data: {
      title: 'Wednesday Bible Study',
      description: 'Mid-week Bible study and prayer meeting',
      date: nextWednesday,
      startTime: '7:00 PM',
      endTime: '8:30 PM',
      location: 'Fellowship Hall',
      type: 'MEETING',
      createdById: adminUser.id
    }
  })

  // Outreach Event
  const outreachDate = new Date()
  outreachDate.setDate(outreachDate.getDate() + 14)
  outreachDate.setHours(9, 0, 0, 0)

  const outreachEvent = await prisma.event.create({
    data: {
      title: 'Community Food Drive',
      description: 'Help us serve our community by distributing food to those in need',
      date: outreachDate,
      startTime: '9:00 AM',
      endTime: '1:00 PM',
      location: 'Church Parking Lot',
      type: 'OUTREACH',
      ministryId: outreach.id,
      createdById: adminUser.id
    }
  })

  // Past event for attendance testing
  const pastEventDate = new Date()
  pastEventDate.setDate(pastEventDate.getDate() - 7)
  pastEventDate.setHours(10, 0, 0, 0)

  const pastService = await prisma.event.create({
    data: {
      title: 'Last Sunday Service',
      description: 'Previous Sunday worship service',
      date: pastEventDate,
      startTime: '10:00 AM',
      endTime: '12:00 PM',
      location: 'Main Sanctuary',
      type: 'SERVICE',
      status: 'COMPLETED',
      createdById: adminUser.id
    }
  })

  console.log('✅ Created sample events')

  // Create sample RSVPs
  await prisma.rSVP.createMany({
    data: [
      {
        eventId: sundayService.id,
        userId: memberUser1.id,
        status: 'GOING',
        guests: 2
      },
      {
        eventId: sundayService.id,
        userId: memberUser2.id,
        status: 'GOING',
        guests: 0
      },
      {
        eventId: bibleStudy.id,
        userId: memberUser1.id,
        status: 'MAYBE',
        guests: 0
      },
      {
        eventId: outreachEvent.id,
        userId: memberUser3.id,
        status: 'GOING',
        guests: 1
      }
    ]
  })

  console.log('✅ Created sample RSVPs')

  // Create sample attendance records for past event
  const checkInTime1 = new Date(pastEventDate)
  checkInTime1.setHours(9, 45, 0, 0) // 15 minutes before service

  const checkInTime2 = new Date(pastEventDate)
  checkInTime2.setHours(10, 5, 0, 0) // 5 minutes after start

  const checkInTime3 = new Date(pastEventDate)
  checkInTime3.setHours(9, 55, 0, 0) // 5 minutes before service

  await prisma.attendance.createMany({
    data: [
      {
        eventId: pastService.id,
        userId: memberUser1.id,
        checkInTime: checkInTime1,
        status: 'PRESENT',
        notes: 'Arrived early'
      },
      {
        eventId: pastService.id,
        userId: memberUser2.id,
        checkInTime: checkInTime2,
        status: 'LATE',
        notes: 'Traffic delay'
      },
      {
        eventId: pastService.id,
        userId: memberUser3.id,
        checkInTime: checkInTime3,
        status: 'PRESENT'
      },
      {
        eventId: pastService.id,
        userId: adminUser.id,
        checkInTime: checkInTime1,
        status: 'PRESENT',
        notes: 'Leading service'
      }
    ]
  })

  console.log('✅ Created sample attendance records')

  // Create sample notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: memberUser1.id,
        title: 'Welcome to Our Church!',
        message: 'We are excited to have you as part of our church family. Feel free to explore and get involved!',
        type: 'SYSTEM',
        priority: 'NORMAL',
        status: 'READ',
        sentAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        userId: memberUser1.id,
        title: 'Upcoming Event: Sunday Service',
        message: 'Reminder about Sunday Worship Service this weekend. We look forward to seeing you!',
        type: 'EVENT_REMINDER',
        priority: 'NORMAL',
        status: 'UNREAD',
        eventId: sundayService.id,
        actionUrl: '/events/' + sundayService.id
      },
      {
        userId: memberUser2.id,
        title: 'Important Church Announcement',
        message: 'We are starting a new Bible study series next month. Stay tuned for more details!',
        type: 'ANNOUNCEMENT',
        priority: 'HIGH',
        status: 'UNREAD'
      },
      {
        userId: adminUser.id,
        title: 'System Update Completed',
        message: 'The church management system has been successfully updated with new features.',
        type: 'SYSTEM',
        priority: 'LOW',
        status: 'READ'
      }
    ]
  })

  console.log('✅ Created sample notifications')

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
