import React from 'react';
import TournamentDetail from '../components/tournaments/TournamentDetail';
import '../styles/pages/TournamentDetail.css';

const TournamentDetailPage = () => {
  return (
    <div className="tournament-detail-page">
      <div className="container">
        <TournamentDetail />
      </div>
    </div>
  );
};

export default TournamentDetailPage;
