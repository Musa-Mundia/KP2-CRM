import React from 'react';
import { Link } from 'react-router-dom';
import './App.css';

const LandingPage = () => {
  return (
    <div className="landing-container">
      <div className="landing-hero">
        <h1>Welcome to KP2 CRM</h1>
        <p className="landing-subtitle">
          Streamline your church and member management with secure, modern tools.<br/>
          Track souls, members, attendance, and more—all in one place.
        </p>
        <div className="landing-actions">
          <Link to="/login" className="landing-btn">Sign In</Link>
        </div>
      </div>
      <footer className="landing-footer">
        &copy; {new Date().getFullYear()} KP2 CRM. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;
