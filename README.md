# Learn Abstract

A trivia and educational website for the Abstract ecosystem.

## Features

- Educational sections about Abstract technology, ecosystem, and community
- Interactive trivia challenges to test knowledge
- Responsive design that works on all devices
- Scalable architecture using React and Vite

## Tech Stack

- React.js
- Vite
- Node.js
- Express
- CSS3

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm run dev
   ```

3. Open your browser to http://localhost:5173

## Project Structure

```
src/
├── App.jsx       # Main application component
├── App.css       # Application styles
├── main.jsx      # Entry point
├── index.css     # Global styles
└── assets/       # Images and static assets
server.js         # Backend server
database.js       # Database schema definitions
cache.js          # Caching mechanism
Dockerfile        # Container configuration
docker-compose.yml # Multi-container setup
```

## Backend API

The application includes a backend API with the following endpoints:
- `GET /api/health` - Health check
- `GET /api/trivia/questions` - Get trivia questions
- `POST /api/users` - Create a new user
- `POST /api/scores` - Submit a quiz score
- `GET /api/leaderboard` - Get top scores

## Scaling Considerations

This application is built with scalability in mind:
- Uses Vite for fast builds and hot module replacement
- Component-based architecture for easy maintenance
- Responsive design for all device sizes
- Optimized CSS for performance
- Caching mechanism to reduce database load
- Containerization support with Docker

To handle thousands of users, you would need to:
1. Deploy to a cloud platform (AWS, Vercel, Netlify)
2. Use the provided Docker configuration for containerization
3. Implement a database (PostgreSQL, MySQL) instead of in-memory storage
4. Add Redis for caching
5. Use a CDN for static assets
6. Implement load balancing
7. Add monitoring and logging solutions

See [SCALING_GUIDE.md](SCALING_GUIDE.md) for detailed scaling strategies and implementation roadmap.