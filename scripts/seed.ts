import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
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

  console.log('✅ Created admin user with ID:', adminUser.id)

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

  console.log('✅ Created ministries')

  // Create sample workers - FIXED: connect using user ID
  await prisma.worker.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@church.org',
      phone: '555-0101',
      role: 'Worship Leader',
      occupation: 'Music Teacher',
      userId: adminUser.id, // Connect using the actual user ID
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

  console.log('✅ Created 3 sample workers')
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
