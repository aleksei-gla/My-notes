const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createDemoUser() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10)
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        name: 'Admin User',
        password: hashedPassword
      }
    })
    
    console.log('✅ Demo user created successfully!')
    console.log('Email: admin@example.com')
    console.log('Password: password123')
    
    await prisma.$disconnect()
  } catch (error) {
    console.error('Error creating user:', error)
    await prisma.$disconnect()
    process.exit(1)
  }
}

createDemoUser()
