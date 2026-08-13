import React from 'react';
import { X, Code, Database, Server, Layers, Cpu } from 'lucide-react';
import { useConcept } from '../context/ConceptContext';

export const ConceptDrawer = () => {
  const { activeConcept, isDrawerOpen, closeConcept } = useConcept();

  if (!isDrawerOpen || !activeConcept) return null;

  return (
    <div className="drawer-overlay" onClick={closeConcept}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Cpu size={24} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h3 style={{ fontSize: '1.15rem', color: 'white', fontWeight: 700 }}>MERN Concept Inspector</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>{activeConcept.topic}</span>
            </div>
          </div>
          <button 
            onClick={closeConcept}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={16} style={{ color: 'var(--primary)' }} />
              Concept Overview
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
              {activeConcept.description}
            </p>
          </div>

          {activeConcept.mongooseSchema && (
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={16} style={{ color: 'var(--accent-amber)' }} />
                Mongoose ODM Schema Pattern
              </h4>
              <div className="code-snippet">{activeConcept.mongooseSchema}</div>
            </div>
          )}

          {activeConcept.expressController && (
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Server size={16} style={{ color: 'var(--accent-cyan)' }} />
                Express Controller & Query Logic
              </h4>
              <div className="code-snippet">{activeConcept.expressController}</div>
            </div>
          )}

          {activeConcept.reactHook && (
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={16} style={{ color: 'var(--accent-purple)' }} />
                React 19 State & Custom Hook
              </h4>
              <div className="code-snippet">{activeConcept.reactHook}</div>
            </div>
          )}

          {activeConcept.keyTakeaways && (
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <h5 style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.5rem' }}>💡 Key MERN Takeaway</h5>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {activeConcept.keyTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
