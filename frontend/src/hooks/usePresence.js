import { useEffect, useRef, useCallback } from 'react';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';

export const usePresence = () => {
  const { user } = useAuth();
  const intervalRef = useRef(null);
  const isActive = useRef(true);

  // Update presence status
  const updatePresence = useCallback(async (status = 'online') => {
    if (!user) return;
    
    try {
      await userService.updatePresence(status);
    } catch (error) {
      console.error('Failed to update presence:', error);
    }
  }, [user]);

  // Handle user activity
  const handleActivity = useCallback(() => {
    if (!isActive.current) {
      isActive.current = true;
      updatePresence('online');
    }
  }, [updatePresence]);

  // Handle user inactivity
  const handleInactivity = useCallback(() => {
    if (isActive.current) {
      isActive.current = false;
      updatePresence('away');
    }
  }, [updatePresence]);

  // Set up activity listeners
  useEffect(() => {
    if (!user) return;

    // Activity events to track
    const events = [
      'mousedown', 'mousemove', 'keypress', 'scroll', 
      'touchstart', 'click', 'keydown'
    ];

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    // Set up inactivity timer (5 minutes)
    let inactivityTimer;
    
    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(handleInactivity, 5 * 60 * 1000); // 5 minutes
    };

    // Initial setup
    resetInactivityTimer();

    // Add listener for all tracked events
    events.forEach(event => {
      document.addEventListener(event, resetInactivityTimer, true);
    });

    // Set up periodic presence updates (every 30 seconds)
    intervalRef.current = setInterval(() => {
      updatePresence(isActive.current ? 'online' : 'away');
    }, 30 * 1000);

    // Cleanup function
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
        document.removeEventListener(event, resetInactivityTimer, true);
      });
      clearTimeout(inactivityTimer);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [user, handleActivity, handleInactivity, updatePresence]);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        updatePresence('away');
      } else {
        updatePresence('online');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [updatePresence]);

  // Handle page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      updatePresence('offline');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [updatePresence]);

  // Manual presence update function
  const setPresence = useCallback((status) => {
    updatePresence(status);
  }, [updatePresence]);

  return {
    updatePresence: setPresence,
    isActive: isActive.current
  };
};