import React from 'react';
import { Link } from 'react-router-dom';
import RegisterForm from '../components/auth/RegisterForm';
import '../styles/pages/Register.css';

const Register = () => {
  return (
    <div className="register-page">
      <div className="container">
        <div className="register-form-container">
          <h1>Join KickZone</h1>
          <p>Create your account to start booking football pitches.</p>
          <RegisterForm />
          <div className="register-footer">
            <p>Already have an account? <Link to="/login">Login</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
