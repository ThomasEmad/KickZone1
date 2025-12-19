import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { useScrollAnimation, useGSAP, useMagnetic, useStaggerAnimation } from '../../hooks/useAnimation';

/**
 * Animated container that fades in when scrolled into view
 */
export const AnimatedContainer = forwardRef(({ 
  children, 
  animation = 'fadeIn',
  delay = 0,
  duration = 0.6,
  className = '',
  ...props 
}, ref) => {
  const { elementRef } = useScrollAnimation({
    animation: {
      opacity: 0,
      y: 50,
      duration,
      delay,
      ease: 'power2.out'
    }
  });

  const variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration,
        delay,
        ease: 'easeOut'
      }
    }
  };

  return (
    <motion.div
      ref={elementRef}
      className={className}
      initial="hidden"
      animate="visible"
      variants={variants}
      {...props}
    >
      {children}
    </motion.div>
  );
});

AnimatedContainer.displayName = 'AnimatedContainer';

/**
 * Staggered animation container for lists/grids
 */
export const StaggeredContainer = forwardRef(({ 
  children, 
  staggerDelay = 0.1,
  className = '',
  animation = 'slideUp',
  ...props 
}, ref) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      {...props}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div key={index} variants={itemVariants}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
});

StaggeredContainer.displayName = 'StaggeredContainer';

/**
 * Magnetic button with hover effects
 */
export const MagneticButton = forwardRef(({ 
  children, 
  className = '',
  strength = 0.3,
  ...props 
}, ref) => {
  const { elementRef, isHovered } = useMagnetic({ strength });

  return (
    <motion.button
      ref={(node) => {
        elementRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      className={`magnetic-button ${className}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      {...props}
    >
      {children}
    </motion.button>
  );
});

MagneticButton.displayName = 'MagneticButton';

/**
 * Animated card with hover effects
 */
export const AnimatedCard = forwardRef(({ 
  children, 
  className = '',
  hoverEffect = 'lift',
  ...props 
}, ref) => {
  const hoverVariants = {
    hover: {
      y: -8,
      scale: 1.02,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20
      }
    },
    tap: {
      scale: 0.98
    }
  };

  const glowVariants = {
    hover: {
      boxShadow: "0 20px 40px rgba(var(--primary-rgb), 0.3)",
      transition: {
        duration: 0.3
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`animated-card ${className}`}
      variants={hoverVariants}
      whileHover="hover"
      whileTap="tap"
      {...props}
    >
      <motion.div variants={glowVariants}>
        {children}
      </motion.div>
    </motion.div>
  );
});

AnimatedCard.displayName = 'AnimatedCard';

/**
 * Typing text animation component
 */
export const TypingText = forwardRef(({ 
  text = '',
  speed = 50,
  delay = 0,
  className = '',
  cursor = true,
  cursorChar = '|',
  ...props 
}, ref) => {
  const [displayText, setDisplayText] = React.useState('');
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [showCursor, setShowCursor] = React.useState(true);

  React.useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText(text.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, delay + (currentIndex * speed));

      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text, speed, delay]);

  React.useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 530);

    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <span ref={ref} className={`typing-text ${className}`} {...props}>
      {displayText}
      {cursor && (
        <span 
          className="cursor"
          style={{ 
            opacity: showCursor ? 1 : 0,
            transition: 'opacity 0.1s'
          }}
        >
          {cursorChar}
        </span>
      )}
    </span>
  );
});

TypingText.displayName = 'TypingText';

/**
 * Floating animation component
 */
export const FloatingElement = forwardRef(({ 
  children, 
  className = '',
  amplitude = 20,
  duration = 3,
  ...props 
}, ref) => {
  const variants = {
    animate: {
      y: [0, -amplitude, 0],
      transition: {
        duration,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`floating-element ${className}`}
      variants={variants}
      animate="animate"
      {...props}
    >
      {children}
    </motion.div>
  );
});

FloatingElement.displayName = 'FloatingElement';

/**
 * Pulse animation component
 */
export const PulseElement = forwardRef(({ 
  children, 
  className = '',
  scale = 1.1,
  duration = 2,
  ...props 
}, ref) => {
  const variants = {
    animate: {
      scale: [1, scale, 1],
      transition: {
        duration,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`pulse-element ${className}`}
      variants={variants}
      animate="animate"
      {...props}
    >
      {children}
    </motion.div>
  );
});

PulseElement.displayName = 'PulseElement';

/**
 * Rotate animation component
 */
export const RotatingElement = forwardRef(({ 
  children, 
  className = '',
  duration = 20,
  direction = 'normal',
  ...props 
}, ref) => {
  const variants = {
    animate: {
      rotate: direction === 'normal' ? 360 : -360,
      transition: {
        duration,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`rotating-element ${className}`}
      variants={variants}
      animate="animate"
      {...props}
    >
      {children}
    </motion.div>
  );
});

RotatingElement.displayName = 'RotatingElement';

/**
 * Slide transition wrapper
 */
export const SlideTransition = forwardRef(({ 
  children, 
  direction = 'left',
  duration = 0.3,
  className = '',
  ...props 
}, ref) => {
  const directions = {
    left: { x: '-100%' },
    right: { x: '100%' },
    up: { y: '-100%' },
    down: { y: '100%' }
  };

  const variants = {
    enter: {
      x: directions[direction]?.x || 0,
      y: directions[direction]?.y || 0,
      opacity: 0
    },
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: {
        duration: duration / 1000,
        ease: 'easeInOut'
      }
    },
    exit: {
      x: directions[direction]?.x || 0,
      y: directions[direction]?.y || 0,
      opacity: 0,
      transition: {
        duration: duration / 1000,
        ease: 'easeInOut'
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`slide-transition ${className}`}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      {...props}
    >
      {children}
    </motion.div>
  );
});

SlideTransition.displayName = 'SlideTransition';
