// PlayerProfile.test.tsx - Comprehensive Test Suite

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import PlayerProfile from './PlayerProfile';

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

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>
  },
  AnimatePresence: ({ children }: any) => children
}));

// Mock react-dropzone
jest.mock('react-dropzone', () => ({
  useDropzone: () => ({
    getRootProps: () => ({
      onClick: jest.fn(),
      onDrop: jest.fn(),
      'data-testid': 'dropzone'
    }),
    getInputProps: () => ({
      'data-testid': 'file-input'
    }),
    isDragActive: false
  })
}));

// Mock react-image-crop
jest.mock('react-image-crop', () => ({
  ReactCrop: ({ children, ...props }: any) => <div {...props}>{children}</div>
}));

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MemoryRouter>
    <AuthProvider value={mockAuthContext as any}>
      {children}
    </AuthProvider>
  </MemoryRouter>
);

const mockProfileData = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  first_name: 'Test',
  last_name: 'User',
  phone_number: '+1234567890',
  profile_image_url: null,
  skill_level: 75,
  current_rank: 'Advanced',
  total_matches: 25,
  wins: 18,
  losses: 4,
  draws: 3,
  goals_scored: 32,
  goals_conceded: 15,
  assists: 8,
  yellow_cards: 2,
  red_cards: 0,
  bio: 'Passionate football player with 5 years of experience',
  date_of_birth: '1995-05-15',
  preferred_position: 'Midfielder',
  preferred_foot: 'right',
  social_twitter: 'https://twitter.com/testuser',
  social_instagram: 'https://instagram.com/testuser',
  social_linkedin: 'https://linkedin.com/in/testuser',
  user_type: 'player',
  win_rate: 72.0,
  goals_per_match: 1.28
};

const mockStats = {
  total_matches: 25,
  wins: 18,
  losses: 4,
  draws: 3,
  win_rate: 72.0,
  goals_scored: 32,
  goals_conceded: 15,
  goals_per_match: 1.28,
  assists: 8,
  yellow_cards: 2,
  red_cards: 0,
  skill_level: 75,
  current_rank: 'Advanced'
};

