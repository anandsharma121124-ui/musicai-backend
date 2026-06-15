# MusicAI Backend

Production-ready AI Music Recommendation Platform Backend API built with Node.js, Express, and MongoDB.

## Features

- ✅ User Authentication (JWT)
- ✅ Music Library Management (Songs, Artists, Albums)
- ✅ Playlist Management
- ✅ Advanced Search System
- ✅ AI-Powered Recommendations
- ✅ User Dashboard with Analytics
- ✅ Admin Panel for Content Management
- ✅ File Upload to Cloudinary
- ✅ Rate Limiting & Security

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB Atlas (Free Tier)
- **Authentication**: JWT + bcryptjs
- **File Storage**: Cloudinary
- **Middleware**: cors, helmet, express-validator

## Installation

### Prerequisites

- Node.js v16+
- npm or yarn
- MongoDB Atlas account
- Cloudinary account

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd musicai-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   ```
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/musicai
   JWT_SECRET=your_secret_key_here
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   CORS_ORIGIN=http://localhost:5173,http://localhost:3000
   ADMIN_EMAIL=admin@musicai.com
   ADMIN_PASSWORD=admin123
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **API runs on** `http://localhost:5000`

## Project Structure

```
src/
├── config/          # Configuration files (database, cloudinary)
├── controllers/     # Route controllers
├── middleware/      # Authentication, validation, error handling
├── models/          # MongoDB schemas
├── routes/          # API routes
├── services/        # Business logic
├── utils/           # Helper functions
└── server.js        # Main entry point
```

## API Documentation

### Authentication Endpoints

- **POST** `/api/auth/register` - Register new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/me` - Get current user (protected)
- **PUT** `/api/auth/profile` - Update profile (protected)

### Songs Endpoints

- **GET** `/api/songs` - Get all songs (paginated)
- **GET** `/api/songs/trending` - Get trending songs
- **GET** `/api/songs/:id` - Get song details
- **POST** `/api/songs/:songId/like` - Like a song (protected)
- **GET** `/api/songs/user/liked` - Get user's liked songs (protected)

### Artists Endpoints

- **GET** `/api/artists` - Get all artists
- **GET** `/api/artists/trending` - Get trending artists
- **GET** `/api/artists/:id` - Get artist details
- **GET** `/api/artists/:id/songs` - Get artist's songs
- **POST** `/api/artists/:artistId/follow` - Follow artist (protected)

### Albums Endpoints

- **GET** `/api/albums` - Get all albums
- **GET** `/api/albums/:id` - Get album details
- **POST** `/api/albums/:albumId/like` - Like album (protected)
- **GET** `/api/albums/user/liked` - Get user's liked albums (protected)

### Playlists Endpoints

- **POST** `/api/playlists` - Create playlist (protected)
- **GET** `/api/playlists/user` - Get user's playlists (protected)
- **GET** `/api/playlists/:id` - Get playlist details (protected)
- **POST** `/api/playlists/:playlistId/songs/:songId` - Add song to playlist (protected)
- **DELETE** `/api/playlists/:playlistId/songs/:songId` - Remove song (protected)
- **PUT** `/api/playlists/:id` - Update playlist (protected)
- **DELETE** `/api/playlists/:id` - Delete playlist (protected)

### Search Endpoints

- **GET** `/api/search?query=...` - Global search
- **GET** `/api/search/songs?query=...` - Search songs
- **GET** `/api/search/artists?query=...` - Search artists
- **GET** `/api/search/albums?query=...` - Search albums
- **GET** `/api/search/suggestions?query=...` - Get search suggestions

### Recommendations Endpoints

- **GET** `/api/recommendations/for-you` - Personalized recommendations (protected)
- **GET** `/api/recommendations/because-you-liked/:songId` - Similar songs (protected)
- **GET** `/api/recommendations/similar-artists/:artistId` - Similar artists (protected)
- **GET** `/api/recommendations/discover` - Discover new music (protected)
- **GET** `/api/recommendations/trending` - Trending songs

### Dashboard Endpoints

- **GET** `/api/dashboard/data` - Dashboard overview (protected)
- **GET** `/api/dashboard/history` - Listening history (protected)
- **GET** `/api/dashboard/top-songs` - Top songs (protected)
- **GET** `/api/dashboard/favorite-genres` - Favorite genres (protected)

### Admin Endpoints

- **GET** `/api/admin/users` - Get all users (admin)
- **POST** `/api/admin/songs` - Upload song (admin)
- **POST** `/api/admin/artists` - Create artist (admin)
- **POST** `/api/admin/artists/:id/image` - Upload artist image (admin)
- **POST** `/api/admin/albums` - Create album (admin)
- **POST** `/api/admin/albums/:id/cover` - Upload album cover (admin)
- **DELETE** `/api/admin/songs/:id` - Delete song (admin)
- **GET** `/api/admin/analytics` - Get analytics (admin)

## AI Recommendation Algorithm

The system uses a multi-factor algorithm:

1. **Genre Similarity** - Recommends songs with genres user has listened to
2. **Artist Preference** - Suggests songs from followed/liked artists
3. **Listening History** - Analyzes play patterns and frequency
4. **Popularity** - Considers play count and trending status
5. **User Interests** - Tracks favorite genres from user profile

## Database Models

### User
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  avatar: String,
  bio: String,
  favoriteGenres: [String],
  isAdmin: Boolean,
  createdAt: Date
}
```

### Song
```javascript
{
  title: String,
  artist: ObjectId (ref: Artist),
  album: ObjectId (ref: Album),
  genre: [String],
  duration: Number,
  audioUrl: String,
  coverUrl: String,
  lyrics: String,
  playCount: Number,
  likedBy: [ObjectId]
}
```

### Artist
```javascript
{
  name: String,
  bio: String,
  image: String,
  genre: [String],
  followers: [ObjectId],
  followerCount: Number
}
```

### Album
```javascript
{
  title: String,
  artist: ObjectId,
  cover: String,
  releaseDate: Date,
  songs: [ObjectId]
}
```

### Playlist
```javascript
{
  name: String,
  owner: ObjectId,
  songs: [ObjectId],
  isPublic: Boolean,
  cover: String
}
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "status": 400,
  "success": false,
  "message": "Error message",
  "errors": []
}
```

## Security Features

- ✅ JWT Authentication
- ✅ Password Hashing (bcryptjs)
- ✅ Rate Limiting
- ✅ CORS Protection
- ✅ Helmet.js for HTTP headers
- ✅ Input Validation
- ✅ Environment Variables

## Deployment

### Deploy to Render.com

1. Push code to GitHub
2. Connect GitHub repo to Render
3. Set environment variables in Render dashboard
4. Deploy

```
https://your-app.onrender.com
```

## Running Tests

```bash
npm test
```

## Development

Start development server with auto-reload:

```bash
npm run dev
```

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
