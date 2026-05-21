import React, { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, Shield, Zap } from 'lucide-react';

const Home = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem', background: 'linear-gradient(to right, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        TaskMaster Pro
      </h1>
      <p className="text-muted" style={{ fontSize: '1.25rem', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        The ultimate monolithic task management solution. Organize your life and supercharge your productivity.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '4rem' }}>
        <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Get Started</Link>
        <Link to="/login" className="btn" style={{ padding: '1rem 2rem', fontSize: '1.1rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}>Login</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', textAlign: 'left' }}>
        <div className="card">
          <CheckCircle size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h3>Task Tracking</h3>
          <p className="text-muted mt-4">Keep track of everything you need to do with our simple and intuitive interface.</p>
        </div>
        <div className="card">
          <Zap size={32} color="var(--success)" style={{ marginBottom: '1rem' }} />
          <h3>Lightning Fast</h3>
          <p className="text-muted mt-4">Built with React and Vite on the frontend, and blazing fast Express + PostgreSQL backend.</p>
        </div>
        <div className="card">
          <Shield size={32} color="#8b5cf6" style={{ marginBottom: '1rem' }} />
          <h3>Admin Controls</h3>
          <p className="text-muted mt-4">Powerful admin dashboard to manage all users and oversee the entire system.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
