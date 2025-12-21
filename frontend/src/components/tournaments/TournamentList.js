import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { tournamentService } from '../../services/tournamentService';
import TournamentCard from './TournamentCard';
import Loading from '../common/Loading';
import { StaggeredContainer } from '../common/AnimatedElements';
import { ScrollFadeIn, ScrollProgress, ScrollStagger } from '../common/ScrollAnimations';
import { SkeletonCard } from '../common/LoadingAnimations';
import '../../styles/components/TournamentList.css';

const TournamentList = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const result = await tournamentService.getTournaments();
        if (result.success) {
          setTournaments(result.data.results || result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch tournaments. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  // Loading skeleton
  if (loading) {
    return (
      <div className="tournaments-page">
        <div className="tournament-list">
          <ScrollProgress />
          <div className="tournament-list-header">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Football Tournaments
            </motion.h1>
          </div>
          <div className="tournament-cards">
            {Array.from({ length: 6 }).map((_, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="tournament-card-wrapper"
              >
                <SkeletonCard showImage={false} showTitle={true} showContent={true} showButton={true} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ScrollFadeIn>
        <motion.div 
          className="error-message"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {error}
        </motion.div>
      </ScrollFadeIn>
    );
  }

  return (
    <div className="tournaments-page">
      <div className="tournament-list">
        <ScrollProgress />
        
        <ScrollFadeIn threshold={0.2}>
          <div className="tournament-list-header">
            <motion.h1 
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              Football Tournaments
            </motion.h1>
            <motion.p 
              className="text-muted mt-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              Discover and join exciting football tournaments near you
            </motion.p>
          </div>
        </ScrollFadeIn>
        
        {tournaments.length === 0 ? (
          <ScrollFadeIn delay={0.3}>
            <motion.div 
              className="no-tournaments"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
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
                ⚽
              </motion.div>
              <p className="mt-4">No tournaments available at the moment.</p>
              <p className="text-sm text-muted mt-2">Check back soon for exciting football tournaments!</p>
            </motion.div>
          </ScrollFadeIn>
        ) : (
          <ScrollFadeIn delay={0.3}>
          <div className="tournament-cards">
            <StaggeredContainer 
              staggerDelay={0.15}
              className="tournament-cards-container"
            >
              {tournaments.map((tournament, index) => (
                <motion.div
                  key={tournament.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    delay: index * 0.1,
                    duration: 0.6,
                    ease: 'easeOut'
                  }}
                  whileHover={{ 
                    y: -5,
                    transition: { duration: 0.2 }
                  }}
                  className="tournament-card-wrapper"
                >
                  <TournamentCard tournament={tournament} />
                </motion.div>
              ))}
            </StaggeredContainer>
          </div>
          </ScrollFadeIn>
        )}
      </div>
    </div>
  );
};

export default TournamentList;
