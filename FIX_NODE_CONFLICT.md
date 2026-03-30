# 🔧 How to Fix Node.js Package Conflict

## The Problem

**Error:** `trying to overwrite '/usr/include/node/common.gypi', which is also in package libnode-dev`

There's a **conflict** between:
- Old Node.js packages (`libnode-dev 12.22.9`)
- New Node.js package (`nodejs 18.20.8`)

Both try to install the same file, causing a conflict.

---

## Why This Happens

### Package Conflict:
- ✅ Old Node.js 12.x is installed
- ✅ Includes `libnode-dev` package
- ✅ New Node.js 18.x conflicts with old packages
- ❌ Can't install both at the same time

### What Happens:
1. You try to install Node.js 18
2. Old Node.js 12 packages are still installed
3. Both packages want the same files
4. dpkg (package manager) blocks installation
5. Error occurs

---

## Solution: Remove Old Node.js First

### Option 1: Complete Removal (Recommended)

**Run these commands:**

```bash
# 1. Remove all old Node.js packages
apt remove --purge nodejs npm libnode-dev libnode72 nodejs-doc -y

# 2. Clean up
apt autoremove -y
apt autoclean

# 3. Remove any remaining Node.js files
rm -rf /usr/bin/node /usr/bin/npm /usr/include/node /usr/lib/node_modules

# 4. Now install Node.js 18.x fresh
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 5. Verify installation
node --version
npm --version
```

---

### Option 2: Force Overwrite (Quick but Risky)

**If Option 1 doesn't work:**

```bash
# 1. Remove conflicting package
apt remove libnode-dev -y

# 2. Install with force overwrite
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs --force-overwrite

# 3. Verify
node --version
```

---

### Option 3: Use NVM Instead (Alternative)

**If package conflicts persist, use NVM:**

```bash
# 1. Remove old Node.js
apt remove --purge nodejs npm libnode-dev -y

# 2. Install NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 3. Reload shell
source ~/.bashrc

# 4. Install Node.js 18 via NVM
nvm install 18
nvm use 18
nvm alias default 18

# 5. Verify
node --version
```

---

## Step-by-Step Fix Process

### Complete Process:

```bash
# 1. Check what Node.js packages are installed
dpkg -l | grep node
# You'll see: nodejs, libnode-dev, etc.

# 2. Remove all Node.js related packages
apt remove --purge nodejs npm libnode-dev libnode72 nodejs-doc -y

# 3. Clean up
apt autoremove -y
apt autoclean

# 4. Verify removal
node --version
# Should show: command not found (good!)

# 5. Install Node.js 18.x fresh
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -

# 6. Install Node.js
apt install -y nodejs

# 7. Verify new installation
node --version
# Should show: v18.20.8 or similar ✅

npm --version
# Should show: 10.x.x or similar ✅
```

---

## If You Get "command not found" After Removal

**This is normal!** You removed old Node.js. Now install new one:

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version
```

---

## Alternative: Fix Conflict Manually

**If above doesn't work:**

```bash
# 1. Remove conflicting package specifically
apt remove libnode-dev -y

# 2. Fix broken packages
apt --fix-broken install

# 3. Try installing again
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# 4. If still fails, force overwrite
apt install -y nodejs --force-overwrite
```

---

## Verification After Fix

**Check everything works:**

```bash
# 1. Check Node.js version
node --version
# Should show: v18.x.x ✅

# 2. Check npm version
npm --version
# Should show: 10.x.x ✅

# 3. Check which node
which node
# Should show: /usr/bin/node ✅

# 4. Test npm install
cd ~/ZipParts/backend
npm install
# Should work without errors ✅
```

---

## Complete Fix Script

**Run this complete script:**

```bash
#!/bin/bash
# Remove old Node.js completely
apt remove --purge nodejs npm libnode-dev libnode72 nodejs-doc -y
apt autoremove -y
apt autoclean

# Install Node.js 18.x fresh
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version
npm --version

echo "✅ Node.js upgraded successfully!"
```

**Save and run:**
```bash
# Save as fix-node.sh
nano fix-node.sh
# Paste the script above
# Save: Ctrl+X, Y, Enter

# Make executable
chmod +x fix-node.sh

# Run it
./fix-node.sh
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
sudo apt remove --purge nodejs npm libnode-dev -y
sudo curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
sudo apt install -y nodejs
```

### Issue: "Still showing old version"

**Fix:**
```bash
# Check which node
which node

# Remove all node binaries
rm -rf /usr/bin/node /usr/bin/npm
rm -rf /usr/local/bin/node /usr/local/bin/npm

# Reinstall
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version
```

---

## Summary

**The Problem:**
- Old Node.js packages conflict with new ones
- Can't install both at same time

**The Fix:**
```bash
# Remove old packages completely
apt remove --purge nodejs npm libnode-dev libnode72 nodejs-doc -y
apt autoremove -y

# Install Node.js 18.x fresh
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Verify
node --version
```

**That's it!** 🎉
