import React from 'react';
import PitchDetail from '../components/pitches/PitchDetail';
import '../styles/pages/PitchDetail.css';

const PitchDetailPage = () => {
  return (
    <div className="pitch-detail-page">
      <div className="container">
        <PitchDetail />
      </div>
    </div>
  );
};

export default PitchDetailPage;
