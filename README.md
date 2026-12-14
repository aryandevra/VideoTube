# 🎬 VideoTube

A full-stack video-sharing platform inspired by YouTube, built using React, Node.js, Express.js, and MongoDB.

VideoTube allows users to discover and watch videos, create accounts, upload content, interact with creators, and manage their own channels through a clean and responsive interface.

---

## 🚀 Live Demo

🔗 https://videotubing24.vercel.app

---

## ✨ Features

- 🔐 **User Authentication**
  - User registration and login
  - JWT-based access and refresh tokens
  - Secure cookie-based authentication
  - Automatic access token refresh
  - Password management

- 🎥 **Video Management**
  - Browse and search videos
  - Upload videos with thumbnails
  - Update video details and visibility
  - Delete uploaded videos
  - Video playback with native HTML5 player

- ❤️ **Engagement System**
  - Like and unlike videos
  - Comment on videos
  - Edit and delete comments
  - Like comments
  - Create and manage tweets

- 👥 **Channel & Subscription System**
  - Public channel profiles
  - Subscribe and unsubscribe from channels
  - View channel subscribers
  - Explore subscribed channels

- 📚 **Personal Library**
  - Watch history
  - Liked videos
  - Saved playlists
  - Playlist creation and management

- 📊 **Creator Studio**
  - Channel analytics
  - Total videos, subscribers, likes, and views
  - Manage uploaded videos
  - Upload and update video thumbnails

- ⚙️ **Account Management**
  - Update profile information
  - Change avatar and cover image
  - Change password
  - Delete account

- 🎨 **Modern User Interface**
  - Responsive layouts
  - Reusable React components
  - Protected and guest-only routes
  - Loading and error states

---

## 🛠️ Tech Stack

### Frontend 💻

- React 19
- Vite
- Tailwind CSS 4
- Redux Toolkit
- RTK Query
- React Router
- Lucide React

### Backend 🖥️

- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Multer
- Cookie Parser
- CORS

### Backend Services ☁️

- Cloudinary – Video and image storage
- MongoDB Atlas – Database hosting

### Development Tools

- ESLint
- Prettier
- Nodemon-style Node.js watch mode
- Concurrently

---

## 📁 Project Structure

```text
VideoTube/
│
├── client/                         # React frontend
│   ├── public/
│   │
│   ├── src/
│   │   ├── app/                    # Redux store and routing
│   │   ├── components/
│   │   │   ├── common/             # Reusable components
│   │   │   └── layout/             # Header, sidebar, layout
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── comments/
│   │   │   ├── dashboard/
│   │   │   ├── likes/
│   │   │   ├── playlists/
│   │   │   ├── subscriptions/
│   │   │   ├── tweets/
│   │   │   ├── users/
│   │   │   └── videos/
│   │   │
│   │   ├── lib/                    # API configuration
│   │   ├── pages/
│   │   │   ├── Auth/
│   │   │   ├── Channel/
│   │   │   ├── History/
│   │   │   ├── Home/
│   │   │   ├── Library/
│   │   │   ├── LikedVideos/
│   │   │   ├── Playlists/
│   │   │   ├── Search/
│   │   │   ├── Settings/
│   │   │   ├── Studio/
│   │   │   └── Watch/
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/                         # Express backend
│   ├── src/
│   │   ├── config/                 # Database and Cloudinary
│   │   ├── constants/
│   │   ├── controllers/            # Request handlers
│   │   ├── middlewares/            # Authentication and errors
│   │   ├── models/                 # Mongoose models
│   │   ├── routes/                 # API routes
│   │   ├── services/               # Cloudinary services
│   │   ├── utils/                  # Helper utilities
│   │   ├── validations/            # Request validation
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── package.json                    # Root development scripts
├── package-lock.json
└── .gitignore
```

---

## 🚀 Getting Started

