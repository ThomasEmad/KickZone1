import React from 'react';
import { Link } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import '../styles/pages/Login.css';

const Login = () => {
  return (
    <div className="login-page">
      <div className="container">
        <div className="login-form-container">
          <h1>Login to KickZone</h1>
          <p>Welcome back! Please login to your account.</p>
          <LoginForm />
          <div className="login-footer">
            <p>Don't have an account? <Link to="/register">Sign up</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
