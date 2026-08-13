import React, { createContext, useState, useContext } from 'react';

const ConceptContext = createContext();

export const ConceptProvider = ({ children }) => {
  const [activeConcept, setActiveConcept] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openConcept = (concept) => {
    setActiveConcept(concept);
    setIsDrawerOpen(true);
  };

  const closeConcept = () => {
    setIsDrawerOpen(false);
  };

  return (
    <ConceptContext.Provider value={{ activeConcept, isDrawerOpen, openConcept, closeConcept }}>
      {children}
    </ConceptContext.Provider>
  );
};

export const useConcept = () => useContext(ConceptContext);
