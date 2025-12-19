import React from 'react';
import { useAuth } from '../context/AuthContext';
import PlayerDashboard from '../components/dashboard/PlayerDashboard';
import OwnerDashboard from '../components/dashboard/OwnerDashboard';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import '../styles/pages/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="error-message">
            <p>You need to be logged in to view the dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  let DashboardComponent;
  switch (user.user_type) {
    case 'owner':
      DashboardComponent = OwnerDashboard;
      break;
    case 'admin':
      DashboardComponent = AdminDashboard;
      break;
    default:
      DashboardComponent = PlayerDashboard;
      break;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <DashboardComponent />
      </div>
    </div>
  );
};

export default Dashboard;
