import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tournamentService } from '../../services/tournamentService';
import { pitchService } from '../../services/pitchService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../common/Loading';
import './TournamentForm.css';

const TournamentForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pitch_id: '',
    date: '',
    start_time: '',
    end_time: '',
    max_teams: '',
    registration_fee: 0,
    registration_deadline: ''
  });
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetchingPitches, setFetchingPitches] = useState(true);

  React.useEffect(() => {
    const fetchPitches = async () => {
      try {
        const result = await pitchService.getPitches();
        if (result.success) {
          setPitches(result.data.results || result.data);
        } else {
          setError(result.error || 'Failed to fetch pitches');
        }
      } catch (err) {
        setError('Failed to fetch pitches. Please try again later.');
      } finally {
        setFetchingPitches(false);
      }
    };

    fetchPitches();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await tournamentService.createTournament(formData);
      if (result.success) {
        navigate(`/tournaments/${result.data.id}`);
      } else {
        setError(result.error || 'Failed to create tournament');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingPitches) {
    return <Loading />;
  }

  return (
    <div className="tournament-form">
      <h2>Create Tournament</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Tournament Name</label>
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
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="pitch_id">Pitch</label>
          <select
            id="pitch_id"
            name="pitch_id"
            value={formData.pitch_id}
            onChange={handleChange}
            required
          >
            <option value="">Select a pitch</option>
            {pitches.map(pitch => (
              <option key={pitch.id} value={pitch.id}>
                {pitch.name} - {pitch.location}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="registration_deadline">Registration Deadline</label>
            <input
              type="date"
              id="registration_deadline"
              name="registration_deadline"
              value={formData.registration_deadline}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="start_time">Start Time</label>
            <input
              type="time"
              id="start_time"
              name="start_time"
              value={formData.start_time}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="end_time">End Time</label>
            <input
              type="time"
              id="end_time"
              name="end_time"
              value={formData.end_time}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="max_teams">Max Teams</label>
            <input
              type="number"
              id="max_teams"
              name="max_teams"
              value={formData.max_teams}
              onChange={handleChange}
              min="2"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="registration_fee">Registration Fee ($)</label>
            <input
              type="number"
              id="registration_fee"
              name="registration_fee"
              value={formData.registration_fee}
              onChange={handleChange}
              min="0"
              step="0.01"
            />
          </div>
        </div>
        
        <button
          type="submit"
          className="submit-button"
          disabled={loading}
        >
          {loading ? 'Creating Tournament...' : 'Create Tournament'}
        </button>
      </form>
    </div>
  );
};

export default TournamentForm;
