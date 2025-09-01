# Prof Path Pro Backend Server

A comprehensive backend API server for the Prof Path Pro professional networking platform, built with Express.js and TypeScript.

## 🚀 Features

- **Authentication & User Management**: Signup, login, and user profile management
- **Social Feed**: Create, like, comment, and share professional posts
- **Job Management**: Job listings, applications, and recommendations
- **Professional Profiles**: Skills, experience, education, and certifications
- **Messaging System**: Real-time conversations and direct messaging
- **Community Features**: Groups, trending topics, and community posts
- **Networking**: Connection requests, mutual connections, and suggestions
- **Explore**: Discover people, companies, and events
- **Tech News**: Industry updates and trending technology news

## 🛠️ Tech Stack

- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Security**: Helmet, CORS, Rate Limiting
- **Validation**: Express Validator
- **Logging**: Morgan
- **Development**: tsx for hot reloading

## 📁 Project Structure

```
server/
├── src/
│   ├── routes/           # API route handlers
│   │   ├── auth.ts      # Authentication routes
│   │   ├── users.ts     # User management
│   │   ├── feed.ts      # Social feed
│   │   ├── jobs.ts      # Job listings
│   │   ├── profile.ts   # User profiles
│   │   ├── messages.ts  # Messaging system
│   │   ├── news.ts      # Tech news
│   │   ├── community.ts # Community features
│   │   ├── explore.ts   # Discovery features
│   │   └── connections.ts # Networking
│   ├── data/            # Mock data (replace with database)
│   │   └── mockData.ts  # Sample data for development
│   └── index.ts         # Main server entry point
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd prof-path-pro/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (with pagination)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Feed
- `GET /api/feed` - Get social feed posts
- `POST /api/feed` - Create new post
- `POST /api/feed/:id/like` - Like/unlike post
- `POST /api/feed/:id/comments` - Add comment
- `POST /api/feed/:id/share` - Share post

### Jobs
- `GET /api/jobs` - Get job listings (with filters)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/:id/apply` - Apply for job
- `GET /api/jobs/stats/overview` - Job statistics
- `GET /api/jobs/skills/popular` - Popular skills

### Profile
- `GET /api/profile/:id` - Get user profile
- `PUT /api/profile/:id` - Update profile
- `GET /api/profile/:id/skills` - Get user skills
- `POST /api/profile/:id/skills` - Add skill
- `DELETE /api/profile/:id/skills/:skill` - Remove skill
- `GET /api/profile/:id/experience` - Get experience
- `POST /api/profile/:id/experience` - Add experience
- `GET /api/profile/:id/education` - Get education
- `POST /api/profile/:id/education` - Add education
- `GET /api/profile/:id/certifications` - Get certifications
- `POST /api/profile/:id/certifications` - Add certification

### Messages
- `GET /api/messages/conversations` - Get conversations
- `GET /api/messages/conversations/:id` - Get conversation
- `GET /api/messages/conversations/:id/messages` - Get messages
- `POST /api/messages/conversations/:id/messages` - Send message
- `POST /api/messages/conversations` - Create conversation
- `PUT /api/messages/conversations/:id/read` - Mark as read

### News
- `GET /api/news` - Get tech news
- `GET /api/news/:id` - Get news article
- `GET /api/news/categories/list` - Get news categories
- `GET /api/news/sources/list` - Get news sources
- `GET /api/news/trending` - Get trending news
- `GET /api/news/search` - Search news

### Community
- `GET /api/community/posts` - Get community posts
- `POST /api/community/posts` - Create community post
- `POST /api/community/posts/:id/like` - Like post
- `POST /api/community/posts/:id/comments` - Comment on post
- `GET /api/community/trending` - Get trending topics
- `GET /api/community/groups` - Get groups
- `POST /api/community/groups/:name/membership` - Join/leave group

### Explore
- `GET /api/explore/people` - Discover people
- `GET /api/explore/companies` - Discover companies
- `GET /api/explore/events` - Discover events
- `POST /api/explore/people/:id/follow` - Follow/unfollow person
- `POST /api/explore/companies/:id/follow` - Follow/unfollow company
- `POST /api/explore/events/:id/rsvp` - RSVP to event

### Connections
- `GET /api/connections/suggested/:userId` - Get suggested connections
- `GET /api/connections/:userId` - Get user connections
- `POST /api/connections/request` - Send connection request
- `POST /api/connections/accept/:requestId` - Accept connection request
- `POST /api/connections/decline/:requestId` - Decline connection request
- `DELETE /api/connections/:userId/:connectionId` - Remove connection

## 🔧 Development

### Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run clean` - Clean build directory

### Adding New Routes

1. Create a new route file in `src/routes/`
2. Import and add the route in `src/index.ts`
3. Add corresponding API functions in frontend `src/lib/api.ts`

### Mock Data

The server currently uses mock data in `src/data/mockData.ts`. In production, replace this with:

- **Database**: PostgreSQL, MongoDB, or similar
- **Authentication**: JWT tokens, OAuth
- **File Storage**: AWS S3, Google Cloud Storage
- **Real-time**: WebSockets, Socket.io
- **Search**: Elasticsearch, Algolia

## 🚀 Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set environment variables**
   - `NODE_ENV=production`
   - `PORT` (your production port)
   - Database connection strings
   - API keys and secrets

3. **Start the server**
   ```bash
   npm start
   ```

4. **Use a process manager** (PM2, Docker, etc.)

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Prevent abuse
- **Input Validation**: Request validation
- **Error Handling**: Secure error responses

## 📊 API Documentation

The API follows RESTful conventions with:

- **Pagination**: `?page=1&limit=20`
- **Filtering**: `?search=react&location=remote`
- **Sorting**: `?sort=recent`
- **Error Handling**: Consistent error responses
- **Status Codes**: Proper HTTP status codes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Support

For questions or issues:

1. Check the API documentation
2. Review the mock data structure
3. Check server logs for errors
4. Open an issue on GitHub

---

**Note**: This is a development backend with mock data. For production use, implement proper database integration, authentication, and security measures.
