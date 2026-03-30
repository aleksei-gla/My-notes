# 🔧 How to Fix Node.js Version Error

## The Problem

**Error:** `Prisma only supports Node.js >= 16.13`

Your server has Node.js version **older than 16.13**, but Prisma requires **Node.js 16.13 or higher**.

---

## Why This Happens

### Prisma Requirements:
- ✅ Requires Node.js **>= 16.13**
- ✅ Your server has Node.js **< 16.13** (probably 12.x or 14.x)
- ❌ Prisma won't install with old Node.js

### What Happens:
1. You run `npm install`
2. npm tries to install Prisma
3. Prisma checks Node.js version
4. Version is too old → Error
5. Installation fails

---

## How to Check Your Node.js Version

**Run this on your server:**

```bash
node --version
```

**Example outputs:**
- `v12.22.1` → ❌ Too old (need >= 16.13)
- `v14.21.0` → ❌ Too old (need >= 16.13)
- `v16.13.0` → ✅ OK
- `v18.17.0` → ✅ OK
- `v20.10.0` → ✅ OK

---

## Solution: Upgrade Node.js

### Option 1: Using NodeSource Repository (Recommended)

**For Ubuntu/Debian:**

```bash
# 1. Update system
apt update

# 2. Install Node.js 18.x (LTS version)
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 3. Verify installation
node --version
npm --version

# Should show: v18.x.x or higher
```

**For Node.js 20.x (latest):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
```

---

### Option 2: Using NVM (Node Version Manager)

**Install NVM:**

```bash
# Install NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload shell
source ~/.bashrc

# Install Node.js 18
nvm install 18

# Use Node.js 18
nvm use 18

# Set as default
nvm alias default 18

# Verify
node --version
```

---

### Option 3: Using Snap (Alternative)

```bash
# Install Node.js via snap
snap install node --classic

# Verify
node --version
```

---

## Step-by-Step Fix Process

### Complete Process:

```bash
# 1. Check current Node.js version
node --version
# Example: v12.22.1 (too old!)

# 2. Remove old Node.js (if needed)
apt remove nodejs npm -y

# 3. Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 4. Verify new version
node --version
# Should show: v18.x.x or higher ✅

# 5. Verify npm version
npm --version
# Should show: 9.x.x or higher ✅

# 6. Now try npm install again
cd ~/ZipParts/backend
npm install

# Should work now! ✅
```

---

## After Upgrading Node.js

**Once Node.js is upgraded:**

```bash
# 1. Go to backend directory
cd ~/ZipParts/backend

# 2. Clean old node_modules (if exists)
rm -rf node_modules package-lock.json

# 3. Install dependencies fresh
npm install

# 4. Verify package-lock.json was created
ls -la package-lock.json

# 5. Do the same for frontend
cd ../frontend
rm -rf node_modules package-lock.json
npm install

# 6. Go back to root
cd ..

# 7. Rebuild Docker
docker compose up -d --build
```

---

## Why Docker Uses Different Node.js

**Important Note:**

- Your **server's Node.js** is used when running `npm install` locally
- **Docker uses its own Node.js** (from the Docker image: `node:18-alpine`)
- Docker's Node.js is **already version 18** ✅
- But you need Node.js on server to **generate package-lock.json**

---

## Quick Fix Commands

### One-Liner to Upgrade Node.js:

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && apt install -y nodejs && node --version
```

### Then Install Dependencies:

```bash
cd ~/ZipParts/backend && npm install && cd ../frontend && npm install && cd .. && docker compose up -d --build
```

---

## Verification

**After upgrading, verify:**

```bash
# Check Node.js version
node --version
# Should be: v18.x.x or higher

# Check npm version
npm --version
# Should be: 9.x.x or higher

# Try installing Prisma
cd ~/ZipParts/backend
npm install
# Should work without errors now!
```

---

## Common Issues

### Issue: "curl: command not found"

**Fix:**
```bash
apt update
apt install curl -y
```

### Issue: "Permission denied"

**Fix:**
```bash
# Use sudo
sudo curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
sudo apt install -y nodejs
```

### Issue: "Old Node.js still showing"

**Fix:**
```bash
# Remove old Node.js completely
apt remove nodejs npm -y
apt autoremove -y

# Install fresh
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
which node
node --version
```

---

## Summary

**The Problem:**
- Your server has Node.js < 16.13
- Prisma requires Node.js >= 16.13
- Can't install Prisma → npm install fails

**The Fix:**
```bash
# Upgrade Node.js to 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version

# Then install dependencies
cd ~/ZipParts/backend
npm install
```

**That's it!** 🎉
