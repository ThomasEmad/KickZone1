import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import { Helmet } from 'react-helmet';
import 'react-image-crop/dist/ReactCrop.css';
import '../styles/pages/PlayerProfile.css';

interface PlayerStats {
  total_matches: number;
  wins: number;
  losses: number;
  draws: number;
  win_rate: number;
  goals_scored: number;
  goals_conceded: number;
  goals_per_match: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  skill_level: number;
  current_rank: string;
}

interface ProfileData {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  profile_image_url: string | null;
  skill_level: number;
  current_rank: string;
  total_matches: number;
  wins: number;
  losses: number;
  draws: number;
  goals_scored: number;
  goals_conceded: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  bio: string;
  date_of_birth: string;
  preferred_position: string;
  preferred_foot: string;
  social_twitter: string;
  social_instagram: string;
  social_linkedin: string;
  user_type: string;
  win_rate: number;
  goals_per_match: number;
}

interface FormData {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  bio: string;
  date_of_birth: string;
  preferred_position: string;
  preferred_foot: string;
  social_twitter: string;
  social_instagram: string;
  social_linkedin: string;
}

type NativeFormData = FormData;

const PlayerProfile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'settings'>('overview');
  const [editMode, setEditMode] = useState(false);
  const [skillLevelUpdating, setSkillLevelUpdating] = useState(false);
  
  // Image upload states
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [showCropModal, setShowCropModal] = useState(false);
  
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [formData, setFormData] = useState<FormData>({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    bio: '',
    date_of_birth: '',
    preferred_position: '',
    preferred_foot: '',
    social_twitter: '',
    social_instagram: '',
    social_linkedin: ''
  });

  // Fetch profile data
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/profile/me/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setFormData({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
          phone_number: data.phone_number || '',
          bio: data.bio || '',
          date_of_birth: data.date_of_birth || '',
          preferred_position: data.preferred_position || '',
          preferred_foot: data.preferred_foot || 'right',
          social_twitter: data.social_twitter || '',
          social_instagram: data.social_instagram || '',
          social_linkedin: data.social_linkedin || ''
        });
      }
    } catch (err) {
      setError('Failed to fetch profile data');
    }
  };

  // Fetch player stats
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
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
      fetchStats();
    }
    setLoading(false);
  }, [isAuthenticated]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profile/update_profile/', {
        method: 'PUT',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setSuccess('Profile updated successfully!');
        setEditMode(false);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update profile');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Handle image upload with dropzone
  const onDrop = React.useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: false
  });

  // Handle image cropping and upload
  const handleImageCrop = async () => {
    if (!completedCrop || !imageRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scaleX = imageRef.current.naturalWidth / imageRef.current.width;
    const scaleY = imageRef.current.naturalHeight / imageRef.current.height;
    
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;

    ctx.drawImage(
      imageRef.current,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );

    // Convert to blob and upload
    canvas.toBlob(async (blob) => {
      if (blob) {
        const imageFormData = new (window as any).FormData();
        imageFormData.append('profile_image', blob, 'profile-image.jpg');
        
        await uploadImage(imageFormData);
      }
    }, 'image/jpeg', 0.9);
  };

  // Upload image to server
  const uploadImage = async (imageFormData: any) => {
    setUploadingImage(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profile/upload_image/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`
        },
        body: imageFormData
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setSuccess('Profile image updated successfully!');
        setShowCropModal(false);
        setSelectedImage(null);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to upload image');
      }
    } catch (err) {
      setError('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  // Update skill level
  const updateSkillLevel = async (newLevel: number) => {
    setSkillLevelUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profile/update_skill_level/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ skill_level: newLevel })
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        fetchStats();
      }
    } catch (err) {
      setError('Failed to update skill level');
    } finally {
      setSkillLevelUpdating(false);
    }
  };

  // Social sharing functionality
  const handleSocialShare = (platform: string) => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Check out my KickZone player profile!`);
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`
    };

    window.open(shareUrls[platform as keyof typeof shareUrls], '_blank', 'width=600,height=400');
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page" role="main">
        <div className="container">
          <div className="error-message" role="alert">
            <p>You need to be logged in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !profile) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="player-profile" role="main">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>{profile ? `${profile.first_name} ${profile.last_name} - Player Profile | KickZone` : 'Player Profile | KickZone'}</title>
        <meta name="description" content={profile?.bio || `Player profile for ${profile?.username || 'KickZone player'}`} />
        <meta property="og:title" content={profile ? `${profile.first_name} ${profile.last_name} - Player Profile` : 'Player Profile'} />
        <meta property="og:description" content={profile?.bio || 'View my player profile on KickZone'} />
        <meta property="og:image" content={profile?.profile_image_url || '/default-avatar.png'} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="container">
        {/* Profile Header */}
        <motion.div 
          className="profile-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="profile-image-section">
            <div className="profile-image-container">
              {profile?.profile_image_url ? (
                <img 
                  src={profile.profile_image_url} 
                  alt={`${profile.first_name} ${profile.last_name}'s profile`}
                  className="profile-image"
                />
              ) : (
                <div className="profile-image-placeholder">
                  <span>{profile?.first_name?.[0]}{profile?.last_name?.[0]}</span>
                </div>
              )}
              
              {/* Image Upload Dropzone */}
              <div 
                {...getRootProps()} 
                className={`image-upload-zone ${isDragActive ? 'active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Upload profile image"
              >
                <input {...getInputProps()} />
                <svg className="upload-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>Click or drag to upload</span>
              </div>
            </div>
          </div>

          <div className="profile-info-section">
            <div className="profile-header-content">
              <h1 className="profile-name">
                {profile?.first_name} {profile?.last_name}
                <span className="username">@{profile?.username}</span>
              </h1>
              
              <div className="profile-badges">
                <motion.span 
                  className="rank-badge"
                  whileHover={{ scale: 1.05 }}
                  aria-label={`Current rank: ${profile?.current_rank}`}
                >
                  {profile?.current_rank}
                </motion.span>
                <span className="user-type-badge">{profile?.user_type}</span>
              </div>

              {/* Skill Level Progress Bar */}
              <div className="skill-level-section">
                <div className="skill-level-header">
                  <h3>Skill Level</h3>
                  <span className="skill-level-value">{profile?.skill_level}/100</span>
                </div>
                <div className="skill-progress-container">
                  <motion.div 
                    className="skill-progress-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${profile?.skill_level || 0}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    aria-label={`Skill level: ${profile?.skill_level} out of 100`}
                  >
                    <div className="progress-glow"></div>
                  </motion.div>
                  <div className="progress-percentage">{profile?.skill_level}%</div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={profile?.skill_level || 1}
                  onChange={(e) => updateSkillLevel(parseInt(e.target.value))}
                  className="skill-level-slider"
                  disabled={skillLevelUpdating}
                  aria-label="Adjust skill level"
                />
              </div>

              <p className="profile-bio">{profile?.bio}</p>
            </div>

            {/* Social Share Buttons */}
            <div className="social-share-section">
              <h4>Share Profile</h4>
              <div className="social-share-buttons">
                <button
                  onClick={() => handleSocialShare('twitter')}
                  className="share-button twitter"
                  aria-label="Share on Twitter"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
                  </svg>
                </button>
                <button
                  onClick={() => handleSocialShare('facebook')}
                  className="share-button facebook"
                  aria-label="Share on Facebook"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
                  </svg>
                </button>
                <button
                  onClick={() => handleSocialShare('linkedin')}
                  className="share-button linkedin"
                  aria-label="Share on LinkedIn"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/>
                    <circle cx="4" cy="4" r="2"/>
                  </svg>
                </button>
                <button
                  onClick={() => handleSocialShare('whatsapp')}
                  className="share-button whatsapp"
                  aria-label="Share on WhatsApp"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="profile-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'stats'}
            className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            Statistics
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <OverviewTab profile={profile} stats={stats} />
            </motion.div>
          )}

          {activeTab === 'stats' && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <StatsTab stats={stats} />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="tab-content"
            >
              <SettingsTab 
                formData={formData}
                handleInputChange={handleInputChange}
                handleSubmit={handleSubmit}
                editMode={editMode}
                setEditMode={setEditMode}
                loading={loading}
                error={error}
                success={success}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Image Crop Modal */}
      <AnimatePresence>
        {showCropModal && selectedImage && (
          <motion.div
            className="crop-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-labelledby="crop-modal-title"
          >
            <div className="crop-modal-content">
              <h3 id="crop-modal-title">Crop Profile Image</h3>
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={1}
                circularCrop
              >
                <img
                  ref={imageRef}
                  src={selectedImage}
                  alt="Crop preview"
                  className="crop-image"
                />
              </ReactCrop>
              <canvas ref={canvasRef} className="crop-canvas" />
              <div className="crop-actions">
                <button
                  onClick={() => setShowCropModal(false)}
                  className="cancel-button"
                  disabled={uploadingImage}
                >
                  Cancel
                </button>
                <button
                  onClick={handleImageCrop}
                  className="confirm-button"
                  disabled={uploadingImage || !completedCrop}
                >
                  {uploadingImage ? 'Uploading...' : 'Save Image'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper Components
const ProfileSkeleton: React.FC = () => (
  <div className="profile-page" role="main">
    <div className="container">
      <div className="profile-header">
        <div className="profile-image-section">
          <div className="profile-image-skeleton"></div>
        </div>
        <div className="profile-info-section">
          <div className="profile-header-content">
            <div className="profile-name-skeleton"></div>
            <div className="profile-badges-skeleton"></div>
            <div className="skill-level-skeleton"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const OverviewTab: React.FC<{ profile: ProfileData | null; stats: PlayerStats | null }> = ({ profile, stats }) => (
  <div className="overview-tab">
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Matches</h3>
        <div className="stat-value">{stats?.total_matches || 0}</div>
      </div>
      <div className="stat-card">
        <h3>Win Rate</h3>
        <div className="stat-value">{stats?.win_rate.toFixed(1) || 0}%</div>
      </div>
      <div className="stat-card">
        <h3>Goals Scored</h3>
        <div className="stat-value">{stats?.goals_scored || 0}</div>
      </div>
      <div className="stat-card">
        <h3>Assists</h3>
        <div className="stat-value">{stats?.assists || 0}</div>
      </div>
    </div>
    
    {profile?.preferred_position && (
      <div className="profile-details">
        <h3>Player Information</h3>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Preferred Position:</span>
            <span className="detail-value">{profile.preferred_position}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Preferred Foot:</span>
            <span className="detail-value">{profile.preferred_foot}</span>
          </div>
          {profile.date_of_birth && (
            <div className="detail-item">
              <span className="detail-label">Date of Birth:</span>
              <span className="detail-value">{new Date(profile.date_of_birth).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);

const StatsTab: React.FC<{ stats: PlayerStats | null }> = ({ stats }) => (
  <div className="stats-tab">
    <div className="detailed-stats-grid">
      <div className="stat-category">
        <h3>Match Results</h3>
        <div className="stat-row">
          <span>Total Matches:</span>
          <span>{stats?.total_matches || 0}</span>
        </div>
        <div className="stat-row">
          <span>Wins:</span>
          <span className="stat-wins">{stats?.wins || 0}</span>
        </div>
        <div className="stat-row">
          <span>Losses:</span>
          <span className="stat-losses">{stats?.losses || 0}</span>
        </div>
        <div className="stat-row">
          <span>Draws:</span>
          <span className="stat-draws">{stats?.draws || 0}</span>
        </div>
        <div className="stat-row">
          <span>Win Rate:</span>
          <span className="stat-winrate">{stats?.win_rate.toFixed(1) || 0}%</span>
        </div>
      </div>

      <div className="stat-category">
        <h3>Goals & Assists</h3>
        <div className="stat-row">
          <span>Goals Scored:</span>
          <span className="stat-goals">{stats?.goals_scored || 0}</span>
        </div>
        <div className="stat-row">
          <span>Goals Conceded:</span>
          <span>{stats?.goals_conceded || 0}</span>
        </div>
        <div className="stat-row">
          <span>Assists:</span>
          <span className="stat-assists">{stats?.assists || 0}</span>
        </div>
        <div className="stat-row">
          <span>Goals per Match:</span>
          <span>{stats?.goals_per_match.toFixed(2) || 0}</span>
        </div>
      </div>

      <div className="stat-category">
        <h3>Discipline</h3>
        <div className="stat-row">
          <span>Yellow Cards:</span>
          <span className="stat-yellow">{stats?.yellow_cards || 0}</span>
        </div>
        <div className="stat-row">
          <span>Red Cards:</span>
          <span className="stat-red">{stats?.red_cards || 0}</span>
        </div>
      </div>

      <div className="stat-category">
        <h3>Player Rating</h3>
        <div className="skill-level-display">
          <div className="current-skill">{stats?.skill_level || 0}</div>
          <div className="skill-max">/ 100</div>
        </div>
        <div className="current-rank">Current Rank: {stats?.current_rank}</div>
      </div>
    </div>
  </div>
);

const SettingsTab: React.FC<{
  formData: FormData;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  editMode: boolean;
  setEditMode: (mode: boolean) => void;
  loading: boolean;
  error: string;
  success: string;
}> = ({ formData, handleInputChange, handleSubmit, editMode, setEditMode, loading, error, success }) => (
  <div className="settings-tab">
    <div className="settings-header">
      <h3>Profile Settings</h3>
      <button
        onClick={() => setEditMode(!editMode)}
        className="edit-button"
        disabled={loading}
      >
        {editMode ? 'Cancel' : 'Edit Profile'}
      </button>
    </div>

    {error && <div className="error-message" role="alert">{error}</div>}
    {success && <div className="success-message" role="alert">{success}</div>}

    <form onSubmit={handleSubmit} className="settings-form">
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="first_name">First Name</label>
          <input
            type="text"
            id="first_name"
            name="first_name"
            value={formData.first_name}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="last_name">Last Name</label>
          <input
            type="text"
            id="last_name"
            name="last_name"
            value={formData.last_name}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone_number">Phone Number</label>
          <input
            type="tel"
            id="phone_number"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleInputChange}
            disabled={!editMode || loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="date_of_birth">Date of Birth</label>
          <input
            type="date"
            id="date_of_birth"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleInputChange}
            disabled={!editMode || loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="preferred_position">Preferred Position</label>
          <select
            id="preferred_position"
            name="preferred_position"
            value={formData.preferred_position}
            onChange={handleInputChange}
            disabled={!editMode || loading}
          >
            <option value="">Select Position</option>
            <option value="Goalkeeper">Goalkeeper</option>
            <option value="Defender">Defender</option>
            <option value="Midfielder">Midfielder</option>
            <option value="Forward">Forward</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="preferred_foot">Preferred Foot</label>
          <select
            id="preferred_foot"
            name="preferred_foot"
            value={formData.preferred_foot}
            onChange={handleInputChange}
            disabled={!editMode || loading}
          >
            <option value="right">Right</option>
            <option value="left">Left</option>
            <option value="both">Both</option>
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            name="bio"
            value={formData.bio}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            rows={4}
            placeholder="Tell us about yourself..."
          />
        </div>

        <div className="form-group full-width">
          <h4>Social Links</h4>
        </div>

        <div className="form-group">
          <label htmlFor="social_twitter">Twitter</label>
          <input
            type="url"
            id="social_twitter"
            name="social_twitter"
            value={formData.social_twitter}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            placeholder="https://twitter.com/username"
          />
        </div>

        <div className="form-group">
          <label htmlFor="social_instagram">Instagram</label>
          <input
            type="url"
            id="social_instagram"
            name="social_instagram"
            value={formData.social_instagram}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            placeholder="https://instagram.com/username"
          />
        </div>

        <div className="form-group">
          <label htmlFor="social_linkedin">LinkedIn</label>
          <input
            type="url"
            id="social_linkedin"
            name="social_linkedin"
            value={formData.social_linkedin}
            onChange={handleInputChange}
            disabled={!editMode || loading}
            placeholder="https://linkedin.com/in/username"
          />
        </div>
      </div>

      {editMode && (
        <div className="form-actions">
          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </div>
      )}
    </form>
  </div>
);

export default PlayerProfile;