import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>Page not found</p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
          Go Home
        </button>
      </div>
    </div>
  );
}
