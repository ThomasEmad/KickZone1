import React from 'react';
import PitchList from '../components/pitches/PitchList';
import '../styles/pages/Pitches.css';

const Pitches = () => {
  return (
    <div className="pitches-page">
      <div className="container">
        <PitchList />
      </div>
    </div>
  );
};

export default Pitches;