Follow these steps to run VideoTube locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB Atlas](https://www.mongodb.com/atlas) account or MongoDB instance
- [Cloudinary](https://cloudinary.com/) account

### 1. Clone the Repository

```bash
git clone https://github.com/aryandevra/VideoTube.git
```

### 2. Navigate to the Project

```bash
cd VideoTube
```

### 3. Install Dependencies

Install the root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm install --prefix server
```

Install frontend dependencies:

```bash
npm install --prefix client
```

### 4. Configure Environment Variables

Create an environment file for the backend:

```bash
cp server/.env.example server/.env
```

Open `server/.env` and configure the required values.

```env
NODE_ENV=development
PORT=5000

MONGO_URI=mongodb+srv://<username>:<password>@cluster0.<cluster-url>.mongodb.net

CORS_ORIGIN=http://localhost:5173

COOKIE_SECRET=your-cookie-secret

JWT_ACCESS_SECRET=your-access-token-secret
JWT_ACCESS_EXPIRES_IN=15m

JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

**Environment Variables**

| Variable                 | Description                         |
| ------------------------ | ----------------------------------- |
| `NODE_ENV`               | Application environment             |
| `PORT`                   | Backend server port (default: 5000) |
| `MONGO_URI`              | MongoDB connection URI              |
| `CORS_ORIGIN`            | Allowed frontend origin             |
| `COOKIE_SECRET`          | Cookie signing secret               |
| `JWT_ACCESS_SECRET`      | Access token signing secret         |
| `JWT_ACCESS_EXPIRES_IN`  | Access token expiration             |
| `JWT_REFRESH_SECRET`     | Refresh token signing secret        |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration            |
| `CLOUDINARY_CLOUD_NAME`  | Cloudinary cloud name               |
| `CLOUDINARY_API_KEY`     | Cloudinary API key                  |
| `CLOUDINARY_API_SECRET`  | Cloudinary API secret               |

The token expiration variables are optional and default to `15m` and `7d`, respectively. The server uses port `5000` when `PORT` is not provided.

**Important:** The backend constructs the database connection using the `videotube` database name. Provide the MongoDB connection URI without an existing database path or query string.

The frontend `.env.example` contains:

```env
VITE_API_URL=http://localhost:5000
```

The current frontend API configuration uses the relative `/api/v1` URL, with Vite proxying API requests to `http://localhost:5000` during development. `VITE_API_URL` is not currently referenced by the frontend source code.

### 5. Start the Application

From the root project directory, run:

```bash
npm run dev
```

This starts both the frontend and backend concurrently.

**Application URLs:**

| Service          | URL                                 |
| ---------------- | ----------------------------------- |
| Frontend         | http://localhost:5173               |
| Backend          | http://localhost:5000               |
| API Health Check | http://localhost:5000/api/v1/health |

You can also start the services separately.

**Backend:**

```bash
npm run dev --prefix server
```

**Frontend:**

```bash
npm run dev --prefix client
```

---

## 🔌 API Overview

The backend provides REST APIs under the following base URL:

```text
/api/v1
```

### 🔐 Authentication — `/api/v1/auth`

| Method | Endpoint           | Description                   |
| ------ | ------------------ | ----------------------------- |
| POST   | `/register`        | Register a new user           |
| POST   | `/login`           | Authenticate a user           |
| POST   | `/refresh`         | Refresh authentication tokens |
| POST   | `/logout`          | Log out the current user      |
| PATCH  | `/change-password` | Change account password       |

### 🎥 Videos — `/api/v1/video`

| Method | Endpoint      | Description                              |
| ------ | ------------- | ---------------------------------------- |
| GET    | `/`           | Get videos with pagination and filtering |
| GET    | `/v/:videoId` | Get video details                        |
| POST   | `/publish`    | Upload and publish a video               |
| PATCH  | `/v/:videoId` | Update video details                     |
| DELETE | `/v/:videoId` | Delete a video                           |

### 💬 Comments — `/api/v1/comment`

| Method | Endpoint        | Description        |
| ------ | --------------- | ------------------ |
| GET    | `/:videoId`     | Get video comments |
| POST   | `/:videoId`     | Add a comment      |
| PATCH  | `/c/:commentId` | Update a comment   |
| DELETE | `/c/:commentId` | Delete a comment   |

### ❤️ Likes — `/api/v1/like`

| Method | Endpoint               | Description         |
| ------ | ---------------------- | ------------------- |
| GET    | `/videos`              | Get liked videos    |
| POST   | `/toggle/v/:videoId`   | Toggle video like   |
| POST   | `/toggle/c/:commentId` | Toggle comment like |
| POST   | `/toggle/t/:tweetId`   | Toggle tweet like   |

### 📚 Playlists — `/api/v1/playlist`

| Method | Endpoint                       | Description                |
| ------ | ------------------------------ | -------------------------- |
| GET    | `/user/:userId`                | Get user playlists         |
| GET    | `/p/:playlistId`               | Get playlist details       |
| POST   | `/`                            | Create playlist            |
| PATCH  | `/p/:playlistId`               | Update playlist            |
| DELETE | `/p/:playlistId`               | Delete playlist            |
| PATCH  | `/add/:videoId/:playlistId`    | Add video to playlist      |
| PATCH  | `/remove/:videoId/:playlistId` | Remove video from playlist |

### 👥 Subscriptions — `/api/v1/subscription`

| Method | Endpoint           | Description             |
| ------ | ------------------ | ----------------------- |
| GET    | `/c/:channelId`    | Get channel subscribers |
| POST   | `/c/:channelId`    | Toggle subscription     |
| GET    | `/u/:subscriberId` | Get subscribed channels |

### 👤 Users — `/api/v1/users`

| Method | Endpoint                    | Description                 |
| ------ | --------------------------- | --------------------------- |
| GET    | `/check-username/:username` | Check username availability |
| GET    | `/c/:username`              | Get channel information     |
| GET    | `/get-me`                   | Get authenticated user      |
| PATCH  | `/update-account-details`   | Update account details      |
| PATCH  | `/change-avatar`            | Update profile avatar       |
| PATCH  | `/change-coverimage`        | Update cover image          |
| GET    | `/history`                  | Get watch history           |
| DELETE | `/delete-account`           | Delete account              |

### 📝 Tweets — `/api/v1/tweet`

| Method | Endpoint      | Description     |
| ------ | ------------- | --------------- |
| GET    | `/u/:userId`  | Get user tweets |
| POST   | `/`           | Create tweet    |
| PATCH  | `/t/:tweetId` | Update tweet    |
| DELETE | `/t/:tweetId` | Delete tweet    |

### 📊 Dashboard — `/api/v1/dashboard`

| Method | Endpoint  | Description            |
| ------ | --------- | ---------------------- |
| GET    | `/stats`  | Get channel statistics |
| GET    | `/videos` | Get channel videos     |

**Note:** Protected endpoints require authentication. Some read endpoints support optional authentication, while public endpoints can be accessed without a logged-in user.

---

## 🧪 Development Commands

### Frontend

```bash
# Start development server
npm run dev --prefix client

# Create production build
npm run build --prefix client

# Preview production build
npm run preview --prefix client

# Run ESLint
npm run lint --prefix client

# Format source files
npm run format --prefix client
```

### Backend

```bash
# Start development server
npm run dev --prefix server

# Start production server
npm start --prefix server

# Run ESLint
npm run lint --prefix server

# Format source files
npm run format --prefix server
```

---

## 📌 Notes

- MongoDB must be accessible before starting the backend.
- Cloudinary credentials are required for video and image uploads.
- Configure `CORS_ORIGIN` to match the frontend origin.
- The backend uses JWT authentication with access and refresh tokens.
- Protected frontend pages require authentication.
- Video and image assets are stored using Cloudinary.

---

## 📜 License

This project is open source and free to use.
