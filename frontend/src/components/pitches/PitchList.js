import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PitchCard from './PitchCard';
import PitchFilter from './PitchFilter';
import { pitchService } from '../../services/pitchService';
import { useGeolocation } from '../../hooks/useGeolocation';
import Loading from '../common/Loading';
import '../../styles/components/PitchList.css';

const PitchList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    surface_type: searchParams.get('surface_type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    location: searchParams.get('location') || '',
  });
  const [useLocation, setUseLocation] = useState(searchParams.get('nearby') === 'true');
  const { location, error: locationError } = useGeolocation();

  useEffect(() => {
    const fetchPitches = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let result;
        
        if (useLocation && location) {
          result = await pitchService.getNearbyPitches(
            location.latitude,
            location.longitude,
            10 // 10km radius
          );
        } else {
          const params = {};
          
          if (filters.surface_type) {
            params.surface_type = filters.surface_type;
          }
          
          if (filters.min_price) {
            params.min_price = filters.min_price;
          }
          
          if (filters.max_price) {
            params.max_price = filters.max_price;
          }
          
          if (filters.location) {
            params.search = filters.location;
          }
          
          result = await pitchService.getPitches(params);
        }
        
        if (result.success) {
          setPitches(result.data.results || result.data);
        } else {
          setError(result.error);
        }
      } catch (err) {
        setError('Failed to fetch pitches. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPitches();
  }, [filters, useLocation, location]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    
    // Update URL parameters
    const params = {};
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key]) {
        params[key] = newFilters[key];
      }
    });
    
    if (useLocation) {
      params.nearby = 'true';
    }
    
    setSearchParams(params);
  };

  const handleLocationToggle = () => {
    setUseLocation(!useLocation);
    
    // Update URL parameters
    const params = {};
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params[key] = filters[key];
      }
    });
    
    if (!useLocation) {
      params.nearby = 'true';
    }
    
    setSearchParams(params);
  };

  return (
    <div className="pitch-list-container">
      <div className="pitch-list-header">
        <h1>Football Pitches</h1>
        <button 
          className={`location-toggle ${useLocation ? 'active' : ''}`}
          onClick={handleLocationToggle}
        >
          {useLocation ? 'Showing Nearby' : 'Show Nearby'}
        </button>
      </div>
      
      {useLocation && locationError && (
        <div className="location-error">
          {locationError}. Showing all pitches instead.
        </div>
      )}
      
      <PitchFilter 
        filters={filters} 
        onFilterChange={handleFilterChange} 
      />
      
      {loading ? (
        <Loading />
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : pitches.length === 0 ? (
        <div className="no-results">No pitches found matching your criteria.</div>
      ) : (
        <div className="pitch-list">
          {pitches.map(pitch => (
            <PitchCard key={pitch.id} pitch={pitch} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PitchList;
