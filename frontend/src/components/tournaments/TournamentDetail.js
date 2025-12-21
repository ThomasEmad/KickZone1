import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { tournamentService } from '../../services/tournamentService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../common/Loading';
import TeamRegistrationForm from './TeamRegistrationForm';
import TournamentTeamList from './TournamentTeamList';
import '../../styles/components/TournamentDetail.css';

const TournamentDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  useEffect(() => {
    const fetchTournament = async () => {
      try {
        const result = await tournamentService.getTournament(id);
        if (result.success) {
          setTournament(result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch tournament details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTournament();
  }, [id]);

  const handleRegistrationSuccess = (team) => {
    // Refresh tournament details to include the new team
    const fetchTournament = async () => {
      try {
        const result = await tournamentService.getTournament(id);
        if (result.success) {
          setTournament(result.data);
        }
      } catch (err) {
        console.error('Failed to refresh tournament details:', err);
      }
    };

    fetchTournament();
    setShowRegistrationForm(false);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const isRegistrationOpen = () => {
    if (!tournament || !tournament.registration_deadline) return true;
    return new Date() < new Date(tournament.registration_deadline);
  };

  const isFull = () => {
    if (!tournament || !tournament.max_teams) return false;
    return tournament.teams && tournament.teams.length >= tournament.max_teams;
  };

  const canRegister = () => {
    return isAuthenticated && isRegistrationOpen() && !isFull();
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!tournament) {
    return <div className="error-message">Tournament not found</div>;
  }

  return (
    <div className="tournament-detail-page">
      <motion.div 
        className="tournament-detail"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
      <motion.div 
        className="tournament-detail-header"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          {tournament.name}
        </motion.h1>
        <motion.span 
          className={`tournament-status ${isRegistrationOpen() && !isFull() ? 'open' : 'closed'}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          whileHover={{ scale: 1.05 }}
        >
          {isRegistrationOpen() && !isFull() ? 'Registration Open' : 'Registration Closed'}
        </motion.span>
      </motion.div>
      
      <motion.div 
        className="tournament-detail-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <motion.div 
          className="tournament-detail-section"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            Tournament Information
          </motion.h2>
          <motion.p 
            className="tournament-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            {tournament.description || 'No description available.'}
          </motion.p>
          
          <motion.div 
            className="tournament-details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
          >
            {[
              { label: 'Date:', value: formatDate(tournament.date) },
              { label: 'Time:', value: `${tournament.start_time} - ${tournament.end_time}` },
              { label: 'Pitch:', value: tournament.pitch.name },
              { label: 'Location:', value: tournament.pitch.location },
              { label: 'Registration Fee:', value: formatPrice(tournament.registration_fee) }
            ].map((detail, index) => (
              <motion.div 
                key={detail.label}
                className="tournament-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.1 + (index * 0.1), duration: 0.3 }}
              >
                <span className="detail-label">{detail.label}</span>
                <span className="detail-value">{detail.value}</span>
              </motion.div>
            ))}
            
            {tournament.max_teams && (
              <motion.div 
                className="tournament-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.6, duration: 0.3 }}
              >
                <span className="detail-label">Max Teams:</span>
                <span className="detail-value">{tournament.max_teams}</span>
              </motion.div>
            )}
            
            {tournament.registration_deadline && (
              <motion.div 
                className="tournament-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.7, duration: 0.3 }}
              >
                <span className="detail-label">Registration Deadline:</span>
                <span className="detail-value">{formatDate(tournament.registration_deadline)}</span>
              </motion.div>
            )}
            
            <motion.div 
              className="tournament-detail"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.8, duration: 0.3 }}
            >
              <span className="detail-label">Organizer:</span>
              <span className="detail-value">
                {tournament.organizer.first_name} {tournament.organizer.last_name}
              </span>
            </motion.div>
          </motion.div>
          
          {canRegister() && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.5 }}
            >
              <motion.button 
                className="register-button"
                onClick={() => setShowRegistrationForm(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                Register Team
              </motion.button>
            </motion.div>
          )}
          
          {!isRegistrationOpen() && (
            <motion.p 
              className="registration-closed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.5 }}
            >
              Registration is closed for this tournament.
            </motion.p>
          )}
          
          {isFull() && (
            <motion.p 
              className="tournament-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.5 }}
            >
              This tournament is full.
            </motion.p>
          )}
        </motion.div>
        
        <motion.div 
          className="tournament-detail-section"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            Registered Teams
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
          >
            <TournamentTeamList teams={tournament.teams || []} />
          </motion.div>
        </motion.div>
      </motion.div>
      
      {showRegistrationForm && (
        <motion.div 
          className="modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div 
            className="modal-content"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <span 
              className="close-button"
              onClick={() => setShowRegistrationForm(false)}
            >
              &times;
            </span>
            <TeamRegistrationForm 
              tournamentId={tournament.id}
              onRegistrationSuccess={handleRegistrationSuccess}
            />
          </motion.div>
        </motion.div>
      )}
    </motion.div>
    </div>
  );
};

export default TournamentDetail;
