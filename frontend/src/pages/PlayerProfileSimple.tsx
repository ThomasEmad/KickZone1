import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import '../styles/pages/PlayerProfileSimple.css';

interface PlayerStats {
  total_matches: number;
  wins: number;
  losses: number;
  draws: number;
  goals_scored: number;
  assists: number;
  win_rate: number;
  skill_level: number;
  current_rank: string;
}

const PlayerProfileSimple: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Fetch player statistics automatically
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/profile/stats/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        setError('Failed to load player statistics');
      }
    } catch (err) {
      setError('Failed to load player statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="profile-container" role="main">
        <div className="error-message">
          <p>Please log in to view your player profile.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <div className="profile-container" role="main">
        <div className="error-message">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container" role="main">
      {/* SEO Meta Tags */}
      <div className="sr-only">
        <h1>{user?.first_name} {user?.last_name} - Player Profile</h1>
        <p>View player statistics and performance data</p>
      </div>

      {/* Profile Header */}
      <motion.div 
        className="profile-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="profile-avatar">
          {user?.first_name && user?.last_name ? (
            <span>{user.first_name[0]}{user.last_name[0]}</span>
          ) : (
            <span>PL</span>
          )}
        </div>

        <div className="profile-info">
          <h1 className="player-name">
            {user?.first_name} {user?.last_name}
            <span className="username">@{user?.username}</span>
          </h1>
          
          <div className="profile-badges">
            <span className="rank-badge">{stats?.current_rank || 'Rookie'}</span>
            <span className="user-type-badge">{user?.user_type}</span>
          </div>

          {/* Simple Skill Level Bar */}
          <div className="skill-section">
            <div className="skill-header">
              <span>Skill Level</span>
              <span className="skill-value">{stats?.skill_level || 0}/100</span>
            </div>
            <div className="skill-bar">
              <motion.div 
                className="skill-progress"
                initial={{ width: 0 }}
                animate={{ width: `${stats?.skill_level || 0}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics Grid */}
      <motion.div 
        className="stats-grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="stat-card">
          <h3>Total Matches</h3>
          <div className="stat-value">{stats?.total_matches || 0}</div>
        </div>

        <div className="stat-card">
          <h3>Win Rate</h3>
          <div className="stat-value">{stats?.win_rate?.toFixed(1) || 0}%</div>
        </div>

        <div className="stat-card">
          <h3>Goals Scored</h3>
          <div className="stat-value">{stats?.goals_scored || 0}</div>
        </div>

        <div className="stat-card">
          <h3>Assists</h3>
          <div className="stat-value">{stats?.assists || 0}</div>
        </div>
      </motion.div>

      {/* Detailed Match Results */}
      <motion.div 
        className="match-results"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2>Match Results</h2>
        <div className="results-grid">
          <div className="result-item">
            <span className="result-label">Wins</span>
            <span className="result-value wins">{stats?.wins || 0}</span>
          </div>
          <div className="result-item">
            <span className="result-label">Losses</span>
            <span className="result-value losses">{stats?.losses || 0}</span>
          </div>
          <div className="result-item">
            <span className="result-label">Draws</span>
            <span className="result-value draws">{stats?.draws || 0}</span>
          </div>
        </div>
      </motion.div>

      {/* Performance Summary */}
      <motion.div 
        className="performance-summary"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <h2>Performance Summary</h2>
        <div className="summary-content">
          <p>
            You have played <strong>{stats?.total_matches || 0}</strong> matches with a 
            <strong> {stats?.win_rate?.toFixed(1) || 0}%</strong> win rate. 
            {stats?.total_matches && stats.total_matches > 0 ? (
              <>
                You scored an average of <strong>{(stats.goals_scored / stats.total_matches).toFixed(1)}</strong> goals per match 
                and provided <strong>{(stats.assists / stats.total_matches).toFixed(1)}</strong> assists per match.
              </>
            ) : (
              'Start playing matches to see your performance statistics!'
            )}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

// Loading Skeleton Component
const ProfileSkeleton: React.FC = () => (
  <div className="profile-container">
    <div className="profile-header">
      <div className="profile-avatar skeleton" />
      <div className="profile-info">
        <div className="player-name skeleton" />
        <div className="profile-badges">
          <div className="rank-badge skeleton" />
          <div className="user-type-badge skeleton" />
        </div>
        <div className="skill-section">
          <div className="skill-header skeleton" />
          <div className="skill-bar skeleton" />
        </div>
      </div>
    </div>
    
    <div className="stats-grid">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="stat-card">
          <div className="stat-title skeleton" />
          <div className="stat-value skeleton" />
        </div>
      ))}
    </div>
    
    <div className="match-results">
      <div className="results-title skeleton" />
      <div className="results-grid">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="result-item">
            <div className="result-label skeleton" />
            <div className="result-value skeleton" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default PlayerProfileSimple;