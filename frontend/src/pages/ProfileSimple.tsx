import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/pages/ProfileSimple.css';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  profile_image: string | null;
  Position: string;
  Skill_Level: number;
  reserved_hours: number;
  user_type: string;
}

const ProfileSimple: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isAuthenticated && user) {
      setProfile(user as UserProfile);
    }
    setLoading(false);
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return (
      <div className="profile-container">
        <div className="error-message">
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="error-message">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container" role="main">
      <div className="sr-only">
        <h1>{profile?.first_name} {profile?.last_name} - Profile</h1>
        <p>View basic profile information</p>
      </div>

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {profile?.profile_image ? (
            <img 
              src={profile.profile_image} 
              alt={`${profile.first_name} ${profile.last_name}'s profile`}
              className="avatar-image"
            />
          ) : (
            <span className="avatar-placeholder">
              {profile?.first_name?.[0]}{profile?.last_name?.[0]}
            </span>
          )}
        </div>

        <div className="profile-info">
          <h1 className="player-name">
            {profile?.first_name} {profile?.last_name}
            <span className="username">@{profile?.username}</span>
          </h1>
          
          <div className="profile-badges">
            <span className="user-type-badge">{profile?.user_type}</span>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="profile-details">
        <h2>Profile Information</h2>
        
        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{profile?.email}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Phone:</span>
            <span className="detail-value">{profile?.phone_number || 'Not provided'}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Position:</span>
            <span className="detail-value">{profile?.Position || 'Not specified'}</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Skill Level:</span>
            <span className="detail-value">{profile?.Skill_Level || 0}/100</span>
          </div>
          
          <div className="detail-item">
            <span className="detail-label">Reserved Hours:</span>
            <span className="detail-value">{profile?.reserved_hours || 0} hours</span>
          </div>
        </div>
      </div>

      {/* Skill Level Display */}
      <div className="skill-section">
        <h3>Current Skill Level</h3>
        <div className="skill-display">
          <div className="skill-value">{profile?.Skill_Level || 0}</div>
          <div className="skill-max">/ 100</div>
        </div>
        <div className="skill-bar">
          <div 
            className="skill-progress" 
            style={{ width: `${profile?.Skill_Level || 0}%` }}
          />
        </div>
      </div>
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
          <div className="user-type-badge skeleton" />
        </div>
      </div>
    </div>
    
    <div className="profile-details">
      <div className="details-title skeleton" />
      <div className="details-grid">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="detail-item">
            <div className="detail-label skeleton" />
            <div className="detail-value skeleton" />
          </div>
        ))}
      </div>
    </div>
    
    <div className="skill-section">
      <div className="skill-title skeleton" />
      <div className="skill-display">
        <div className="skill-value skeleton" />
        <div className="skill-max skeleton" />
      </div>
      <div className="skill-bar skeleton" />
    </div>
  </div>
);

export default ProfileSimple;