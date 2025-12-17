# AIS Platform API - Quick Reference

## 🔐 Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## 📋 API Endpoints

### Auth Service - `/api/v1/auth`

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/authenticate` | POST | Public | Login and get JWT token |
| `/register` | POST | Public | Register new user |
| `/me` | GET | User | Get current user info |
| `/activate-account/:id` | PUT | Admin | Activate user account |
| `/make-admin/:id` | PUT | Admin | Promote user to admin |
| `/health` | GET | Public | Health check |

### Project Service - `/api/v1/project`

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/create-project` | POST | Admin | Create new project |
| `/modify-project` | PUT | Admin | Update project |
| `/delete-project/:id` | DELETE | Admin | Delete project |
| `/join-project/:id` | PUT | User | Join as participant |
| `/leave-project/:id` | DELETE | User | Leave project |
| `/my-projects` | GET | User | Get user's projects |
| `/all-projects` | GET | User | Get all projects |
| `/all-project-tasks/:id` | GET | User | Get project tasks |

### Chat Service - `/api/v1/chat`

**Direct Rooms**
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/direct-room/create-room` | POST | Admin | Create direct room |
| `/direct-room/all` | GET | User | Get all direct rooms |
| `/direct-room/get-room/:id` | GET | User | Get room details |
| `/direct-room/get-participant-rooms` | GET | User | Get my rooms |

**Group Rooms**
| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/group-room/create-room` | POST | Admin | Create group room |
| `/group-room/all` | GET | User | Get all group rooms |
| `/group-room/all-participant-rooms` | GET | User | Get my rooms |

## 🔌 WebSocket Events

### Client → Server

```javascript
// Connect with JWT
const socket = io('http://localhost:3001', {
  auth: { token: 'YOUR_JWT_TOKEN' }
});

// Join a room
socket.emit('join_room', {
  roomId: 'room-uuid',
  roomType: 'direct' // or 'group'
});

// Send message
socket.emit('send_message', {
  content: 'Hello!',
  roomId: 'room-uuid',
  roomType: 'direct',
  attachmentType: 'NONE', // or IMAGE, FILE, VIDEO
  attachmentData: null
});

// Typing indicator
socket.emit('typing', {
  roomId: 'room-uuid',
  isTyping: true
});
```

### Server → Client

```javascript
// Connection confirmed
socket.on('connected', (data) => {
  console.log('Connected:', data.email);
});

// Room joined
socket.on('joined_room', (data) => {
  console.log('Joined:', data.roomId);
});

// New message received
socket.on('new_message', (message) => {
  console.log('Message:', message.content);
});

// User typing
socket.on('user_typing', (data) => {
  console.log('Typing:', data.email, data.isTyping);
});

// Error
socket.on('error', (error) => {
  console.error('Error:', error.message);
});
```

## 📝 Request Examples

### Register User
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1234567890",
    "gender": "MALE",
    "major": "CS",
    "academicYear": "THIRD_YEAR",
    "interests": ["AI", "Web Development"]
  }'
```

### Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/authenticate \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Project (Admin)
```bash
curl -X POST http://localhost:3001/api/v1/project/create-project \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "AI Chatbot",
    "description": "Building an AI-powered chatbot",
    "status": "PLANNING",
    "priority": "HIGH",
    "startDate": "2024-01-01T00:00:00Z",
    "endDate": "2024-06-01T00:00:00Z"
  }'
```

### Get All Projects
```bash
curl -X GET http://localhost:3001/api/v1/project/all-projects \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Join Project
```bash
curl -X PUT http://localhost:3001/api/v1/project/join-project/PROJECT_UUID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Direct Chat Room (Admin)
```bash
curl -X POST http://localhost:3001/api/v1/chat/direct-room/create-room \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "participant1Id": "user1-uuid",
    "participant2Id": "user2-uuid"
  }'
```

### Get My Direct Rooms
```bash
curl -X GET http://localhost:3001/api/v1/chat/direct-room/get-participant-rooms \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🗂️ Data Models

### User Registration
```typescript
{
  email: string;              // Required, valid email
  password: string;           // Required, min 6 chars
  firstName: string;          // Required
  lastName: string;           // Required
  phoneNumber?: string;       // Optional
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  major: 'CS' | 'DS' | 'IT' | 'SE' | 'AI' | 'IS' | 'OTHER';
  academicYear: 'FIRST_YEAR' | 'SECOND_YEAR' | 'THIRD_YEAR' | 
                'FOURTH_YEAR' | 'FIFTH_YEAR' | 'GRADUATE';
  interests: string[];        // Array of interests
}
```

### Project Creation
```typescript
{
  name: string;               // Required
  description?: string;       // Optional
  status?: 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED' | 
           'ON_HOLD' | 'CANCELLED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  startDate?: string;         // ISO 8601 format
  endDate?: string;           // ISO 8601 format
}
```

### Chat Message
```typescript
{
  content: string;            // Required
  roomId: string;             // Room UUID
  roomType: 'direct' | 'group';
  attachmentType?: 'NONE' | 'IMAGE' | 'FILE' | 'VIDEO';
  attachmentData?: string;    // Base64 encoded
}
```

## 📊 Response Formats

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": [ /* validation errors if any */ ]
}
```

### Login Response
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

## 🔑 Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ais_db

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRATION=86400000

# Email
CLUB_EMAIL=your-email@gmail.com
CLUB_EMAIL_PASSWORD=your-app-password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Server
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

## 🚦 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Server Error |

## 🎯 Quick Tips

1. **Get JWT Token**: Login first, save the token
2. **Admin Routes**: Require ADMIN role in JWT
3. **WebSocket Auth**: Pass token in handshake
4. **UUIDs**: Most IDs are UUIDs, not integers
5. **Timestamps**: Use ISO 8601 format
6. **File Uploads**: Base64 encode attachments

## 📚 More Documentation

- Full deployment: `DEPLOYMENT.md`
- Migration details: `ais-backend/MIGRATION.md`
- Project README: `README.md`
