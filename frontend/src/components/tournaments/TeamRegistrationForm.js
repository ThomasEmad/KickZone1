import React, { useState } from 'react';
import { tournamentService } from '../../services/tournamentService';
import '../../styles/components/TeamRegistrationForm.css';

const TeamRegistrationForm = ({ tournamentId, onRegistrationSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    contact_email: '',
    contact_phone: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    
    try {
      const result = await tournamentService.registerTeam(tournamentId, formData);
      if (result.success) {
        if (onRegistrationSuccess) {
          setSubmitting(true);
          onRegistrationSuccess(result.data);
        }
      } else {
        setError(result.error || 'Failed to register team');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="team-registration-form">
      <h2>Register Your Team</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Team Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="contact_email">Contact Email</label>
          <input
            type="email"
            id="contact_email"
            name="contact_email"
            value={formData.contact_email}
            onChange={handleChange}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="contact_phone">Contact Phone</label>
          <input
            type="tel"
            id="contact_phone"
            name="contact_phone"
            value={formData.contact_phone}
            onChange={handleChange}
          />
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Registering...' : 'Register Team'}
        </button>
      </form>
    </div>
  );
};

export default TeamRegistrationForm;
