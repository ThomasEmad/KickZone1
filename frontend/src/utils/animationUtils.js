/**
 * Animation utilities for performance optimization and accessibility
 */

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if user prefers reduced motion
 */
export const prefersReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Check if user prefers high contrast
 * @returns {boolean} True if user prefers high contrast
 */
export const prefersHighContrast = () => {
  if (typeof window === 'undefined') return false;
  
  return window.matchMedia('(prefers-contrast: high)').matches;
};

/**
 * Get optimized animation duration based on user preferences
 * @param {number} baseDuration - Base duration in seconds
 * @returns {number} Optimized duration
 */
export const getOptimizedDuration = (baseDuration = 0.3) => {
  if (prefersReducedMotion()) {
    return 0.01; // Minimal duration for reduced motion users
  }
  
  return baseDuration;
};

/**
 * Get optimized easing function based on user preferences
 * @param {string} baseEasing - Base easing function
 * @returns {string} Optimized easing function
 */
export const getOptimizedEasing = (baseEasing = 'easeOut') => {
  if (prefersReducedMotion()) {
    return 'linear'; // Linear easing for reduced motion users
  }
  
  return baseEasing;
};

/**
 * Animation performance optimization settings
 */
export const animationConfig = {
  // Use GPU acceleration when possible
  force3D: true,
  
  // Optimize for performance
  lazy: true,
  
  // Reduce jank on mobile devices
  round: 1,
  
  // Memory management
  autoSleep: true,
  
  // Smooth scrolling
  smooth: false,
  
  // Accessibility settings
  accessibility: {
    reducedMotion: prefersReducedMotion(),
    highContrast: prefersHighContrast()
  }
};

/**
 * Debounce animation performance
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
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

/**
 * Throttle animation performance
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Check if element is visible in viewport
 * @param {Element} element - DOM element to check
 * @param {number} threshold - Visibility threshold (0-1)
 * @returns {boolean} True if element is visible
 */
export const isElementVisible = (element, threshold = 0.1) => {
  if (!element || typeof window === 'undefined') return false;
  
  const rect = element.getBoundingClientRect();
  const windowHeight = window.innerHeight || document.documentElement.clientHeight;
  const windowWidth = window.innerWidth || document.documentElement.clientWidth;
  
  const verticalVisible = rect.bottom >= windowHeight * (1 - threshold) &&
                         rect.top <= windowHeight * threshold;
  
  const horizontalVisible = rect.right >= windowWidth * (1 - threshold) &&
                           rect.left <= windowWidth * threshold;
  
  return verticalVisible && horizontalVisible;
};

/**
 * Optimize animations for different device capabilities
 * @returns {Object} Device-specific animation settings
 */
export const getDeviceOptimizedSettings = () => {
  if (typeof navigator === 'undefined') {
    return animationConfig;
  }
  
  const userAgent = navigator.userAgent.toLowerCase();
  const isMobile = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(userAgent);
  const isLowEndDevice = /android.*(sm|j2me|gt-s|gt-i|gt-n)/.test(userAgent);
  
  return {
    ...animationConfig,
    
    // Reduce animation complexity on mobile/low-end devices
    mobile: isMobile,
    lowEnd: isLowEndDevice,
    
    // Adjusted settings for different device types
    settings: {
      desktop: {
        duration: 0.6,
        easing: 'easeOut',
        stagger: 0.1
      },
      mobile: {
        duration: 0.4,
        easing: 'easeOut',
        stagger: 0.05
      },
      lowEnd: {
        duration: 0.2,
        easing: 'linear',
        stagger: 0.02
      }
    }
  };
};

/**
 * Accessibility-compliant animation presets
 */
export const accessibleAnimations = {
  // Safe animations that work well with screen readers
  safe: {
    fadeIn: {
      opacity: { from: 0, to: 1 },
      duration: getOptimizedDuration(0.3),
      easing: getOptimizedEasing()
    },
    
    slideUp: {
      opacity: { from: 0, to: 1 },
      y: { from: 20, to: 0 },
      duration: getOptimizedDuration(0.4),
      easing: getOptimizedEasing()
    },
    
    scaleIn: {
      opacity: { from: 0, to: 1 },
      scale: { from: 0.95, to: 1 },
      duration: getOptimizedDuration(0.3),
      easing: getOptimizedEasing()
    }
  },
  
  // Animations to avoid for users with vestibular disorders
  avoid: [
    'shake',
    'rotate',
    'spin',
    'pulse',
    'bounce'
  ],
  
  // High contrast mode adjustments
  highContrast: {
    duration: getOptimizedDuration(0.1),
    easing: 'linear',
    reduceColorTransitions: true
  }
};

