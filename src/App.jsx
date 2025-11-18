import React, { useState } from 'react';
import './App.css';

function App() {
  const [activeSection, setActiveSection] = useState('trivia');

  return (
    <div className="App">
      <header className="app-header">
        <h1>Abstract Trivia</h1>
        <nav>
          <button 
            className={activeSection === 'home' ? 'active' : ''}
            onClick={() => setActiveSection('home')}
          >
            Home
          </button>
          <button 
            className={activeSection === 'trivia' ? 'active' : ''}
            onClick={() => setActiveSection('trivia')}
          >
            Trivia
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeSection === 'home' && <HomeSection />}
        {activeSection === 'trivia' && <TriviaSection />}
      </main>

      <footer className="app-footer">
        <p>© 2025 Abstract Trivia. All rights reserved.</p>
      </footer>
    </div>
  );
}

function HomeSection() {
  return (
    <section className="home-section">
      <div className="hero">
        <h2>Welcome to Abstract Trivia!</h2>
        <p>Test your knowledge of Abstract, the Layer 2 blockchain built on Ethereum using ZK technology.</p>
      </div>
      
      <div className="features">
        <div className="feature-card">
          <h3>🧠 Trivia</h3>
          <p>Test your knowledge with fun and challenging trivia questions about Abstract's technology and architecture.</p>
        </div>
        <div className="feature-card">
          <h3>🏆 Leaderboard</h3>
          <p>Compete with others and climb the ranks on our leaderboard.</p>
        </div>
      </div>
      
      <div className="abstract-info">
        <h3>About Abstract</h3>
        <p>Abstract is a Layer 2 (L2) network built on top of Ethereum, designed to securely power consumer-facing blockchain applications at scale with low fees and fast transaction speeds.</p>
        <p>Built on top of the ZK Stack, Abstract is a zero-knowledge (ZK) rollup that achieves scalability by executing transactions off-chain, batching them together, and verifying batches of transactions on Ethereum using ZK proofs.</p>
        <p>Abstract is EVM compatible, meaning existing smart contracts built for Ethereum will work out of the box on Abstract with minimal changes.</p>
      </div>
    </section>
  );
}

// Removed LearnSection component

function TriviaSection() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const questions = [
    {
      question: "What type of Layer 2 solution is Abstract?",
      options: ["Optimistic Rollup", "ZK Rollup", "Plasma", "State Channel"],
      answer: 1
    },
    {
      question: "Which framework is Abstract built on?",
      options: ["Ethereum", "Solana", "ZK Stack", "Polkadot"],
      answer: 2
    },
    {
      question: "What technology does Abstract use to verify transaction batches?",
      options: ["Fraud Proofs", "Zero-Knowledge Proofs", "Consensus Algorithms", "Smart Contracts"],
      answer: 1
    },
    {
      question: "What is Abstract's relationship to Ethereum?",
      options: ["It's a separate blockchain", "It's built on top of Ethereum as a Layer 2", "It's a competitor to Ethereum", "It's a Layer 1 blockchain"],
      answer: 1
    },
    {
      question: "What is the primary benefit of Abstract being EVM compatible?",
      options: ["Lower gas fees", "Faster transactions", "Existing Ethereum smart contracts work out of the box", "Better security"],
      answer: 2
    },
    {
      question: "What is the main goal of Abstract as a Layer 2 solution?",
      options: ["Increase transaction throughput and reduce gas fees", "Create a new cryptocurrency", "Replace Ethereum", "Build a gaming platform"],
      answer: 0
    },
    {
      question: "What does Abstract post to Ethereum to inherit its security properties?",
      options: ["Individual transactions", "Batches of transactions", "Smart contracts", "User data"],
      answer: 1
    },
    {
      question: "What type of applications is Abstract designed to power?",
      options: ["Enterprise applications", "Consumer-facing blockchain applications", "Government systems", "Social media platforms"],
      answer: 1
    }
  ];

  const handleAnswerOptionClick = (optionIndex) => {
    setSelectedOption(optionIndex);
    
    if (optionIndex === questions[currentQuestion].answer) {
      setScore(score + 1);
    }

    setTimeout(() => {
      setSelectedOption(null);
      const nextQuestion = currentQuestion + 1;
      if (nextQuestion < questions.length) {
        setCurrentQuestion(nextQuestion);
      } else {
        setShowScore(true);
      }
    }, 1000);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedOption(null);
  };

  return (
    <section className="trivia-section">
      <h2>Abstract Trivia Challenge</h2>
      {showScore ? (
        <div className="score-section">
          <h3>You scored {score} out of {questions.length}</h3>
          <button onClick={resetQuiz}>Play Again</button>
        </div>
      ) : (
        <div className="question-section">
          <div className="question-count">
            <span>Question {currentQuestion + 1}</span>/{questions.length}
          </div>
          <div className="question-text">
            {questions[currentQuestion].question}
          </div>
          <div className="answer-section">
            {questions[currentQuestion].options.map((option, index) => (
              <button 
                key={index}
                onClick={() => handleAnswerOptionClick(index)}
                className={`answer-button ${
                  selectedOption === index ? 
                    (index === questions[currentQuestion].answer ? 'correct' : 'incorrect') : 
                    ''
                }`}
                disabled={selectedOption !== null}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default App;