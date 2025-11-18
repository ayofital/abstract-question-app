// This is a basic server structure for scaling the Learn Abstract application
// In a production environment, this would be expanded with databases, authentication, etc.

const express = require('express');
const path = require('path');
const cors = require('cors');
const { questionCache, leaderboardCache } = require('./cache');
const { Client } = require('pg');

const app = express();
const PORT = process.env.PORT || 3001;

// Database configuration
const dbConfig = {
  user: process.env.DB_USER || 'admin',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'learn_abstract',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
};

// Create database client
const client = new Client(dbConfig);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'dist')));

// Connect to database
client.connect()
  .then(() => console.log('Connected to database'))
  .catch(err => console.error('Database connection error:', err));

// In-memory data structures (fallback for development)
let users = [];
let triviaScores = [];
let leaderboard = [];

// Initialize cache with some data
const sampleQuestions = [
  {
    id: 1,
    question: "What is the name of the Abstract Chain mascot?",
    options: ["Pudgy", "There is no official mascot yet", "ZkSync", "Penguin"],
    correctAnswer: 1
  },
  {
    id: 2,
    question: "Which framework is Abstract Chain built on?",
    options: ["Ethereum", "Solana", "ZK Stack", "Polkadot"],
    correctAnswer: 2
  },
  {
    id: 3,
    question: "Who developed Abstract Chain?",
    options: ["ZKSync", "Pudgy Penguins", "Abstract Team", "Community"],
    correctAnswer: 2
  },
  {
    id: 4,
    question: "What is the primary color theme of Abstract Chain?",
    options: ["Blue", "Red", "There is no official color theme yet", "Purple"],
    correctAnswer: 2
  },
  {
    id: 5,
    question: "What type of technology does Abstract Chain leverage?",
    options: ["Blockchain", "Zero-Knowledge Proofs", "AI", "Quantum Computing"],
    correctAnswer: 1
  }
];

// Cache questions for 1 hour
sampleQuestions.forEach(question => {
  questionCache.set(`question_${question.id}`, question, 60 * 60 * 1000);
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Learn Abstract API is running' });
});

app.get('/api/trivia/questions', async (req, res) => {
  try {
    // Check cache first
    const cachedQuestions = [];
    for (let i = 1; i <= sampleQuestions.length; i++) {
      const cached = questionCache.get(`question_${i}`);
      if (cached) {
        cachedQuestions.push(cached);
      }
    }
    
    // If all questions are in cache, return them
    if (cachedQuestions.length === sampleQuestions.length) {
      return res.json(cachedQuestions);
    }
    
    // Otherwise, try to fetch from database
    const dbResult = await client.query('SELECT * FROM trivia_questions');
    const dbQuestions = dbResult.rows.map(row => ({
      id: row.id,
      question: row.question,
      options: JSON.parse(row.options),
      correctAnswer: row.correct_answer_index
    }));
    
    // Cache the questions
    dbQuestions.forEach(question => {
      questionCache.set(`question_${question.id}`, question, 60 * 60 * 1000);
    });
    
    res.json(dbQuestions);
  } catch (err) {
    // Fallback to sample questions if database is not available
    console.error('Database error, using sample questions:', err);
    sampleQuestions.forEach(question => {
      questionCache.set(`question_${question.id}`, question, 60 * 60 * 1000);
    });
    res.json(sampleQuestions);
  }
});

app.post('/api/users', async (req, res) => {
  const { username } = req.body;
  
  try {
    // Try to create user in database
    const result = await client.query(
      'INSERT INTO users (username) VALUES ($1) RETURNING *',
      [username]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    // Fallback to in-memory storage
    console.error('Database error, using in-memory storage:', err);
    
    // Check if user already exists
    const existingUser = users.find(user => user.username === username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    
    // Create new user
    const newUser = {
      id: users.length + 1,
      username,
      createdAt: new Date()
    };
    
    users.push(newUser);
    res.status(201).json(newUser);
  }
});

app.post('/api/scores', async (req, res) => {
  const { userId, username, score, totalQuestions } = req.body;
  
  try {
    // Try to save score to database
    const result = await client.query(
      'INSERT INTO quiz_sessions (user_id, score, total_questions, correct_answers) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, score, totalQuestions, score] // Assuming all answers were correct for simplicity
    );
    
    // Update leaderboard
    const newScore = {
      id: result.rows[0].id,
      userId,
      username,
      score,
      totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100),
      timestamp: new Date()
    };
    
    // Cache leaderboard for 5 minutes
    leaderboardCache.set('leaderboard', [newScore], 5 * 60 * 1000);
    
    res.status(201).json(newScore);
  } catch (err) {
    // Fallback to in-memory storage
    console.error('Database error, using in-memory storage:', err);
    
    const newScore = {
      id: triviaScores.length + 1,
      userId,
      username,
      score,
      totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100),
      timestamp: new Date()
    };
    
    triviaScores.push(newScore);
    
    // Update leaderboard
    updateLeaderboard(newScore);
    
    // Cache leaderboard for 5 minutes
    leaderboardCache.set('leaderboard', leaderboard.slice(0, 10), 5 * 60 * 1000);
    
    res.status(201).json(newScore);
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    // Check cache first
    const cachedLeaderboard = leaderboardCache.get('leaderboard');
    if (cachedLeaderboard) {
      return res.json(cachedLeaderboard);
    }
    
    // Try to fetch from database
    const result = await client.query(
      'SELECT u.username, SUM(qs.score) as total_score, COUNT(qs.id) as quizzes_taken FROM users u JOIN quiz_sessions qs ON u.id = qs.user_id GROUP BY u.id, u.username ORDER BY total_score DESC LIMIT 10'
    );
    
    const dbLeaderboard = result.rows.map((row, index) => ({
      rank: index + 1,
      username: row.username,
      totalScore: parseInt(row.total_score),
      quizzesTaken: parseInt(row.quizzes_taken)
    }));
    
    // Cache the leaderboard
    leaderboardCache.set('leaderboard', dbLeaderboard, 5 * 60 * 1000);
    
    res.json(dbLeaderboard);
  } catch (err) {
    // Fallback to in-memory storage
    console.error('Database error, using in-memory storage:', err);
    
    // Return top 10 scores and update cache
    const topScores = leaderboard.slice(0, 10);
    leaderboardCache.set('leaderboard', topScores, 5 * 60 * 1000);
    res.json(topScores);
  }
});

// Helper function to update leaderboard (for in-memory fallback)
function updateLeaderboard(score) {
  leaderboard.push(score);
  // Sort by percentage (descending) and then by timestamp (newest first)
  leaderboard.sort((a, b) => {
    if (b.percentage !== a.percentage) {
      return b.percentage - a.percentage;
    }
    return new Date(b.timestamp) - new Date(a.timestamp);
  });
}

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Learn Abstract server running on port ${PORT}`);
});