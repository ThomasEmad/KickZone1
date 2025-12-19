import React from 'react';
import TournamentList from '../components/tournaments/TournamentList';
import '../styles/pages/Tournaments.css';

const Tournaments = () => {
  return (
    <div className="tournaments-page">
      <div className="container">
        <TournamentList />
      </div>
    </div>
  );
};

export default Tournaments;
