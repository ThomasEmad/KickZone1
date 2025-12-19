import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

/**
 * Page transition wrapper component
 * Provides smooth transitions between routes
 */
const pageVariants = {
  initial: {
    opacity: 0,
    x: -20,
    scale: 0.98
  },
  in: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  out: {
    opacity: 0,
    x: 20,
    scale: 0.98,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4
};

/**
 * Main page transition component
 */
export const PageTransition = ({ children, className = '' }) => {
  const location = useLocation();

  return (
    <div className={`page-transition ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial="initial"
          animate="in"
          exit="out"
          variants={pageVariants}
          transition={pageTransition}
          className="page-content"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * Slide transition variant
 */
const slideVariants = {
  initial: (direction) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.95
  }),
  in: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  out: (direction) => ({
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  })
};

/**
 * Slide transition component for directional page changes
 */
export const SlidePageTransition = ({ children, className = '' }) => {
  const location = useLocation();
  const [direction, setDirection] = React.useState(0);

  React.useEffect(() => {
    const handleDirectionChange = () => {
      // Simple heuristic: if we're going to a different path, determine direction
      setDirection(1); // Could be enhanced with proper direction detection
    };

    handleDirectionChange();
  }, [location.pathname]);

  return (
    <div className={`slide-page-transition ${className}`}>
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={location.pathname}
          custom={direction}
          variants={slideVariants}
          initial="initial"
          animate="in"
          exit="out"
          transition={{
            x: { type: 'spring', stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 }
          }}
          className="page-content"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * Fade transition variant
 */
const fadeVariants = {
  initial: {
    opacity: 0,
    y: 20
  },
  in: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut'
    }
  },
  out: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.4,
      ease: 'easeIn'
    }
  }
};

/**
 * Fade transition component for subtle page changes
 */
export const FadePageTransition = ({ children, className = '' }) => {
  const location = useLocation();

  return (
    <div className={`fade-page-transition ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial="initial"
          animate="in"
          exit="out"
          variants={fadeVariants}
          transition={{
            duration: 0.5,
            ease: 'easeInOut'
          }}
          className="page-content"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * Scale transition variant
 */
const scaleVariants = {
  initial: {
    opacity: 0,
    scale: 0.9
  },
  in: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  out: {
    opacity: 0,
    scale: 1.1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

/**
 * Scale transition component for modal-like page changes
 */
export const ScalePageTransition = ({ children, className = '' }) => {
  const location = useLocation();

  return (
    <div className={`scale-page-transition ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial="initial"
          animate="in"
          exit="out"
          variants={scaleVariants}
          transition={{
            duration: 0.4,
            ease: 'easeInOut'
          }}
          className="page-content"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * Page transition with custom variants
 */
export const CustomPageTransition = ({ 
  children, 
  variants = {},
  transition = {},
  className = '',
  mode = 'wait'
}) => {
  const location = useLocation();

  const defaultVariants = {
    initial: {
      opacity: 0,
      y: 20
    },
    in: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    },
    out: {
      opacity: 0,
      y: -20,
      transition: {
        duration: 0.3,
        ease: 'easeIn'
      }
    }
  };

  const mergedVariants = { ...defaultVariants, ...variants };
  const defaultTransition = {
    duration: 0.5,
    ease: 'easeInOut'
  };
  const mergedTransition = { ...defaultTransition, ...transition };

  return (
    <div className={`custom-page-transition ${className}`}>
      <AnimatePresence mode={mode}>
        <motion.div
          key={location.pathname}
          initial="initial"
          animate="in"
          exit="out"
          variants={mergedVariants}
          transition={mergedTransition}
          className="page-content"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default {
  PageTransition,
  SlidePageTransition,
  FadePageTransition,
  ScalePageTransition,
  CustomPageTransition
};