import React from 'react';
import { BookOpen, Sparkles, ArrowRight } from 'lucide-react';
import { useConcept } from '../context/ConceptContext';

export const ConceptBanner = ({ concept }) => {
  const { openConcept } = useConcept();

  if (!concept) return null;

  return (
    <div className="concept-banner">
      <div>
        <div className="concept-title">
          <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} />
          <span>MERN Concept: {concept.topic}</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
          {concept.summary}
        </p>
      </div>

      <button 
        className="btn btn-primary"
        style={{ fontSize: '0.8rem', padding: '0.45rem 1rem', whiteSpace: 'nowrap' }}
        onClick={() => openConcept(concept)}
      >
        <BookOpen size={14} />
        Learn Concept Code
        <ArrowRight size={14} />
      </button>
    </div>
  );
};
