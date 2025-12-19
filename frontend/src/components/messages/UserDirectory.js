import React, { useState, useEffect, useCallback } from 'react';
import { userService } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/components/UserDirectory.css';

const UserDirectory = ({ 
  onUserSelect, 
  selectedUsers = [], 
  mode = 'single', // 'single' or 'multiple'
  showOnlineOnly = false,
  excludeCurrentUser = true 
}) => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('');
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [error, setError] = useState('');

  // Fetch users from the directory
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      const params = {
        search: searchQuery,
        user_type: userTypeFilter,
        exclude_self: excludeCurrentUser
      };
      
      // Call the user directory API
      const response = await userService.getUserDirectory(params);
      
      if (response.success) {
        const usersData = response.data.users || response.data;
        setUsers(Array.isArray(usersData) ? usersData : []);
        setFilteredUsers(Array.isArray(usersData) ? usersData : []);
      } else {
        setError(response.error || 'Failed to fetch users');
        setUsers([]);
        setFilteredUsers([]);
      }
    } catch (err) {
      console.error('UserDirectory fetch error:', err);
      setError('Failed to connect to server. Please check your internet connection.');
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, userTypeFilter, excludeCurrentUser]);

  // Filter users based on search query and filters
  useEffect(() => {
    let filtered = users;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(user => 
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply user type filter
    if (userTypeFilter) {
      filtered = filtered.filter(user => user.user_type === userTypeFilter);
    }

    // Apply online filter
    if (showOnlineOnly) {
      filtered = filtered.filter(user => onlineUsers.has(user.id));
    }

    setFilteredUsers(filtered);
  }, [users, searchQuery, userTypeFilter, showOnlineOnly, onlineUsers]);

  // Fetch users when filters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUsers();
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [fetchUsers]);

  // Handle user selection
  const handleUserSelect = (selectedUser) => {
    if (mode === 'single') {
      onUserSelect(selectedUser);
    } else {
      // For multiple selection, manage the array of selected users
      const currentSelected = Array.isArray(selectedUsers) ? selectedUsers : [];
      const isSelected = currentSelected.some(u => u && u.id === selectedUser.id);
      
      let newSelection;
      if (isSelected) {
        // Remove user from selection
        newSelection = currentSelected.filter(u => u.id !== selectedUser.id);
      } else {
        // Add user to selection
        newSelection = [...currentSelected, selectedUser];
      }
      
      onUserSelect(newSelection);
    }
  };

  // Check if user is selected
  const isUserSelected = (userId) => {
    if (mode === 'single') {
      return selectedUsers && selectedUsers.id === userId;
    }
    return Array.isArray(selectedUsers) ? selectedUsers.some(u => u && u.id === userId) : false;
  };

  // Get user display name
  const getUserDisplayName = (user) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name} (${user.username})`;
    }
    return user.username;
  };

  // Get user type display
  const getUserTypeDisplay = (userType) => {
    const types = {
      'player': 'Player',
      'owner': 'Pitch Owner',
      'admin': 'Admin'
    };
    return types[userType] || userType;
  };

  // Get online status indicator
  const getOnlineStatus = (user) => {
    if (user.is_online) {
      return <span className="status-indicator online" title="Online"></span>;
    } else if (user.last_seen) {
      const lastSeen = new Date(user.last_seen);
      const now = new Date();
      const diffMinutes = Math.floor((now - lastSeen) / 60000);
      
      if (diffMinutes < 5) {
        return <span className="status-indicator recently-active" title="Recently active"></span>;
      }
    }
    return <span className="status-indicator offline" title="Offline"></span>;
  };

  return (
    <div className="user-directory">
      <div className="directory-header">
        <h3>Select Recipients</h3>
        {mode === 'multiple' && (
          <div className="selection-info">
            {Array.isArray(selectedUsers) && selectedUsers.length > 0 ? (
              <span className="selected-count">{selectedUsers.length} selected</span>
            ) : (
              <span className="selection-hint">Click checkboxes to select multiple users</span>
            )}
          </div>
        )}
        <div className="search-controls">
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <select
            value={userTypeFilter}
            onChange={(e) => setUserTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Types</option>
            <option value="player">Players</option>
            <option value="owner">Pitch Owners</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading users...</div>
      ) : (
        <div className="user-list">
          {mode === 'multiple' && filteredUsers.length > 0 && (
            <div className="multiple-selection-info">
              <p><strong>Group Selection Mode:</strong> Use the checkboxes to select multiple users. You can select as many as you want!</p>
            </div>
          )}
          {filteredUsers.length === 0 ? (
            <div className="no-users">No users found</div>
          ) : (
            filteredUsers.map(userItem => (
              <div
                key={userItem.id}
                className={`user-item ${isUserSelected(userItem.id) ? 'selected' : ''}`}
                onClick={() => handleUserSelect(userItem)}
              >
                <div className="user-info">
                  <div className="user-header">
                    {getOnlineStatus(userItem)}
                    <span className="user-name">{getUserDisplayName(userItem)}</span>
                  </div>
                  <div className="user-details">
                    <span className="user-type">{getUserTypeDisplay(userItem.user_type)}</span>
                    {userItem.email && (
                      <span className="user-email">{userItem.email}</span>
                    )}
                    {userItem.Position && (
                      <span className="user-position">{userItem.Position}</span>
                    )}
                  </div>
                </div>
                {mode === 'multiple' && (
                  <input
                    type="checkbox"
                    checked={isUserSelected(userItem.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleUserSelect(userItem);
                    }}
                    className="user-checkbox"
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default UserDirectory;