describe('PlayerProfile Component', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  test('renders profile header with user information', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('@testuser')).toBeInTheDocument();
    });

    expect(screen.getByText('Advanced')).toBeInTheDocument();
    expect(screen.getByText('player')).toBeInTheDocument();
  });

  test('displays skill level progress bar with correct percentage', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('75/100')).toBeInTheDocument();
    });

    const skillBar = screen.getByLabelText(/skill level: 75 out of 100/i);
    expect(skillBar).toBeInTheDocument();
  });

  test('shows skeleton loading when data is being fetched', () => {
    (fetch as jest.Mock).mockImplementation(() => 
      new Promise(() => {}) // Never resolves to simulate loading
    );

    render(<PlayerProfile />, { wrapper: TestWrapper });

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByText('You need to be logged in to view your profile.')).not.toBeInTheDocument();
  });

  test('displays error message when user is not authenticated', () => {
    const unauthenticatedContext = {
      ...mockAuthContext,
      isAuthenticated: false
    };

    render(
      <AuthProvider value={unauthenticatedContext as any}>
        <PlayerProfile />
      </AuthProvider>
    );

    expect(screen.getByText('You need to be logged in to view your profile.')).toBeInTheDocument();
  });

  test('allows tab switching between overview, stats, and settings', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Test initial tab (overview)
    expect(screen.getByText('Total Matches')).toBeInTheDocument();

    // Switch to stats tab
    fireEvent.click(screen.getByText('Statistics'));
    await waitFor(() => {
      expect(screen.getByText('Match Results')).toBeInTheDocument();
    });

    // Switch to settings tab
    fireEvent.click(screen.getByText('Settings'));
    await waitFor(() => {
      expect(screen.getByText('Profile Settings')).toBeInTheDocument();
    });
  });

  test('enables edit mode in settings tab', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to settings tab
    fireEvent.click(screen.getByText('Settings'));

    // Click edit button
    fireEvent.click(screen.getByText('Edit Profile'));

    expect(screen.getByDisplayValue('Test')).toBeInTheDocument();
    expect(screen.getByDisplayValue('User')).toBeInTheDocument();
    expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
  });

  test('handles form input changes in edit mode', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to settings tab and enable edit mode
    fireEvent.click(screen.getByText('Settings'));
    fireEvent.click(screen.getByText('Edit Profile'));

    // Change first name
    const firstNameInput = screen.getByDisplayValue('Test');
    fireEvent.change(firstNameInput, { target: { value: 'John' } });

    expect(firstNameInput).toHaveValue('John');
  });

  test('handles profile update submission', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockProfileData, first_name: 'John' })
      });

    const user = userEvent.setup();

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to settings tab and enable edit mode
    fireEvent.click(screen.getByText('Settings'));
    fireEvent.click(screen.getByText('Edit Profile'));

    // Change first name
    const firstNameInput = screen.getByDisplayValue('Test');
    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'John');

    // Submit form
    fireEvent.click(screen.getByText('Update Profile'));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/profile/update_profile/',
        expect.objectContaining({
          method: 'PUT',
          headers: {
            'Authorization': 'Token undefined',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(expect.objectContaining({
            first_name: 'John'
          }))
        })
      );
    });
  });

  test('handles skill level updates', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockProfileData, skill_level: 80 })
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Find and interact with skill level slider
    const slider = screen.getByLabelText(/adjust skill level/i);
    fireEvent.change(slider, { target: { value: '80' } });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/profile/update_skill_level/',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Authorization': 'Token undefined',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ skill_level: 80 })
        })
      );
    });
  });

  test('handles social sharing functionality', async () => {
    // Mock window.open
    const mockOpen = jest.fn();
    window.open = mockOpen;

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Test Twitter share
    const twitterButton = screen.getByLabelText(/share on twitter/i);
    fireEvent.click(twitterButton);

    await waitFor(() => {
      expect(mockOpen).toHaveBeenCalledWith(
        expect.stringContaining('twitter.com'),
        '_blank',
        'width=600,height=400'
      );
    });

    // Test WhatsApp share
    const whatsappButton = screen.getByLabelText(/share on whatsapp/i);
    fireEvent.click(whatsappButton);

    await waitFor(() => {
      expect(mockOpen).toHaveBeenCalledWith(
        expect.stringContaining('wa.me'),
        '_blank',
        'width=600,height=400'
      );
    });
  });

  test('displays statistics correctly in stats tab', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to stats tab
    fireEvent.click(screen.getByText('Statistics'));

    await waitFor(() => {
      expect(screen.getByText('Match Results')).toBeInTheDocument();
      expect(screen.getByText('Total Matches:')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('Wins:')).toBeInTheDocument();
      expect(screen.getByText('18')).toBeInTheDocument();
      expect(screen.getByText('Goals Scored:')).toBeInTheDocument();
      expect(screen.getByText('32')).toBeInTheDocument();
    });
  });

  test('handles error states gracefully', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Server error' })
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch profile data')).toBeInTheDocument();
    });
  });

  test('displays profile bio when available', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Passionate football player with 5 years of experience')).toBeInTheDocument();
    });
  });

  test('shows placeholder when no profile image is available', async () => {
    const profileWithoutImage = { ...mockProfileData, profile_image_url: null };

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => profileWithoutImage
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('TU')).toBeInTheDocument(); // First letters of Test User
    });
  });

  test('handles responsive design classes', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByRole('main')).toHaveClass('player-profile');
      expect(screen.getByText('Test User').closest('.profile-header')).toBeInTheDocument();
    });
  });

  test('has proper accessibility attributes', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', expect.stringContaining('Player Profile'));
    });

    // Test tab navigation accessibility
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
  });

  test('validates form inputs correctly', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    const user = userEvent.setup();

    render(<PlayerProfile />, { wrapper: TestWrapper });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to settings tab and enable edit mode
    fireEvent.click(screen.getByText('Settings'));
    fireEvent.click(screen.getByText('Edit Profile'));

    // Test email validation
    const emailInput = screen.getByDisplayValue('test@example.com');
    await user.clear(emailInput);
    await user.type(emailInput, 'invalid-email');

    fireEvent.click(screen.getByText('Update Profile'));

    // Should not submit with invalid email
    await waitFor(() => {
      expect(fetch).not.toHaveBeenCalledWith(
        expect.stringContaining('/api/profile/update_profile/'),
        expect.objectContaining({
          method: 'PUT'
        })
      );
    });
  });
});

// Integration Tests
describe('PlayerProfile Integration Tests', () => {
  test('full user flow from loading to updating profile', async () => {
    const user = userEvent.setup();
    
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...mockProfileData, first_name: 'Updated' })
      });

    render(<PlayerProfile />, { wrapper: TestWrapper });

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Switch to settings tab
    fireEvent.click(screen.getByText('Settings'));

    // Enable edit mode
    fireEvent.click(screen.getByText('Edit Profile'));

    // Update first name
    const firstNameInput = screen.getByDisplayValue('Test');
    await user.clear(firstNameInput);
    await user.type(firstNameInput, 'Updated');

    // Submit form
    fireEvent.click(screen.getByText('Update Profile'));

    // Verify update was called
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/profile/update_profile/',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(expect.objectContaining({
            first_name: 'Updated'
          }))
        })
      );
    });

    // Verify success message
    await waitFor(() => {
      expect(screen.getByText('Profile updated successfully!')).toBeInTheDocument();
    });
  });
});

// Performance Tests
describe('PlayerProfile Performance Tests', () => {
  test('does not re-render unnecessarily', async () => {
    const { rerender } = render(<PlayerProfile />, { wrapper: TestWrapper });

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockProfileData
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockStats
      });

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    // Re-render without changing props
    rerender(<PlayerProfile />, { wrapper: TestWrapper });

    // Should not make additional API calls
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});