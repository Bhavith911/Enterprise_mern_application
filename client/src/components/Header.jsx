import React from 'react';
import { LogOut, BookOpen, User, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useConcept } from '../context/ConceptContext';

export const Header = ({ currentConcept }) => {
  const { user, logout } = useAuth();
  const { openConcept } = useConcept();

  return (
    <header className="top-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white' }}>
          Enterprise Management Platform
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {currentConcept && (
          <button 
            className="btn btn-secondary" 
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
            onClick={() => openConcept(currentConcept)}
          >
            <BookOpen size={15} style={{ color: 'var(--accent-cyan)' }} />
            Inspect MERN Concept
          </button>
        )}

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--accent-purple))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              color: 'white',
              fontSize: '0.9rem'
            }}>
              {user.name ? user.name.charAt(0) : 'U'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{user.name}</span>
              <span style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>{user.email}</span>
            </div>

            <button 
              className="btn btn-secondary" 
              onClick={logout} 
              title="Logout"
              style={{ padding: '0.4rem 0.6rem', marginLeft: '0.5rem' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
