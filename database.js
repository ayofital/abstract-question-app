// Database structure for Learn Abstract application
// This is a conceptual structure for when the application scales to handle thousands of users

// User schema
const User = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  username: 'VARCHAR(50) UNIQUE NOT NULL',
  email: 'VARCHAR(100) UNIQUE',
  createdAt: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
  lastLogin: 'TIMESTAMP',
  totalScore: 'INTEGER DEFAULT 0',
  quizzesTaken: 'INTEGER DEFAULT 0'
};

// TriviaQuestion schema
const TriviaQuestion = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  question: 'TEXT NOT NULL',
  options: 'JSON NOT NULL', // Array of options
  correctAnswerIndex: 'INTEGER NOT NULL',
  category: 'VARCHAR(50)', // e.g., 'technology', 'ecosystem', 'tokens'
  difficulty: 'VARCHAR(20)', // e.g., 'easy', 'medium', 'hard'
  createdAt: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
};

// TriviaScore schema
const TriviaScore = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  userId: 'INTEGER NOT NULL',
  questionId: 'INTEGER NOT NULL',
  isCorrect: 'BOOLEAN NOT NULL',
  timeTaken: 'INTEGER', // in seconds
  createdAt: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
  FOREIGN_KEY_userId: 'REFERENCES User(id)',
  FOREIGN_KEY_questionId: 'REFERENCES TriviaQuestion(id)'
};

// QuizSession schema
const QuizSession = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  userId: 'INTEGER NOT NULL',
  startTime: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
  endTime: 'TIMESTAMP',
  score: 'INTEGER',
  totalQuestions: 'INTEGER',
  correctAnswers: 'INTEGER',
  FOREIGN_KEY_userId: 'REFERENCES User(id)'
};

// Leaderboard schema
const Leaderboard = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  userId: 'INTEGER NOT NULL',
  username: 'VARCHAR(50) NOT NULL',
  totalScore: 'INTEGER NOT NULL',
  quizzesTaken: 'INTEGER NOT NULL',
  averageScore: 'DECIMAL(5,2)',
  lastUpdated: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
  FOREIGN_KEY_userId: 'REFERENCES User(id)'
};

// LearningModule schema
const LearningModule = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  title: 'VARCHAR(100) NOT NULL',
  content: 'TEXT NOT NULL',
  category: 'VARCHAR(50)', // e.g., 'overview', 'technology', 'ecosystem'
  estimatedTime: 'INTEGER', // in minutes
  createdAt: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
  updatedAt: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
};

// UserProgress schema
const UserProgress = {
  id: 'INTEGER PRIMARY KEY AUTO_INCREMENT',
  userId: 'INTEGER NOT NULL',
  moduleId: 'INTEGER NOT NULL',
  completed: 'BOOLEAN DEFAULT FALSE',
  completionDate: 'TIMESTAMP',
  quizScore: 'INTEGER', // Score for the module quiz
  FOREIGN_KEY_userId: 'REFERENCES User(id)',
  FOREIGN_KEY_moduleId: 'REFERENCES LearningModule(id)'
};

// Export schemas for use in the application
export default {
  User,
  TriviaQuestion,
  TriviaScore,
  QuizSession,
  Leaderboard,
  LearningModule,
  UserProgress
};