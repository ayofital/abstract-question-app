// Caching mechanism for Learn Abstract application
// This helps with scalability by reducing database load

class Cache {
  constructor() {
    this.data = new Map();
    this.expirations = new Map();
  }

  // Set a value in the cache with an optional TTL (time to live)
  set(key, value, ttl) {
    this.data.set(key, value);
    
    if (ttl) {
      const expirationTime = Date.now() + ttl;
      this.expirations.set(key, expirationTime);
      
      // Automatically remove expired entries
      setTimeout(() => {
        this.delete(key);
      }, ttl);
    }
  }

  // Get a value from the cache
  get(key) {
    // Check if the entry has expired
    const expirationTime = this.expirations.get(key);
    if (expirationTime && Date.now() > expirationTime) {
      this.delete(key);
      return undefined;
    }
    
    return this.data.get(key);
  }

  // Delete a value from the cache
  delete(key) {
    this.data.delete(key);
    this.expirations.delete(key);
  }

  // Clear all entries from the cache
  clear() {
    this.data.clear();
    this.expirations.clear();
  }

  // Check if a key exists in the cache
  has(key) {
    return this.get(key) !== undefined;
  }

  // Get the number of entries in the cache
  size() {
    return this.data.size;
  }
}

// Create a singleton instance for the application cache
const appCache = new Cache();

// Specific caches for different types of data
const questionCache = new Cache();
const leaderboardCache = new Cache();
const learningModuleCache = new Cache();

// Export the caches
export {
  appCache,
  questionCache,
  leaderboardCache,
  learningModuleCache
};

export default Cache;