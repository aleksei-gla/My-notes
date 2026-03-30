# 🔧 Troubleshooting Connection Issues

## Issue 1: White Screen on Frontend (Port 3000)
## Issue 2: Connection Refused on Backend (Port 4000)

---

## Step 1: Check if Docker Containers are Running

**Run this on your server:**

```bash
# Check container status
docker compose ps

# Should show all services as "Up"
# If any show "Exited" or "Restarting" → problem!
```

**Expected output:**
```
NAME                  STATUS
zipparts-postgres     Up
zipparts-redis       Up
zipparts-backend     Up
zipparts-frontend    Up
zipparts-nginx       Up
```

**If containers are not running:**
```bash
# Start them
cd ~/ZipParts
docker compose up -d

# Wait 30 seconds
sleep 30

# Check again
docker compose ps
```

---

## Step 2: Check if Ports are Listening

**Check if ports are open:**

```bash
# Check port 3000 (frontend)
netstat -tulpn | grep :3000

# Check port 4000 (backend)
netstat -tulpn | grep :4000

# Check port 80 (nginx)
netstat -tulpn | grep :80
```

**If ports are NOT listening:**
- Containers might not be running
- Ports might not be exposed correctly
- Services might have crashed

---

## Step 3: Check Firewall Settings

**Check if firewall is blocking ports:**

```bash
# Check firewall status
ufw status

# If firewall is active, allow ports:
ufw allow 3000/tcp
ufw allow 4000/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# Reload firewall
ufw reload
```

---

## Step 4: Check Container Logs

**Check what's happening:**

```bash
# Check backend logs
docker compose logs backend

# Check frontend logs
docker compose logs frontend

# Check all logs
docker compose logs

# Check last 50 lines
docker compose logs --tail=50
```

**Look for errors:**
- Database connection errors
- Port binding errors
- Build errors
- Service crashes

---

## Step 5: Test from Server Itself

**Test if services work locally:**

```bash
# Test backend health endpoint
curl http://localhost:4000/health

# Test frontend
curl http://localhost:3000

# Test nginx
curl http://localhost
```

**If these work locally but not from outside:**
- Firewall issue
- Port binding issue (only listening on localhost)

---

## Common Issues & Fixes

### Issue 1: Containers Not Running

**Symptoms:**
- `docker compose ps` shows "Exited"
- Ports not listening

**Fix:**
```bash
# Check logs to see why they stopped
docker compose logs backend
docker compose logs frontend

# Restart containers
docker compose restart

# Or rebuild and start
docker compose up -d --build
```

---

### Issue 2: Port Binding Issue

**Symptoms:**
- Services work on `localhost` but not from outside
- Connection refused from external IP

**Fix:**
Check `docker-compose.yml` - ports should be:
```yaml
ports:
  - "4000:4000"  # Not "127.0.0.1:4000:4000"
  - "3000:3000"  # Not "127.0.0.1:3000:3000"
```

---

### Issue 3: Frontend White Screen

**Possible causes:**
1. Frontend not built correctly
2. API URL misconfigured
3. JavaScript errors

**Check:**
```bash
# Check frontend logs
docker compose logs frontend

# Check if dist folder exists in container
docker compose exec frontend ls -la /usr/share/nginx/html

# Rebuild frontend
docker compose build frontend --no-cache
docker compose up -d frontend
```

---

### Issue 4: Backend Connection Refused

**Possible causes:**
1. Backend not running
2. Port not exposed
3. Firewall blocking
4. Wrong IP address

**Check:**
```bash
# Check if backend is running
docker compose ps backend

# Check backend logs
docker compose logs backend

# Test locally
curl http://localhost:4000/health

# Check port binding
docker compose port backend 4000
```

---

## Complete Troubleshooting Checklist

### ✅ Run These Commands:

```bash
# 1. Check containers
docker compose ps

# 2. Check logs
docker compose logs --tail=50

# 3. Check ports
netstat -tulpn | grep -E ":3000|:4000|:80"

# 4. Check firewall
ufw status

# 5. Test locally
curl http://localhost:4000/health
curl http://localhost:3000

# 6. Check .env file
cat .env | grep -E "VITE_API_URL|CORS_ORIGIN"
```

---

## Quick Fixes

### Fix 1: Restart Everything

```bash
cd ~/ZipParts
docker compose down
docker compose up -d
sleep 30
docker compose ps
```

### Fix 2: Rebuild Everything

```bash
cd ~/ZipParts
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Fix 3: Check and Fix Firewall

```bash
# Allow all necessary ports
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw allow 3000/tcp  # Frontend
ufw allow 4000/tcp  # Backend

# Enable firewall
ufw enable

# Check status
ufw status
```

---

## Verify Your IP Address

**Make sure you're using the correct IP:**

```bash
# Check your server's public IP
curl ifconfig.me

# Or
hostname -I

# Make sure .env uses this IP
cat .env | grep YOUR_SERVER_IP
```

**Replace `YOUR_SERVER_IP` in `.env` with actual IP:**
```bash
# Edit .env
nano .env

# Find and replace:
VITE_API_URL=http://112.213.37.220:4000/api/v1
CORS_ORIGIN=http://112.213.37.220:3000

# Save and restart
docker compose restart
```

---

## Step-by-Step Debugging

### 1. Check Containers:
```bash
docker compose ps
```

### 2. If containers are down:
```bash
docker compose up -d
docker compose logs
```

### 3. Check ports:
```bash
netstat -tulpn | grep -E ":3000|:4000"
```

### 4. Check firewall:
```bash
ufw status
ufw allow 3000/tcp
ufw allow 4000/tcp
```

### 5. Test locally:
```bash
curl http://localhost:4000/health
curl http://localhost:3000
```

### 6. Check .env:
```bash
cat .env | grep -E "VITE_API_URL|CORS_ORIGIN"
```

---

## Summary

**Most Common Issues:**

1. **Containers not running** → `docker compose up -d`
2. **Firewall blocking ports** → `ufw allow 3000/tcp && ufw allow 4000/tcp`
3. **Wrong IP in .env** → Update `.env` with correct IP
4. **Ports not exposed** → Check `docker-compose.yml`
5. **Services crashed** → Check logs: `docker compose logs`

**Quick Fix:**
```bash
cd ~/ZipParts
docker compose down
docker compose up -d
ufw allow 3000/tcp
ufw allow 4000/tcp
sleep 30
docker compose ps
curl http://localhost:4000/health
```
