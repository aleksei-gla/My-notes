# Setup Guide for Private Notes App

## Prerequisites

Before running this application, you need to install Node.js and npm on your system.

### Installing Node.js

#### Option 1: Using Homebrew (Recommended for macOS)
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

#### Option 2: Download from Official Website
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the LTS version for macOS
3. Run the installer

#### Option 3: Using Node Version Manager (nvm)
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart your terminal or run:
source ~/.bashrc

# Install and use Node.js
nvm install --lts
nvm use --lts
```

## After Installing Node.js

1. **Verify Installation**:
   ```bash
   node --version
   npm --version
   ```

2. **Navigate to Project Directory**:
   ```bash
   cd "/Users/laptop/Documents/EIG/WEB PROJECTS/My notes"
   ```

3. **Run Setup Script**:
   ```bash
   node setup.js
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

5. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Manual Setup (Alternative)

If the setup script doesn't work, you can set up manually:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Create Environment File**:
   ```bash
   cp env.example .env.local
   ```

3. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

4. **Create Database**:
   ```bash
   npx prisma db push
   ```

5. **Create Demo User** (Optional):
   ```bash
   npx prisma studio
   ```
   Then manually create a user with email `admin@example.com` and password `password123`

## Troubleshooting

### Common Issues

1. **Permission Errors**: Use `sudo` if needed, but consider using nvm instead
2. **Port Already in Use**: Change the port in `.env.local` or kill the process using port 3000
3. **Database Errors**: Delete `prisma/dev.db` and run `npx prisma db push` again

### Getting Help

- Check the [README.md](README.md) for detailed documentation
- Review the [Next.js documentation](https://nextjs.org/docs)
- Check [Prisma documentation](https://www.prisma.io/docs)

## Features Overview

Once set up, you'll have access to:

- ✅ **Secure Authentication** - Sign in with demo credentials
- ✅ **Note Management** - Create, edit, delete notes
- ✅ **Tag System** - Organize notes with tags
- ✅ **Search & Filter** - Find notes quickly
- ✅ **Privacy Controls** - Mark notes as private
- ✅ **Responsive Design** - Works on all devices
- ✅ **File Attachments** - Upload files to notes
- ✅ **Admin Panel** - Full note management interface

## Demo Credentials

- **Email**: admin@example.com
- **Password**: password123

## Next Steps

1. Create your first note
2. Try the search and filter features
3. Upload some file attachments
4. Organize notes with tags
5. Explore the responsive design on different screen sizes
