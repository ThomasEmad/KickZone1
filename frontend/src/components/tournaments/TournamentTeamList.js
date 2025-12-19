import React from 'react';
import { motion } from 'framer-motion';
import '../../styles/components/TournamentTeamList.css';

const TournamentTeamList = ({ teams }) => {
  if (!teams || teams.length === 0) {
    return (
      <motion.div 
        className="tournament-team-list-empty"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          animate={{ 
            rotate: [0, 10, -10, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            repeatType: 'reverse'
          }}
        >
          🏆
        </motion.div>
        <p>No teams registered yet.</p>
        <p className="text-sm text-muted mt-2">Be the first to register!</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="tournament-team-list"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {teams.map((team, index) => (
        <motion.div 
          key={team.id} 
          className="tournament-team-card"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: index * 0.1,
            duration: 0.5,
            ease: 'easeOut'
          }}
          whileHover={{ 
            y: -5,
            transition: { duration: 0.2 }
          }}
        >
          <motion.h4 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.2, duration: 0.4 }}
          >
            {team.name}
          </motion.h4>
          <motion.div 
            className="team-details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.3, duration: 0.4 }}
          >
            <motion.p 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.4, duration: 0.3 }}
            >
              <strong>Captain:</strong> {team.captain.first_name} {team.captain.last_name}
            </motion.p>
            {team.contact_email && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.5, duration: 0.3 }}
              >
                <strong>Email:</strong> {team.contact_email}
              </motion.p>
            )}
            {team.contact_phone && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.6, duration: 0.3 }}
              >
                <strong>Phone:</strong> {team.contact_phone}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default TournamentTeamList;
