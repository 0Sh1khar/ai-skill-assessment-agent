'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Message {
  role: 'user' | 'agent';
  content: string;
}

export interface AssessmentState {
  resumeFile: File | null;
  jdText: string;
  skills: {
    resume_skills: string[];
    jd_skills: string[];
  };
  gapAnalysis: {
    matched_skills: string[];
    missing_skills: string[];
    doubtful_skills: string[];
  };
  chatHistory: Message[];
  scores: Record<string, number>;
  finalResult: any;
}

const initialState: AssessmentState = {
  resumeFile: null,
  jdText: '',
  skills: { resume_skills: [], jd_skills: [] },
  gapAnalysis: { matched_skills: [], missing_skills: [], doubtful_skills: [] },
  chatHistory: [],
  scores: {},
  finalResult: null,
};

interface AssessmentContextType {
  state: AssessmentState;
  setState: React.Dispatch<React.SetStateAction<AssessmentState>>;
  updateState: (updates: Partial<AssessmentState>) => void;
  resetState: () => void;
}

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AssessmentState>(initialState);

  const updateState = (updates: Partial<AssessmentState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const resetState = () => {
    setState(initialState);
  };

  return (
    <AssessmentContext.Provider value={{ state, setState, updateState, resetState }}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (context === undefined) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
}
