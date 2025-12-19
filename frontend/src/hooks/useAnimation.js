import { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { gsap } from 'gsap';

/**
 * Custom hook for GSAP animations
 * @param {Object} options - Animation options
 * @returns {Object} Animation controls and utilities
 */
export const useGSAP = (options = {}) => {
  const elementRef = useRef(null);
  const timelineRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (elementRef.current && options.initialAnimation) {
      timelineRef.current = gsap.timeline({ paused: true });
      timelineRef.current.to(elementRef.current, options.initialAnimation);
      timelineRef.current.play();
    }
  }, []);

  const animate = (animationProps, duration = 0.5, easing = 'power2.out') => {
    if (!elementRef.current) return;

    setIsAnimating(true);
    return gsap.to(elementRef.current, {
      ...animationProps,
      duration,
      ease: easing,
      onComplete: () => setIsAnimating(false)
    });
  };

  const animateTo = (animationProps, duration = 0.5, easing = 'power2.out') => {
    if (!elementRef.current) return;

    setIsAnimating(true);
    return gsap.to(elementRef.current, {
      ...animationProps,
      duration,
      ease: easing,
      onComplete: () => setIsAnimating(false)
    });
  };

  const animateFrom = (animationProps, duration = 0.5, easing = 'power2.out') => {
    if (!elementRef.current) return;

    setIsAnimating(true);
    return gsap.from(elementRef.current, {
      ...animationProps,
      duration,
      ease: easing,
      onComplete: () => setIsAnimating(false)
    });
  };

  const createTimeline = () => {
    return gsap.timeline({ paused: true });
  };

  const killAnimations = () => {
    if (elementRef.current) {
      gsap.killTweensOf(elementRef.current);
    }
    setIsAnimating(false);
  };

  return {
    elementRef,
    animate,
    animateTo,
    animateFrom,
    createTimeline,
    killAnimations,
    isAnimating,
    timeline: timelineRef.current
  };
};

/**
 * Hook for scroll-triggered animations
 * @param {Object} options - Intersection observer options
 * @returns {Object} Ref and animation state
 */
export const useScrollAnimation = (options = {}) => {
  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: true,
    ...options
  });

  const { elementRef, animateFrom } = useGSAP();

  useEffect(() => {
    if (inView && elementRef.current) {
      const defaultAnimation = {
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: 'power2.out'
      };

      animateFrom(options.animation || defaultAnimation);
    }
  }, [inView, animateFrom, options]);

  return { ref: elementRef, inView };
};

/**
 * Hook for staggered animations
 * @param {Array} children - Array of child elements
 * @param {Object} options - Stagger options
 * @returns {Object} Animation utilities
 */
export const useStaggerAnimation = (children = [], options = {}) => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (containerRef.current && children.length > 0) {
      const elements = containerRef.current.children;
      const defaults = {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.1
      };

      gsap.from(elements, { ...defaults, ...options });
    }
  }, [children, options]);

  const animateIn = (animation = {}) => {
    if (containerRef.current) {
      const elements = containerRef.current.children;
      const defaults = {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.1
      };

      gsap.to(elements, { ...defaults, ...animation });
      setIsVisible(true);
    }
  };

  const animateOut = (animation = {}) => {
    if (containerRef.current) {
      const elements = containerRef.current.children;
      const defaults = {
        opacity: 0,
        y: -30,
        duration: 0.4,
        ease: 'power2.in',
        stagger: 0.05
      };

      gsap.to(elements, { ...defaults, ...animation });
      setIsVisible(false);
    }
  };

  return {
    containerRef,
    animateIn,
    animateOut,
    isVisible
  };
};

/**
 * Hook for magnetic button effect
 * @param {Object} options - Magnetic options
 * @returns {Object} Magnetic element ref and handlers
 */
export const useMagnetic = (options = {}) => {
  const elementRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const strength = options.strength || 0.3;
  const radius = options.radius || 100;

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;

    const handleMouseMove = (e) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;

      gsap.to(element, {
        x: deltaX,
        y: deltaY,
        duration: 0.3,
        ease: 'power2.out'
      });
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)'
      });
    };

    const handleMouseEnter = () => {
      setIsHovered(true);
    };

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);
    element.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
      element.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [strength]);

  return {
    elementRef,
    isHovered
  };
};

/**
 * Hook for typing effect
 * @param {string} text - Text to type
 * @param {Object} options - Typing options
 * @returns {Object} Display text and animation state
 */
export const useTyping = (text = '', options = {}) => {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const timeoutRef = useRef(null);

  const {
    speed = 50,
    delay = 0,
    loop = false,
    onComplete
  } = options;

  const typeText = () => {
    setIsTyping(true);
    setDisplayText('');

    let i = 0;
    const type = () => {
      if (i < text.length) {
        setDisplayText(text.slice(0, i + 1));
        i++;
        timeoutRef.current = setTimeout(type, speed);
      } else {
        setIsTyping(false);
        if (onComplete) onComplete();
        
        if (loop) {
          setTimeout(() => {
            typeText();
          }, 2000);
        }
      }
    };

    setTimeout(type, delay);
  };

  const stopTyping = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsTyping(false);
    setDisplayText(text);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    displayText,
    isTyping,
    typeText,
    stopTyping
  };
};

/**
 * Hook for parallax scrolling effect
 * @param {Object} options - Parallax options
 * @returns {Object} Parallax utilities
 */
export const useParallax = (options = {}) => {
  const elementRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const applyParallax = () => {
    if (elementRef.current) {
      const speed = options.speed || 0.5;
      const yPos = -(scrollY * speed);
      
      gsap.to(elementRef.current, {
        y: yPos,
        duration: 0.1,
        ease: 'none'
      });
    }
  };

  useEffect(() => {
    applyParallax();
  }, [scrollY]);

  return {
    elementRef,
    scrollY,
    applyParallax
  };
};

export default {
  useGSAP,
  useScrollAnimation,
  useStaggerAnimation,
  useMagnetic,
  useTyping,
  useParallax
};