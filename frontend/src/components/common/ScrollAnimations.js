import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

/**
 * Scroll-triggered fade in animation
 */
export const ScrollFadeIn = ({ 
  children, 
  threshold = 0.1,
  triggerOnce = true,
  delay = 0,
  duration = 0.6,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce
  });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{
        duration,
        delay,
        ease: 'easeOut'
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-triggered slide animation
 */
export const ScrollSlideIn = ({ 
  children, 
  direction = 'up',
  threshold = 0.1,
  triggerOnce = true,
  delay = 0,
  duration = 0.8,
  distance = 100,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce
  });

  const directions = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 }
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ 
        opacity: 0, 
        ...directions[direction] 
      }}
      animate={inView ? { 
        opacity: 1, 
        x: 0, 
        y: 0 
      } : { 
        opacity: 0, 
        ...directions[direction] 
      }}
      transition={{
        duration,
        delay,
        ease: 'easeOut'
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-triggered scale animation
 */
export const ScrollScaleIn = ({ 
  children, 
  threshold = 0.1,
  triggerOnce = true,
  delay = 0,
  duration = 0.6,
  scale = 0.8,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce
  });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, scale }}
      animate={inView ? { 
        opacity: 1, 
        scale: 1 
      } : { 
        opacity: 0, 
        scale 
      }}
      transition={{
        duration,
        delay,
        ease: 'easeOut'
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll-triggered stagger animation for lists
 */
export const ScrollStagger = ({ 
  children, 
  threshold = 0.1,
  triggerOnce = true,
  staggerDelay = 0.1,
  duration = 0.6,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce
  });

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
        duration,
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
      animate={inView ? "visible" : "hidden"}
      {...props}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div key={index} variants={itemVariants}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

/**
 * Scroll parallax effect
 */
export const ScrollParallax = ({ 
  children, 
  speed = 0.5,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold: 0,
    triggerOnce: false
  });

  const [scrollY, setScrollY] = React.useState(0);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        y: inView ? -(scrollY * speed) : 0
      }}
      transition={{
        type: 'tween',
        ease: 'none',
        duration: 0.1
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll reveal animation with multiple directions
 */
export const ScrollReveal = ({ 
  children, 
  direction = 'up',
  threshold = 0.1,
  triggerOnce = true,
  delay = 0,
  duration = 0.8,
  distance = 80,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce
  });

  const getInitialState = () => {
    switch (direction) {
      case 'up':
        return { opacity: 0, y: distance };
      case 'down':
        return { opacity: 0, y: -distance };
      case 'left':
        return { opacity: 0, x: distance };
      case 'right':
        return { opacity: 0, x: -distance };
      case 'scale':
        return { opacity: 0, scale: 0.8 };
      case 'rotate':
        return { opacity: 0, rotateY: 90 };
      default:
        return { opacity: 0, y: distance };
    }
  };

  const getAnimateState = () => {
    switch (direction) {
      case 'up':
      case 'down':
      case 'left':
      case 'right':
      case 'scale':
        return { opacity: 1, x: 0, y: 0, scale: 1 };
      case 'rotate':
        return { opacity: 1, rotateY: 0 };
      default:
        return { opacity: 1, x: 0, y: 0 };
    }
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={getInitialState()}
      animate={inView ? getAnimateState() : getInitialState()}
      transition={{
        duration,
        delay,
        ease: 'easeOut'
      }}
      style={{
        transformStyle: 'preserve-3d'
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * Scroll counter animation
 */
export const ScrollCounter = ({ 
  end = 100,
  duration = 2,
  suffix = '',
  prefix = '',
  threshold = 0.5,
  className = '',
  ...props 
}) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce: true
  });

  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;

    let startTime;
    const startCount = 0;

    const animateCount = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(startCount + (end - startCount) * easeOutQuart);
      
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animateCount);
      }
    };

    requestAnimationFrame(animateCount);
  }, [inView, end, duration]);

  return (
    <motion.span
      ref={ref}
      className={className}
      {...props}
    >
      {prefix}{count}{suffix}
    </motion.span>
  );
};

/**
 * Scroll progress indicator
 */
export const ScrollProgress = ({ 
  height = '4px',
  color = 'primary',
  backgroundColor = 'var(--bg-secondary)',
  className = '',
  ...props 
}) => {
  const [scrollProgress, setScrollProgress] = React.useState(0);

  React.useEffect(() => {
    const updateScrollProgress = () => {
      const currentScroll = window.scrollY;
      const scrollHeight = document.body.scrollHeight - window.innerHeight;
      
      if (scrollHeight) {
        setScrollProgress((currentScroll / scrollHeight) * 100);
      }
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  return (
    <motion.div
      className={`scroll-progress fixed top-0 left-0 right-0 z-50 ${className}`}
      style={{
        height,
        backgroundColor,
        overflow: 'hidden'
      }}
      {...props}
    >
      <motion.div
        className="progress-bar h-full"
        style={{
          background: `var(--gradient-${color})`
        }}
        initial={{ width: 0 }}
        animate={{ width: `${scrollProgress}%` }}
        transition={{
          type: 'tween',
          ease: 'linear',
          duration: 0.1
        }}
      />
    </motion.div>
  );
};
