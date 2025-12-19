import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useScrollAnimation, useMagnetic } from '../../hooks/useAnimation';
import { AnimatedCard, MagneticButton } from '../common/AnimatedElements';
import { ScrollFadeIn } from '../common/ScrollAnimations';
import '../../styles/components/TournamentCard.css';

const TournamentCard = ({ tournament }) => {
  const { elementRef } = useScrollAnimation({
    animation: {
      opacity: 0,
      y: 50,
      duration: 0.8,
      ease: 'power2.out'
    }
  });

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
    if (!tournament.registration_deadline) return true;
    return new Date() < new Date(tournament.registration_deadline);
  };

  const isFull = () => {
    if (!tournament.max_teams) return false;
    return tournament.teams && tournament.teams.length >= tournament.max_teams;
  };

  return (
    <ScrollFadeIn threshold={0.1} delay={0.1}>
      <AnimatedCard className="tournament-card" hoverEffect="lift">
        <div className="tournament-card-header">
          <motion.h3 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {tournament.name}
          </motion.h3>
          <motion.span 
            className={`tournament-status ${isRegistrationOpen() && !isFull() ? 'open' : 'closed'}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            whileHover={{ scale: 1.05 }}
          >
            {isRegistrationOpen() && !isFull() ? 'Registration Open' : 'Registration Closed'}
          </motion.span>
        </div>
        
        <div className="tournament-card-content">
          <motion.p 
            className="tournament-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            {tournament.description || 'No description available.'}
          </motion.p>
          
          <motion.div 
            className="tournament-details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            {[
              { label: 'Date:', value: formatDate(tournament.date) },
              { label: 'Time:', value: `${tournament.start_time} - ${tournament.end_time}` },
              { label: 'Pitch:', value: tournament.pitch.name },
              { label: 'Registration Fee:', value: formatPrice(tournament.registration_fee) }
            ].map((detail, index) => (
              <motion.div 
                key={detail.label}
                className="tournament-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + (index * 0.1), duration: 0.3 }}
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
                transition={{ delay: 0.9, duration: 0.3 }}
              >
                <span className="detail-label">Teams:</span>
                <span className="detail-value">
                  {tournament.teams ? tournament.teams.length : 0} / {tournament.max_teams}
                </span>
              </motion.div>
            )}
            
            {tournament.registration_deadline && (
              <motion.div 
                className="tournament-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0, duration: 0.3 }}
              >
                <span className="detail-label">Registration Deadline:</span>
                <span className="detail-value">{formatDate(tournament.registration_deadline)}</span>
              </motion.div>
            )}
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.5 }}
          >
            <MagneticButton>
              <Link to={`/tournaments/${tournament.id}`} className="tournament-card-link">
                View Details
              </Link>
            </MagneticButton>
          </motion.div>
        </div>
      </AnimatedCard>
    </ScrollFadeIn>
  );
};

export default TournamentCard;
