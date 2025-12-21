import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import '../styles/pages/Profile.css';

const Profile = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    Position: '',
    Skill_Level: 50
  });
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState('');
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone_number: user.phone_number || '',
        Position: user.Position || '',
        Skill_Level: user.Skill_Level || 50
      });
      if (user.profile_image) {
        setProfileImagePreview(user.profile_image);
      }
    }
  }, [isAuthenticated, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'Skill_Level' ? parseInt(value, 10) || 50 : value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setProfileImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRefreshUserData = async () => {
    setRefreshing(true);
    try {
      console.log('🔄 Manually refreshing user data...');
      const profileResult = await authService.getProfile();
      if (profileResult.success && profileResult.user) {
        updateUser(profileResult.user);
        setSuccess('Profile data refreshed successfully!');
        setTimeout(() => setSuccess(''), 3000);
        console.log('✅ User data refreshed, reserved_hours:', profileResult.user.reserved_hours);
      } else {
        setError('Failed to refresh profile data');
      }
    } catch (err) {
      console.error('Refresh error:', err);
      setError('Failed to refresh profile data');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate skill level before submission
      if (formData.Skill_Level < 1 || formData.Skill_Level > 100) {
        setError('Skill Level must be between 1 and 100');
        setLoading(false);
        return;
      }

      // Create FormData for file upload
      const formDataToSend = new FormData();
      
      // Add text fields with proper data types
      Object.keys(formData).forEach(key => {
        const value = formData[key];
        // Ensure Skill_Level is sent as string for FormData compatibility
        const formValue = key === 'Skill_Level' ? value.toString() : value;
        formDataToSend.append(key, formValue);
        console.log(`Adding to FormData: ${key} = ${formValue} (type: ${typeof formValue})`);
      });
      
      // Add profile image if selected
      if (profileImage) {
        formDataToSend.append('profile_image', profileImage);
        console.log('Adding profile image:', profileImage.name);
      }

      console.log('Final FormData entries:');
      for (let [key, value] of formDataToSend.entries()) {
        console.log(`${key}: ${value} (type: ${typeof value})`);
      }

      const result = await authService.updateProfile(formDataToSend);
      console.log('Profile update result:', result);
      
      if (result.success) {
        setSuccess('Profile updated successfully!');
        // Clear the success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
        
        // Update AuthContext with the returned user data
        if (result.user) {
          updateUser(result.user);
        }
        
        // Force refresh user data from server to get updated reserved_hours
        try {
          console.log('🔄 Refreshing user data to get updated reserved hours...');
          const profileResult = await authService.getProfile();
          if (profileResult.success && profileResult.user) {
            updateUser(profileResult.user);
            console.log('✅ User data refreshed, reserved_hours:', profileResult.user.reserved_hours);
          }
        } catch (refreshError) {
          console.warn('⚠️ Failed to refresh user data:', refreshError);
        }
      } else {
        setError(result.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="error-message">
            <p>You need to be logged in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <h1>My Profile</h1>
        
        <div className="profile-content">
          <div className="profile-form">
            <h2>Personal Information</h2>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <form onSubmit={handleSubmit}>
              {/* Profile Image Section */}
              <div className="profile-image-section">
                <label>Profile Image</label>
                <div className="profile-image-container">
                  {profileImagePreview ? (
                    <div className="image-preview">
                      <img 
                        src={profileImagePreview} 
                        alt="Profile Preview" 
                        className="profile-image-preview"
                      />
                      <button 
                        type="button" 
                        className="remove-image-btn"
                        onClick={removeImage}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="profile-image-placeholder">
                      <span>📷</span>
                      <span>Click to upload image</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="profile_image"
                    name="profile_image"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="upload-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {profileImagePreview ? 'Change Image' : 'Upload Image'}
                  </button>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="first_name">First Name</label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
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
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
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
                  onChange={handleChange}
                />
              </div>
              
              {/* Player-specific fields */}
              {user?.user_type === 'player' && (
                <>
                  <div className="form-group">
                    <label htmlFor="Position">Position</label>
                    <select
                      id="Position"
                      name="Position"
                      value={formData.Position}
                      onChange={handleChange}
                    >
                      <option value="">Select Position</option>
                      <option value="Goalkeeper">Goalkeeper</option>
                      <option value="Defender">Defender</option>
                      <option value="Midfielder">Midfielder</option>
                      <option value="Forward">Forward</option>
                      <option value="Winger">Winger</option>
                      <option value="Striker">Striker</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="Skill_Level">Skill Level: {formData.Skill_Level}</label>
                    <input
                      type="range"
                      id="Skill_Level"
                      name="Skill_Level"
                      min="1"
                      max="100"
                      value={formData.Skill_Level}
                      onChange={handleChange}
                    />
                    <div className="skill-level-labels">
                      <span>Beginner</span>
                      <span>Professional</span>
                    </div>
                  </div>
                </>
              )}
              
              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Profile'}
              </button>
            </form>
          </div>
          
          <div className="profile-info">
            <h2>Account Information</h2>
            <div className="info-item">
              <span className="info-label">Username:</span>
              <span className="info-value">{user.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Account Type:</span>
              <span className="info-value">{user.user_type}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Member Since:</span>
              <span className="info-value">{new Date(user.date_joined).toDateString()}</span>
            </div>
            
            {/* Player-specific info */}
            {user?.user_type === 'player' && (
              <>
                {user.Position && (
                  <div className="info-item">
                    <span className="info-label">Position:</span>
                    <span className="info-value">{user.Position}</span>
                  </div>
                )}
                <div className="info-item">
                  <span className="info-label">Skill Level:</span>
                  <span className="info-value">{user.Skill_Level}/100</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Reserved Hours:</span>
                  <div className="reserved-hours-container">
                    <span className="info-value">{user.reserved_hours || 0} hours</span>
                    <button 
                      type="button"
                      className="refresh-btn"
                      onClick={handleRefreshUserData}
                      disabled={refreshing}
                      title="Refresh to get latest reserved hours"
                    >
                      {refreshing ? '🔄' : '↻'}
                    </button>
                  </div>
                </div>
              </>
            )}
            
            {/* Online status */}
            {user.is_online && (
              <div className="info-item">
                <span className="info-label">Status:</span>
                <span className="info-value online-status">🟢 Online</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
