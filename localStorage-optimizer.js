// localStorage Performance Optimizer
// Caches frequently accessed data in memory to reduce localStorage reads

class LocalStorageOptimizer {
    constructor() {
        this.cache = new Map();
        this.cacheTimeout = 5000; // 5 seconds cache
        this.cacheTimestamps = new Map();
    }

    // Get item with caching
    getItem(key) {
        const now = Date.now();
        const timestamp = this.cacheTimestamps.get(key);
        
        // Return cached value if still valid
        if (timestamp && (now - timestamp) < this.cacheTimeout && this.cache.has(key)) {
            return this.cache.get(key);
        }
        
        // Fetch from localStorage
        const value = localStorage.getItem(key);
        
        // Update cache
        this.cache.set(key, value);
        this.cacheTimestamps.set(key, now);
        
        return value;
    }

    // Set item and update cache
    setItem(key, value) {
        localStorage.setItem(key, value);
        this.cache.set(key, value);
        this.cacheTimestamps.set(key, Date.now());
    }

    // Remove item and clear from cache
    removeItem(key) {
        localStorage.removeItem(key);
        this.cache.delete(key);
        this.cacheTimestamps.delete(key);
    }

    // Clear all cache
    clearCache() {
        this.cache.clear();
        this.cacheTimestamps.clear();
    }

    // Get parsed JSON with caching
    getJSON(key, defaultValue = null) {
        try {
            const value = this.getItem(key);
            return value ? JSON.parse(value) : defaultValue;
        } catch (error) {
            console.error(`Error parsing JSON for key ${key}:`, error);
            return defaultValue;
        }
    }

    // Set JSON with caching
    setJSON(key, value) {
        try {
            this.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error stringifying JSON for key ${key}:`, error);
        }
    }

    // Batch operations for better performance
    batchGet(keys) {
        const results = {};
        keys.forEach(key => {
            results[key] = this.getItem(key);
        });
        return results;
    }

    batchSet(items) {
        Object.entries(items).forEach(([key, value]) => {
            this.setItem(key, value);
        });
    }

    // Invalidate specific cache entry
    invalidate(key) {
        this.cache.delete(key);
        this.cacheTimestamps.delete(key);
    }
}

// Create global instance
window.storageOptimizer = new LocalStorageOptimizer();

// Debounce utility for expensive operations
window.debounceStorage = function(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle utility for frequent operations
window.throttleStorage = function(func, limit = 100) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};
