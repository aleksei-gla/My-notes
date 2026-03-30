# 🔧 Fix Connection Refused Errors

## Symptoms:
- Frontend: White screen
- Backend: Connection refused on port 4000
- curl: Failed to connect

---

## Step 1: Check if Containers are Running

**Run this:**

```bash
cd ~/ZipParts
docker compose ps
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

**If containers show "Exited" or "Restarting":**
- Containers are crashing
- Need to check logs

---

## Step 2: Check Container Logs

**Check why containers might be failing:**

```bash
# Check backend logs
docker compose logs backend --tail=50

# Check frontend logs
docker compose logs frontend --tail=50

# Check postgres logs
docker compose logs postgres --tail=20

# Check all logs
docker compose logs --tail=100
```

**Look for:**
- Database connection errors
- Port binding errors
- Build errors
- Service crashes

---

## Step 3: Check if Ports are Actually Listening

**Check if services are listening on ports:**

```bash
# Check port 4000 (backend)
netstat -tulpn | grep :4000

# Check port 3000 (frontend)
netstat -tulpn | grep :3000

# Check port 80 (nginx)
netstat -tulpn | grep :80

# Check all listening ports
netstat -tulpn | grep LISTEN
```

**If ports are NOT listening:**
- Containers aren't running
- Services crashed
- Ports not exposed correctly

---

## Step 4: Check Docker Compose Port Binding

**Verify ports are exposed correctly:**

```bash
# Check docker-compose.yml port configuration
cat docker-compose.yml | grep -A 5 "ports:"

# Should show:
# ports:
#   - "4000:4000"
#   - "3000:3000"
```

**If ports show "127.0.0.1:4000:4000":**
- Only listening on localhost
- Need to change to "4000:4000"

---

## Step 5: Check Firewall

**Check if firewall is blocking:**

```bash
# Check firewall status
ufw status

# If active, allow ports
ufw allow 3000/tcp
ufw allow 4000/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# Reload
ufw reload

# Check again
ufw status
```

---

## Step 6: Test from Server Itself

**Test if services work locally:**

```bash
# Test backend
curl http://localhost:4000/health

# Test frontend
curl http://localhost:3000

# Test nginx
curl http://localhost
```

**If localhost works but external IP doesn't:**
- Firewall issue
- Port binding issue

---

## Common Fixes

### Fix 1: Containers Not Running

**If containers are down:**

```bash
cd ~/ZipParts

# Stop everything
docker compose down

# Start fresh
docker compose up -d

# Wait for startup
sleep 30

# Check status
docker compose ps

# Check logs
docker compose logs
```

---

### Fix 2: Services Crashing

**If containers keep restarting:**

```bash
# Check logs to see why
docker compose logs backend
docker compose logs frontend

# Common issues:
# - Database not ready
# - Missing environment variables
# - Port already in use
```

**Check database connection:**
```bash
# Check if postgres is ready
docker compose exec postgres pg_isready

# Check database logs
docker compose logs postgres
```

---

### Fix 3: Port Already in Use

**If port is already taken:**

```bash
# Find what's using port 4000
lsof -i :4000
# OR
netstat -tulpn | grep :4000

# Find what's using port 3000
lsof -i :3000
# OR
netstat -tulpn | grep :3000

# Kill the process or change port in docker-compose.yml
```

---

### Fix 4: Missing Environment Variables

**Check .env file:**

```bash
# Check if .env exists
ls -la .env

# Check critical variables
cat .env | grep -E "DATABASE_URL|JWT_SECRET|VITE_API_URL"

# If missing, create/update
nano .env
```

---

### Fix 5: Database Not Ready

**If backend can't connect to database:**

```bash
# Check postgres is running
docker compose ps postgres

# Check postgres logs
docker compose logs postgres

# Test connection
docker compose exec postgres psql -U zipparts -d zipparts_db -c "SELECT 1;"

# If fails, restart postgres
docker compose restart postgres
```

---

## Complete Diagnostic Script

**Run this complete check:**

```bash
#!/bin/bash
echo "🔍 Diagnosing Connection Issues..."
echo ""

echo "1. Checking containers..."
docker compose ps
echo ""

echo "2. Checking ports..."
netstat -tulpn | grep -E ":3000|:4000|:80"
echo ""

echo "3. Checking firewall..."
ufw status
echo ""

echo "4. Testing localhost..."
curl -s http://localhost:4000/health || echo "Backend not responding"
curl -s http://localhost:3000 | head -5 || echo "Frontend not responding"
echo ""

echo "5. Checking logs..."
docker compose logs --tail=20
echo ""

echo "✅ Diagnostic complete!"
```

**Save and run:**
```bash
nano diagnose.sh
# Paste script above
chmod +x diagnose.sh
./diagnose.sh
```

---

## Step-by-Step Fix Process

### Complete Fix:

```bash
# 1. Go to project directory
cd ~/ZipParts

# 2. Stop everything
docker compose down

# 3. Check .env file exists and is correct
cat .env | head -20

# 4. Check docker-compose.yml
cat docker-compose.yml | grep -A 3 "ports:"

# 5. Allow firewall ports
ufw allow 3000/tcp
ufw allow 4000/tcp
ufw allow 80/tcp

# 6. Start containers
docker compose up -d

# 7. Wait for startup
sleep 30

# 8. Check status
docker compose ps

# 9. Check logs
docker compose logs --tail=30

# 10. Test locally
curl http://localhost:4000/health
curl http://localhost:3000

# 11. Test from external IP (replace with your IP)
curl http://112.213.37.220:4000/health
```

---

## If Still Not Working

### Check These:

1. **Are containers actually running?**
   ```bash
   docker compose ps
   ```

2. **Are ports bound correctly?**
   ```bash
   docker compose port backend 4000
   docker compose port frontend 3000
   ```

3. **Are services listening?**
   ```bash
   docker compose exec backend netstat -tulpn
   docker compose exec frontend netstat -tulpn
   ```

4. **Check .env file:**
   ```bash
   cat .env
   # Make sure DATABASE_URL, JWT_SECRET, etc. are set
   ```

5. **Check docker-compose.yml ports:**
   ```bash
   cat docker-compose.yml | grep -A 2 "ports:"
   # Should be: "4000:4000" not "127.0.0.1:4000:4000"
   ```

---

## Quick Fix Commands

**Try these in order:**

```bash
# 1. Restart everything
cd ~/ZipParts
docker compose down
docker compose up -d
sleep 30

# 2. Check status
docker compose ps

# 3. Check logs
docker compose logs --tail=50

# 4. Fix firewall
ufw allow 3000/tcp
ufw allow 4000/tcp
ufw reload

# 5. Test
curl http://localhost:4000/health
```

---

## Summary

**Most Likely Issues:**

1. **Containers not running** → Check `docker compose ps`
2. **Services crashing** → Check `docker compose logs`
3. **Firewall blocking** → `ufw allow 3000/tcp && ufw allow 4000/tcp`
4. **Ports not exposed** → Check `docker-compose.yml`
5. **Database not ready** → Check postgres logs

**Share these outputs:**
1. `docker compose ps`
2. `docker compose logs backend --tail=30`
3. `netstat -tulpn | grep -E ":3000|:4000"`
4. `ufw status`

This will help identify the exact problem!
