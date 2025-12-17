# AIS Platform - Docker Deployment Guide

This guide explains how to deploy the AIS Platform using Docker and Docker Compose.

## 🏗️ Architecture

The platform consists of:
- **Frontend**: React application (ais-front)
- **Backend**: Next.js API with WebSocket support (ais-backend)
- **Database**: PostgreSQL
- **Cache**: Redis

## 📋 Prerequisites

- Docker (v20.10+)
- Docker Compose (v2.0+)
- Node.js 18+ (for local development)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd ~/ais
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-chars-long

# Email Configuration (for user notifications)
CLUB_EMAIL=your-email@gmail.com
CLUB_EMAIL_PASSWORD=your-app-password

# Optional: Customize ports (defaults shown)
# POSTGRES_PORT=5432
# REDIS_PORT=6379
# BACKEND_PORT=3001
# FRONTEND_PORT=3000
```

### 3. Build and Run

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (⚠️ deletes database data)
docker-compose down -v
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Backend API Docs**: http://localhost:3001 (lists all endpoints)
- **WebSocket**: ws://localhost:3001/socket.io

## 🔧 Development Setup

### Backend Development

```bash
cd ais-backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start development server
npm run dev
```

### Frontend Development

```bash
cd ais-front

# Install dependencies
npm install

# Start development server
npm start
```

## 📦 Database Management

### Run Migrations

```bash
# Inside the backend container
docker-compose exec backend npx prisma migrate deploy

# Or locally
cd ais-backend
npx prisma migrate dev
```

### Access Database

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U aisuser -d ais_db

# Or use Prisma Studio
cd ais-backend
npx prisma studio
```

### Seed Initial Data

```bash
# Create an admin user via API
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ais.com",
    "password": "admin123",
    "firstName": "Admin",
    "lastName": "User",
    "gender": "MALE",
    "major": "CS",
    "academicYear": "GRADUATE",
    "interests": []
  }'

# Activate the account (requires existing admin or direct DB access)
# Get the user ID from database and activate
docker-compose exec postgres psql -U aisuser -d ais_db -c \
  "UPDATE members SET status='ACTIVE', roles='{USER,ADMIN}' WHERE email='admin@ais.com';"
```

## 🔐 API Authentication

All protected endpoints require a JWT token in the Authorization header:

```bash
# Login
curl -X POST http://localhost:3001/api/v1/auth/authenticate \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'

# Use the returned token in subsequent requests
curl -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔌 WebSocket Usage

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001', {
  auth: {
    token: 'YOUR_JWT_TOKEN'
  }
});

socket.on('connected', (data) => {
  console.log('Connected:', data);
});

// Join a room
socket.emit('join_room', {
  roomId: 'room-uuid',
  roomType: 'direct' // or 'group'
});

// Send a message
socket.emit('send_message', {
  content: 'Hello!',
  roomId: 'room-uuid',
  roomType: 'direct'
});

// Receive messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});
```

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Database not ready - wait for health check
# 2. Missing environment variables - check .env file
# 3. Port already in use - change ports in docker-compose.yml
```

### Database connection errors

```bash
# Restart PostgreSQL
docker-compose restart postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Verify connection
docker-compose exec backend npx prisma db pull
```

### Frontend can't connect to backend

```bash
# Check if backend is running
curl http://localhost:3001/api/v1/auth/health

# Check nginx configuration
docker-compose exec frontend cat /etc/nginx/conf.d/default.conf

# Restart frontend
docker-compose restart frontend
```

## 📊 Monitoring

```bash
# View all container status
docker-compose ps

# Monitor resource usage
docker stats

# View real-time logs
docker-compose logs -f backend
```

## 🔄 Updates and Rebuilds

```bash
# Rebuild after code changes
docker-compose up -d --build

# Rebuild specific service
docker-compose up -d --build backend

# Pull latest images
docker-compose pull
```

## 🧹 Cleanup

```bash
# Stop and remove containers
docker-compose down

# Remove all data (⚠️ destructive)
docker-compose down -v

# Clean up Docker system
docker system prune -a
```

## 📝 Production Deployment

For production deployment:

1. Use a proper reverse proxy (Nginx/Traefik)
2. Enable HTTPS with SSL certificates
3. Set strong JWT_SECRET
4. Configure proper CORS origins
5. Use managed PostgreSQL (AWS RDS, DigitalOcean, etc.)
6. Set up monitoring and logging
7. Configure backup strategy for database
8. Use environment-specific configurations

## 🆘 Support

For issues and questions:
- Check logs: `docker-compose logs -f`
- Verify environment variables
- Ensure ports are not in use
- Check Docker resources (memory, disk space)
