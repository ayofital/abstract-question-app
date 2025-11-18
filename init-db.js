// Database initialization script for Learn Abstract
// This script creates the necessary tables and initial data

const { Client } = require('pg'); // PostgreSQL client
const fs = require('fs');

// Database connection configuration
const config = {
  user: process.env.DB_USER || 'admin',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'learn_abstract',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
};

// SQL schema definitions
const schema = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  total_score INTEGER DEFAULT 0,
  quizzes_taken INTEGER DEFAULT 0
);

-- Trivia questions table
CREATE TABLE IF NOT EXISTS trivia_questions (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  options JSON NOT NULL,
  correct_answer_index INTEGER NOT NULL,
  category VARCHAR(50),
  difficulty VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quiz sessions table
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMP,
  score INTEGER,
  total_questions INTEGER,
  correct_answers INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Leaderboard table
CREATE TABLE IF NOT EXISTS leaderboard (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  username VARCHAR(50) NOT NULL,
  total_score INTEGER NOT NULL,
  quizzes_taken INTEGER NOT NULL,
  average_score DECIMAL(5,2),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Learning modules table
CREATE TABLE IF NOT EXISTS learning_modules (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50),
  estimated_time INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  module_id INTEGER NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completion_date TIMESTAMP,
  quiz_score INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (module_id) REFERENCES learning_modules(id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard(total_score DESC);
CREATE INDEX IF NOT EXISTS idx_questions_category ON trivia_questions(category);
`;

// Initial data for trivia questions
const initialQuestions = [
  {
    question: "What is the name of the Abstract Chain mascot?",
    options: JSON.stringify(["Pudgy", "There is no official mascot yet", "ZkSync", "Penguin"]),
    correct_answer_index: 1,
    category: "mascot",
    difficulty: "easy"
  },
  {
    question: "Which framework is Abstract Chain built on?",
    options: JSON.stringify(["Ethereum", "Solana", "ZK Stack", "Polkadot"]),
    correct_answer_index: 2,
    category: "technology",
    difficulty: "medium"
  },
  {
    question: "Who developed Abstract Chain?",
    options: JSON.stringify(["ZKSync", "Pudgy Penguins", "Abstract Team", "Community"]),
    correct_answer_index: 2,
    category: "ecosystem",
    difficulty: "easy"
  },
  {
    question: "What is the primary color theme of Abstract Chain?",
    options: JSON.stringify(["Blue", "Red", "There is no official color theme yet", "Purple"]),
    correct_answer_index: 2,
    category: "design",
    difficulty: "easy"
  },
  {
    question: "What type of technology does Abstract Chain leverage?",
    options: JSON.stringify(["Blockchain", "Zero-Knowledge Proofs", "AI", "Quantum Computing"]),
    correct_answer_index: 1,
    category: "technology",
    difficulty: "hard"
  }
];

async function initializeDatabase() {
  const client = new Client(config);
  
  try {
    // Connect to database
    await client.connect();
    console.log('Connected to database');
    
    // Create tables
    await client.query(schema);
    console.log('Database schema created successfully');
    
    // Insert initial questions
    for (const question of initialQuestions) {
      const query = `
        INSERT INTO trivia_questions (question, options, correct_answer_index, category, difficulty)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT DO NOTHING
      `;
      await client.query(query, [
        question.question,
        question.options,
        question.correct_answer_index,
        question.category,
        question.difficulty
      ]);
    }
    console.log('Initial data inserted successfully');
    
    console.log('Database initialization completed');
  } catch (err) {
    console.error('Database initialization error:', err);
  } finally {
    await client.end();
  }
}

// Run initialization if this script is executed directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };