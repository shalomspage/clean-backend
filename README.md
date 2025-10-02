# 🏛️ Church Workers Management System - Backend

A robust, secure, and scalable backend API for managing church workers, ministries, and member authentication. Built with Express.js, TypeScript, and PostgreSQL.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Express.js](https://img.shields.io/badge/Express.js-4.18-lightgrey)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.0-purple)

## 🚀 Features

### 🔐 Authentication & Security
- **JWT-based authentication** with secure token management
- **User registration & login** with email/username support
- **Password reset flow** with email integration
- **Role-based access control** (Admin, Member)
- **Protected API routes** with middleware
- **Password hashing** with bcrypt

### 👥 User Management
- **User profiles** with personal information
- **Profile picture upload** with Cloudinary integration
- **Avatar management** (upload/remove)
- **User role management**

### 📊 Workers & Ministries
- **Worker management** with detailed profiles
- **Ministry assignment** for workers
- **Worker status tracking** (Active, Inactive, On Break)
- **Search and filter** capabilities
- **Database seeding** with sample data

### 🆕 News & Blog System
- **Blog posts** with rich content and categories
- **Auto-slug generation** for SEO-friendly URLs
- **Comment system** for member engagement
- **Post categories** (Announcements, Sermons, Ministries, Devotionals)
- **Featured posts** and publishing controls

### 🙏 Enhanced Prayer System
- **Prayer requests** with status tracking
- **Prayer commitment** tracking (who's praying)
- **Prayer updates** and testimonies
- **Ministry-specific prayers**
- **Urgent prayer flags** and anonymous options

### 💰 Donations System
- **One-time & recurring donations**
- **Donation campaigns** with progress tracking
- **Payment method tracking** (card, bank transfer, etc.)
- **Donation categories** (General, Building, Missions, Outreach)
- **Analytics and reporting** for admins

### 📧 Email System
- **Transactional emails** for password reset
- **Professional email templates**
- **Ethereal Email integration** for development
- **Ready for production** email services

### 🛠️ Technical Features
- **TypeScript** for type safety
- **Prisma ORM** for database management
- **Express.js** with modern middleware
- **CORS enabled** for frontend integration
- **Environment-based configuration**
- **Comprehensive error handling**

## 📋 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | User login | No |
| POST | /api/auth/forgot-password | Request password reset | No |
| POST | /api/auth/reset-password | Reset password with token | No |
| GET | /api/auth/profile | Get user profile | Yes |
| POST | /api/auth/avatar | Upload profile picture | Yes |
| DELETE | /api/auth/avatar | Remove profile picture | Yes |

### Workers Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | /api/workers | List all workers | No |
| GET | /api/workers/:id | Get worker by ID | No |
| GET | /api/workers/role/:role | Get workers by role | No |

### Events Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | /api/events | List all events (with filters) | No |
| GET | /api/events/:id | Get event details | No |
| POST | /api/events | Create new event | Yes |
| PUT | /api/events/:id | Update event | Yes |
| DELETE | /api/events/:id | Delete event | Yes |
| POST | /api/events/:id/rsvp | RSVP to event | Yes |

#### Event Types:
- `SERVICE` - Regular worship services
- `MEETING` - Bible studies, prayer meetings
- `OUTREACH` - Community service events
- `SPECIAL` - Special events, conferences
- `SOCIAL` - Fellowship events

#### Event Filters:
- `ministry` - Filter by ministry ID
- `type` - Filter by event type
- `status` - Filter by event status
- `fromDate` & `toDate` - Date range filter
- `page` & `limit` - Pagination

### Attendance Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | /api/attendance/events/:eventId/check-in | Check in to event | Yes | Member |
| POST | /api/attendance/events/:eventId/check-out | Check out from event | Yes | Member |
| GET | /api/attendance/user/history | Get user attendance history | Yes | Member |
| GET | /api/attendance/events/:eventId | Get event attendance | Yes | Admin |
| GET | /api/attendance/analytics | Get attendance analytics | Yes | Admin |
| POST | /api/attendance/manual | Manual attendance entry | Yes | Admin |

#### Attendance Status:
- `PRESENT` - Attended on time
- `LATE` - Arrived after start time
- `ABSENT` - Marked as absent
- `EXCUSED` - Absent with valid reason

#### Query Parameters:
- `days` - Number of days for history (default: 30)
- `date` - Specific date for event attendance
- `startDate` & `endDate` - Date range for analytics
- `ministry` - Filter by ministry for analytics

### 🆕 News & Blog Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | /api/posts/list | Get all published posts | No | - |
| GET | /api/posts/slug/:slug | Get post by slug | No | - |
| POST | /api/posts/create | Create new post | Yes | Admin |
| POST | /api/posts/:postId/comments | Add comment to post | Yes | Member |

#### Post Categories:
- `ANNOUNCEMENT` - Church announcements
- `SERMON` - Sermon notes and summaries
- `MINISTRY` - Ministry updates and spotlights
- `DEVOTIONAL` - Daily devotionals
- `EVENT_RECAP` - Event summaries and photos

### 🙏 Prayer System Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | /api/prayers/list | Get prayer requests | No | - |
| GET | /api/prayers/:id | Get single prayer request | No | - |
| POST | /api/prayers/create | Create prayer request | Yes | Member |
| POST | /api/prayers/:id/pray | Commit to pray for request | Yes | Member |
| POST | /api/prayers/:id/updates | Add prayer update | Yes | Member |
| PUT | /api/prayers/:id | Update prayer request | Yes | Admin |

#### Prayer Features:
- Public/Private prayer requests
- Urgent prayer flags
- Anonymous prayer options
- Ministry-specific prayers
- Prayer commitment tracking

### 💰 Donations Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | /api/donations/give | Make donation | No | - |
| GET | /api/donations/campaigns | Get donation campaigns | No | - |
| GET | /api/donations/my-donations | Get user donation history | Yes | Member |
| GET | /api/donations/admin/all | Get all donations | Yes | Admin |
| GET | /api/donations/admin/summary | Get donation analytics | Yes | Admin |
| POST | /api/donations/admin/campaigns | Create campaign | Yes | Admin |

#### Donation Features:
- One-time and recurring donations
- Multiple payment methods
- Donation categories (General, Building, Missions, Outreach)
- Campaign progress tracking
- Anonymous donation options

### Notification Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | /api/notifications | Get user notifications | Yes | Member |
| PATCH | /api/notifications/:id/read | Mark notification as read | Yes | Member |
| PATCH | /api/notifications/read-all | Mark all as read | Yes | Member |
| GET | /api/notifications/preferences | Get user preferences | Yes | Member |
| PUT | /api/notifications/preferences | Update preferences | Yes | Member |
| POST | /api/notifications/announcements | Create announcement | Yes | Admin |
| POST | /api/notifications/events/:eventId/reminders | Send event reminders | Yes | Admin |

#### Notification Types:
- `ANNOUNCEMENT` - Church-wide announcements
- `EVENT_REMINDER` - Event reminders for RSVP'd users
- `SYSTEM` - System notifications
- `PRAYER_REQUEST` - Prayer request notifications

#### Priority Levels:
- `LOW` - Informational notifications
- `NORMAL` - Regular notifications
- `HIGH` - Important announcements
- `URGENT` - Critical updates

#### User Preferences:
- Email, SMS, and push notification settings
- Event reminder timing (hours before event)
- Alert types (announcements, prayer requests, etc.)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/shalomspage/church-workers-backend.git
   cd church-workers-backend
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   \`\`\`bash
   cp .env.example .env
   # Edit .env with your configuration
   \`\`\`

4. **Set up database**
   \`\`\`bash
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev
   
   # Seed with sample data (optional)
   npm run db:seed
   \`\`\`

5. **Start development server**
   \`\`\`bash
   npm run dev
   \`\`\`

The API will be running at http://localhost:3001

## ⚙️ Environment Variables

Create a .env file in the root directory:

\`\`\`env
# Server
NODE_ENV=development
BACKEND_PORT=3001

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/church_workers"

# JWT
JWT_SECRET=your-super-secure-jwt-secret

# Frontend (for CORS)
FRONTEND_URL=http://localhost:3000

# Email (Development - Ethereal Email)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your-ethereal-email
SMTP_PASS=your-ethereal-password

# Cloudinary (for profile pictures)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
\`\`\`

## 🗄️ Database Schema

The system uses Prisma ORM with the following main models:

### Core Models
- **Users** - Authentication and profiles
- **Workers** - Staff and volunteer management
- **Ministries** - Church ministry definitions
- **Events** - Event management and RSVPs
- **Attendance** - Member attendance tracking

### 🆕 New Models
- **Posts & Comments** - News and blog system
- **PrayerRequests, Prayers, PrayerUpdates** - Enhanced prayer system
- **Donations, DonationCampaigns, RecurringDonations** - Donations management
- **Notifications** - User notification system

## 🛠️ Development

### Available Scripts

\`\`\`bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start           # Start production server
npm run db:seed     # Seed database with sample data
npm run db:studio   # Open Prisma Studio for database management
npm run db:push     # Push schema changes to database
\`\`\`

### Testing the System

Test scripts are available in the \`scripts/\` directory:

\`\`\`bash
# Test donations system
./scripts/test-donations.sh

# Test prayer system
./scripts/test-prayer.sh

# Test news system
./scripts/test-news-working.sh
\`\`\`

### Project Structure

\`\`\`
src/
├── controllers/     # Route handlers
├── middleware/      # Authentication & validation
├── routes/          # Express route definitions
├── services/        # Business logic
├── types/           # TypeScript interfaces
├── utils/           # Utilities (email, upload, etc.)
├── app.ts          # Express app configuration
└── server.ts       # Server entry point

scripts/            # Test and utility scripts
prisma/             # Database schema and migrations
\`\`\`

## 🚀 Deployment

### Deploy to Render.com

1. **Push to GitHub**
2. **Connect repository to Render**
3. **Auto-deploy** with render.yaml configuration
4. **Environment variables** set in Render dashboard

### Production Build

\`\`\`bash
npm run build
npm start
\`\`\`

## 🧪 Testing

### API Testing

Use the provided test scripts or test manually:

\`\`\`bash
# Health check
curl http://localhost:3001/api/health

# Get all routes
curl http://localhost:3001/api/debug/routes

# Test donations
curl -X POST http://localhost:3001/api/donations/give \
  -H "Content-Type: application/json" \
  -d '{
    "donorName": "Test Donor",
    "amount": 50,
    "paymentMethod": "card",
    "category": "GENERAL"
  }'
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (git checkout -b feature/amazing-feature)
3. Commit your changes (git commit -m 'Add amazing feature')
4. Push to the branch (git push origin feature/amazing-feature)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built for church administration and volunteer management
- Designed with scalability and security in mind
- Perfect for churches of all sizes

---

**Built with ❤️ for the Church Community**
