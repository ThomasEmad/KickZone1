// PlayerProfileSimple.test.tsx - Simple Test Suite for Player Profile

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import PlayerProfileSimple from './PlayerProfileSimple';

// Mock AuthContext
const mockAuthContext = {
  user: {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    user_type: 'player'
  },
  isAuthenticated: true,
  login: jest.fn(),
  logout: jest.fn(),
  loading: false
};

// Mock fetch
global.fetch = jest.fn();

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MemoryRouter>
    <AuthProvider value={mockAuthContext as any}>
      {children}
    </AuthProvider>
  </MemoryRouter>
);

const mockStats = {
  total_matches: 25,
  wins: 18,
  losses: 4,
  draws: 3,
  win_rate: 72.0,
  goals_scored: 32,
  assists: 8,
  skill_level: 75,
  current_rank: 'Advanced'
};

describe('PlayerProfileSimple Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  test('renders player name and username correctly', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('@testuser')).toBeInTheDocument();
    });
  });

  test('displays skill level and rank', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Advanced')).toBeInTheDocument();
      expect(screen.getByText('75/100')).toBeInTheDocument();
    });
  });

  test('shows key statistics in cards', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Total Matches')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('Win Rate')).toBeInTheDocument();
      expect(screen.getByText('72.0%')).toBeInTheDocument();
      expect(screen.getByText('Goals Scored')).toBeInTheDocument();
      expect(screen.getByText('32')).toBeInTheDocument();
      expect(screen.getByText('Assists')).toBeInTheDocument();
      expect(screen.getByText('8')).toBeInTheDocument();
    });
  });

  test('displays match results breakdown', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Wins')).toBeInTheDocument();
      expect(screen.getByText('18')).toBeInTheDocument();
      expect(screen.getByText('Losses')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('Draws')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });
  });

  test('shows performance summary with calculated averages', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Performance Summary')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument(); // total matches
      expect(screen.getByText('72.0%')).toBeInTheDocument(); // win rate
      expect(screen.getByText('1.3')).toBeInTheDocument(); // goals per match
      expect(screen.getByText('0.3')).toBeInTheDocument(); // assists per match
    });
  });

  test('handles loading state with skeleton', () => {
    (fetch as jest.Mock).mockImplementation(() => 
      new Promise(() => {}) // Never resolves to simulate loading
    );

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    // Check for skeleton elements
    expect(screen.getByText('Test User')).not.toBeInTheDocument();
    expect(document.querySelector('.skeleton')).toBeInTheDocument();
  });

  test('displays error message when user is not authenticated', () => {
    const unauthenticatedContext = {
      ...mockAuthContext,
      isAuthenticated: false
    };

    render(
      <AuthProvider value={unauthenticatedContext as any}>
        <PlayerProfileSimple />
      </AuthProvider>
    );

    expect(screen.getByText('Please log in to view your player profile.')).toBeInTheDocument();
  });

  test('handles API error gracefully', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Server error' })
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Failed to load player statistics')).toBeInTheDocument();
    });
  });

  test('handles empty statistics correctly', async () => {
    const emptyStats = {
      total_matches: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      win_rate: 0,
      goals_scored: 0,
      assists: 0,
      skill_level: 1,
      current_rank: 'Rookie'
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => emptyStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Start playing matches to see your performance statistics!')).toBeInTheDocument();
      expect(screen.getByText('Rookie')).toBeInTheDocument();
    });
  });

  test('calculates correct averages for goals and assists', async () => {
    const statsWithDecimals = {
      ...mockStats,
      goals_scored: 7,
      assists: 3,
      total_matches: 5
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => statsWithDecimals
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('1.4')).toBeInTheDocument(); // 7/5 = 1.4 goals per match
      expect(screen.getByText('0.6')).toBeInTheDocument(); // 3/5 = 0.6 assists per match
    });
  });

  test('has proper accessibility structure', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      const mainElement = screen.getByRole('main');
      expect(mainElement).toBeInTheDocument();
      
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent('Test User - Player Profile');
    });
  });

  test('applies correct CSS classes for responsive design', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    await waitFor(() => {
      const profileContainer = screen.getByRole('main');
      expect(profileContainer).toHaveClass('profile-container');
      
      const profileHeader = document.querySelector('.profile-header');
      expect(profileHeader).toBeInTheDocument();
      
      const statsGrid = document.querySelector('.stats-grid');
      expect(statsGrid).toBeInTheDocument();
    });
  });
});

// Integration Test
describe('PlayerProfileSimple Integration', () => {
  test('complete user flow from loading to displaying stats', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockStats
    });

    render(<PlayerProfileSimple />, { wrapper: TestWrapper });

    // Initially shows loading
    expect(document.querySelector('.skeleton')).toBeInTheDocument();

    // After data loads, shows stats
    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('Advanced')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('72.0%')).toBeInTheDocument();
    });

    // Skeleton should be gone
    expect(document.querySelector('.skeleton')).not.toBeInTheDocument();
  });
});