/**
 * Memory management for animations
 */
export const animationMemoryManager = {
  // Cache for frequently used animations
  cache: new Map(),
  
  // Maximum cache size
  maxCacheSize: 50,
  
  /**
   * Get cached animation configuration
   * @param {string} key - Cache key
   * @returns {Object|null} Cached configuration or null
   */
  getCached(key) {
    return this.cache.get(key) || null;
  },
  
  /**
   * Cache animation configuration
   * @param {string} key - Cache key
   * @param {Object} config - Animation configuration
   */
  setCached(key, config) {
    if (this.cache.size >= this.maxCacheSize) {
      // Remove oldest entry
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(key, config);
  },
  
  /**
   * Clear animation cache
   */
  clearCache() {
    this.cache.clear();
  },
  
  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize,
      entries: Array.from(this.cache.keys())
    };
  }
};

/**
 * Performance monitoring for animations
 */
export const animationPerformance = {
  // Performance metrics
  metrics: {
    totalAnimations: 0,
    completedAnimations: 0,
    failedAnimations: 0,
    averageDuration: 0,
    memoryUsage: 0
  },
  
  /**
   * Start performance monitoring
   * @param {string} animationName - Name of the animation
   * @returns {string} Performance ID
   */
  startMonitoring(animationName) {
    const id = `${animationName}-${Date.now()}-${Math.random()}`;
    
    this.metrics.totalAnimations++;
    
    return id;
  },
  
  /**
   * Complete performance monitoring
   * @param {string} id - Performance ID
   * @param {boolean} success - Whether animation succeeded
   * @param {number} duration - Animation duration
   */
  completeMonitoring(id, success = true, duration = 0) {
    if (success) {
      this.metrics.completedAnimations++;
    } else {
      this.metrics.failedAnimations++;
    }
    
    // Update average duration
    const total = this.metrics.completedAnimations + this.metrics.failedAnimations;
    this.metrics.averageDuration = ((this.metrics.averageDuration * (total - 1)) + duration) / total;
  },
  
  /**
   * Get performance report
   * @returns {Object} Performance report
   */
  getReport() {
    const total = this.metrics.totalAnimations;
    const successRate = total > 0 ? (this.metrics.completedAnimations / total) * 100 : 0;
    
    return {
      ...this.metrics,
      successRate: Math.round(successRate * 100) / 100,
      timestamp: new Date().toISOString()
    };
  },
  
  /**
   * Reset performance metrics
   */
  resetMetrics() {
    this.metrics = {
      totalAnimations: 0,
      completedAnimations: 0,
      failedAnimations: 0,
      averageDuration: 0,
      memoryUsage: 0
    };
  }
};

/**
 * Responsive animation utilities
 */
export const responsiveAnimations = {
  /**
   * Get responsive animation configuration
   * @param {string} animationType - Type of animation
   * @param {Object} customSettings - Custom settings to override
   * @returns {Object} Responsive animation configuration
   */
  getResponsiveConfig(animationType, customSettings = {}) {
    const deviceSettings = getDeviceOptimizedSettings();
    const baseConfig = accessibleAnimations.safe[animationType] || accessibleAnimations.safe.fadeIn;
    
    // Merge base config with custom settings
    const config = {
      ...baseConfig,
      ...customSettings
    };
    
    // Apply device-specific optimizations
    if (deviceSettings.mobile) {
      config.duration = Math.min(config.duration, 0.4);
      config.easing = 'easeOut';
    }
    
    if (deviceSettings.lowEnd) {
      config.duration = Math.min(config.duration, 0.2);
      config.easing = 'linear';
    }
    
    return config;
  },
  
  /**
   * Check if animations should be disabled
   * @returns {boolean} True if animations should be disabled
   */
  shouldDisableAnimations() {
    return prefersReducedMotion() || getDeviceOptimizedSettings().lowEnd;
  },
  
  /**
   * Get safe animation alternatives
   * @param {string} originalAnimation - Original animation name
   * @returns {string} Safe animation alternative
   */
  getSafeAlternative(originalAnimation) {
    const safeMap = {
      shake: 'fadeIn',
      rotate: 'fadeIn',
      spin: 'fadeIn',
      pulse: 'fadeIn',
      bounce: 'slideUp'
    };
    
    return safeMap[originalAnimation] || 'fadeIn';
  }
};

export default {
  prefersReducedMotion,
  prefersHighContrast,
  getOptimizedDuration,
  getOptimizedEasing,
  animationConfig,
  debounce,
  throttle,
  isElementVisible,
  getDeviceOptimizedSettings,
  accessibleAnimations,
  animationMemoryManager,
  animationPerformance,
  responsiveAnimations
};