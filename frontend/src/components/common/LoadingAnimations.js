import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated loading spinner
 */
export const LoadingSpinner = ({ 
  size = 'medium', 
  color = 'primary', 
  className = '',
  thickness = 3,
  ...props 
}) => {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
    xlarge: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'border-primary',
    secondary: 'border-secondary',
    white: 'border-white',
    current: 'border-current'
  };

  return (
    <div 
      className={`loading-spinner ${sizeClasses[size]} ${className}`}
      {...props}
    >
      <motion.div
        className={`spinner-border ${colorClasses[color]}`}
        style={{
          width: '100%',
          height: '100%',
          border: `${thickness}px solid var(--bg-tertiary)`,
          borderTop: `${thickness}px solid var(--${color}-color)`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}
        animate={{
          rotate: 360
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'linear'
        }}
      />
    </div>
  );
};

/**
 * Dots loading animation
 */
export const LoadingDots = ({ 
  size = 'medium',
  color = 'primary',
  className = '',
  count = 3,
  ...props 
}) => {
  const sizeClasses = {
    small: 'w-2 h-2',
    medium: 'w-3 h-3',
    large: 'w-4 h-4'
  };

  const dotVariants = {
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.7, 1, 0.7],
      transition: {
        duration: 0.6,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  };

  const staggerVariants = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className={`loading-dots flex gap-1 ${className}`} {...props}>
      <motion.div
        variants={staggerVariants}
        animate="animate"
        className="flex gap-1"
      >
        {Array.from({ length: count }).map((_, index) => (
          <motion.div
            key={index}
            variants={dotVariants}
            className={`${sizeClasses[size]} rounded-full bg-${color}`}
            style={{
              backgroundColor: `var(--${color}-color)`
            }}
          />
        ))}
      </motion.div>
    </div>
  );
};

/**
 * Pulse loading animation
 */
export const LoadingPulse = ({ 
  size = 'medium',
  color = 'primary',
  className = '',
  ...props 
}) => {
  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  return (
    <div 
      className={`loading-pulse ${sizeClasses[size]} ${className}`}
      {...props}
    >
      <motion.div
        className="w-full h-full rounded-full"
        style={{
          background: `var(--gradient-${color})`
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.7, 1, 0.7]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />
    </div>
  );
};

/**
 * Skeleton loader component
 */
export const SkeletonLoader = ({ 
  width = '100%',
  height = '1rem',
  borderRadius = 'var(--radius-md)',
  className = '',
  animation = 'shimmer',
  ...props 
}) => {
  const animations = {
    shimmer: {
      background: 'linear-gradient(90deg, var(--bg-secondary) 25%, var(--bg-tertiary) 50%, var(--bg-secondary) 75%)',
      backgroundSize: '200px 100%',
      animation: 'shimmer 1.5s infinite'
    },
    pulse: {
      background: 'var(--bg-tertiary)',
      animation: 'pulse 2s infinite'
    },
    none: {}
  };

  return (
    <div
      className={`skeleton-loader ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...animations[animation]
      }}
      {...props}
    />
  );
};

/**
 * Skeleton text component
 */
export const SkeletonText = ({ 
  lines = 3,
  lineHeight = '1rem',
  className = '',
  ...props 
}) => {
  return (
    <div className={`skeleton-text space-y-2 ${className}`} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonLoader
          key={index}
          width={index === lines - 1 ? '75%' : '100%'}
          height={lineHeight}
        />
      ))}
    </div>
  );
};

/**
 * Skeleton card component
 */
export const SkeletonCard = ({ 
  className = '',
  showImage = true,
  showTitle = true,
  showContent = true,
  showButton = false,
  ...props 
}) => {
  return (
    <div className={`skeleton-card card ${className}`} {...props}>
      {showImage && (
        <div className="card-header">
          <SkeletonLoader height="200px" borderRadius="var(--radius-lg)" />
        </div>
      )}
      <div className="card-body">
        {showTitle && (
          <div className="mb-3">
            <SkeletonLoader height="1.5rem" width="60%" />
          </div>
        )}
        {showContent && (
          <SkeletonText lines={3} lineHeight="0.875rem" />
        )}
        {showButton && (
          <div className="mt-4">
            <SkeletonLoader height="2.5rem" width="40%" />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Skeleton list component
 */
export const SkeletonList = ({ 
  items = 3,
  className = '',
  showAvatar = false,
  showContent = true,
  ...props 
}) => {
  return (
    <div className={`skeleton-list space-y-4 ${className}`} {...props}>
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="flex items-center space-x-3">
          {showAvatar && (
            <SkeletonLoader 
              width="40px" 
              height="40px" 
              borderRadius="50%" 
            />
          )}
          <div className="flex-1">
            {showContent && (
              <SkeletonText lines={2} lineHeight="0.875rem" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Progress bar with animation
 */
export const AnimatedProgressBar = ({ 
  progress = 0,
  height = '8px',
  color = 'primary',
  showLabel = false,
  animated = true,
  className = '',
  ...props 
}) => {
  return (
    <div className={`progress-container ${className}`} {...props}>
      {showLabel && (
        <div className="flex justify-between mb-2">
          <span className="text-sm text-muted">Progress</span>
          <span className="text-sm font-medium">{progress}%</span>
        </div>
      )}
      <div 
        className="progress-bar-container"
        style={{
          height,
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden'
        }}
      >
        <motion.div
          className="progress-bar-fill"
          style={{
            height: '100%',
            background: `var(--gradient-${color})`,
            borderRadius: 'var(--radius-md)'
          }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: animated ? 1 : 0,
            ease: 'easeOut'
          }}
        />
      </div>
    </div>
  );
};

/**
 * Loading overlay component
 */
export const LoadingOverlay = ({ 
  isLoading = false,
  message = 'Loading...',
  spinner = 'spinner',
  className = '',
  children,
  ...props 
}) => {
  const spinnerComponents = {
    spinner: <LoadingSpinner size="large" />,
    dots: <LoadingDots size="large" />,
    pulse: <LoadingPulse size="large" />
  };

  return (
    <div className={`loading-overlay relative ${className}`} {...props}>
      {children}
      {isLoading && (
        <motion.div
          className="loading-overlay-backdrop absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="loading-content text-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {spinnerComponents[spinner] || spinnerComponents.spinner}
            {message && (
              <div className="mt-4 text-white font-medium">
                {message}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};
