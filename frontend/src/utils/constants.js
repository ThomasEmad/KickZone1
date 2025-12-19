export const SURFACE_TYPES = {
  turf: 'Artificial Turf',
  grass: 'Natural Grass',
  indoor: 'Indoor',
  other: 'Other',
};

export const USER_TYPES = {
  player: 'Player',
  owner: 'Pitch Owner',
  admin: 'Admin',
};

export const BOOKING_STATUS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

export const PAYMENT_STATUS = {
  pending: 'Pending',
  completed: 'Completed',
  failed: 'Failed',
  refunded: 'Refunded',
};

export const API_ENDPOINTS = {
  USERS: '/users',
  PITCHES: '/pitches',
  BOOKINGS: '/bookings',
  PAYMENTS: '/payments',
  REVIEWS: '/reviews',
  TOURNAMENTS: '/tournaments',
  MESSAGES: '/messages',
  PROMOTIONS: '/promotions',
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  DEFAULT_PAGE: 1,
};
