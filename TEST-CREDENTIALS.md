# Test Credentials for AIS Platform

## 🔐 Admin Accounts

### Admin 1
- **Email**: admin@ais.com
- **Password**: admin123456
- **Role**: ADMIN
- **Status**: ACTIVE

### Admin 2
- **Email**: admin2@ais.com
- **Password**: admin123456
- **Role**: ADMIN
- **Status**: ACTIVE

## 👥 User Accounts

### User 1 - Computer Science
- **Email**: john.doe@ais.com
- **Password**: user123456
- **Name**: John Doe
- **Major**: CS (Computer Science)
- **Year**: THIRD_YEAR
- **Status**: ACTIVE

### User 2 - Data Science
- **Email**: jane.smith@ais.com
- **Password**: user123456
- **Name**: Jane Smith
- **Major**: DS (Data Science)
- **Year**: SECOND_YEAR
- **Status**: ACTIVE

### User 3 - Software Engineering
- **Email**: bob.wilson@ais.com
- **Password**: user123456
- **Name**: Bob Wilson
- **Major**: SE (Software Engineering)
- **Year**: FOURTH_YEAR
- **Status**: ACTIVE

### User 4 - Artificial Intelligence
- **Email**: alice.brown@ais.com
- **Password**: user123456
- **Name**: Alice Brown
- **Major**: AI (Artificial Intelligence)
- **Year**: FIRST_YEAR
- **Status**: ACTIVE

### User 5 - Pending Activation
- **Email**: pending.user@ais.com
- **Password**: user123456
- **Name**: Pending User
- **Major**: IT (Information Technology)
- **Year**: SECOND_YEAR
- **Status**: DISABLED (Waiting for admin activation)

## 📋 Quick Login Guide

### Login via API:
```bash
# Admin Login
curl -X POST http://localhost:3001/api/v1/auth/authenticate \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ais.com",
    "password": "admin123456"
  }'

# User Login
curl -X POST http://localhost:3001/api/v1/auth/authenticate \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@ais.com",
    "password": "user123456"
  }'
```

### Use the returned token:
```bash
# Example: Get current user info
curl -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🗄️ Seed Database

To populate the database with these test accounts:

```bash
cd ais-backend
npm run seed
```

Or via Docker:
```bash
docker-compose exec backend npm run seed
```

## ⚠️ Security Notes

- **DO NOT use these credentials in production**
- Change all passwords before deploying to production
- These are for testing and development only
- Passwords are hashed with bcrypt in the database

## 📊 Test Scenarios

### Scenario 1: Admin Operations
1. Login as `admin@ais.com`
2. Create a new project
3. Activate pending user account
4. Promote user to admin

### Scenario 2: User Operations
1. Login as `john.doe@ais.com`
2. View all projects
3. Join a project
4. Send messages in chat

### Scenario 3: Account Activation
1. Login as `admin@ais.com`
2. Activate `pending.user@ais.com`
3. User can now login and access features
