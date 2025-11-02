const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🚀 Setting up Private Notes App...')

// Create .env.local file
const envContent = `# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-change-this-in-production"

# File upload
UPLOAD_DIR="./uploads"
`

if (!fs.existsSync('.env.local')) {
  fs.writeFileSync('.env.local', envContent)
  console.log('✅ Created .env.local file')
} else {
  console.log('⚠️  .env.local already exists')
}

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
  console.log('✅ Created uploads directory')
} else {
  console.log('⚠️  uploads directory already exists')
}

// Install dependencies
console.log('📦 Installing dependencies...')
try {
  execSync('npm install', { stdio: 'inherit' })
  console.log('✅ Dependencies installed')
} catch (error) {
  console.error('❌ Error installing dependencies:', error.message)
  process.exit(1)
}

// Generate Prisma client
console.log('🔧 Setting up database...')
try {
  execSync('npx prisma generate', { stdio: 'inherit' })
  console.log('✅ Prisma client generated')
} catch (error) {
  console.error('❌ Error generating Prisma client:', error.message)
  process.exit(1)
}

// Push database schema
try {
  execSync('npx prisma db push', { stdio: 'inherit' })
  console.log('✅ Database schema created')
} catch (error) {
  console.error('❌ Error creating database schema:', error.message)
  process.exit(1)
}

// Create a demo user
console.log('👤 Creating demo user...')
try {
  const bcrypt = require('bcryptjs')
  const hashedPassword = bcrypt.hashSync('password123', 10)
  
  const { PrismaClient } = require('@prisma/client')
  const prisma = new PrismaClient()
  
  // Create demo user if it doesn't exist
  prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: hashedPassword
    }
  }).then(() => {
    console.log('✅ Demo user created (admin@example.com / password123)')
    prisma.$disconnect()
  }).catch((error) => {
    console.log('⚠️  Demo user might already exist')
    prisma.$disconnect()
  })
} catch (error) {
  console.log('⚠️  Could not create demo user:', error.message)
}

console.log('\n🎉 Setup complete!')
console.log('\n📋 Next steps:')
console.log('1. Run: npm run dev')
console.log('2. Open: http://localhost:3000')
console.log('3. Sign in with: admin@example.com / password123')
console.log('\n💡 You can also run: npm run db:studio to view your database')
