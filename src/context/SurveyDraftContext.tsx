import React, { createContext, useContext, useState } from 'react';
import type { AnswerValue, BasicInfoDraft, Language } from '../types/survey';

interface SurveyDraftContextValue {
  basicInfo: BasicInfoDraft;
  setBasicInfo: React.Dispatch<React.SetStateAction<BasicInfoDraft>>;
  answers: Record<string, AnswerValue>;
  setAnswer: (questionId: string, value: AnswerValue | null) => void;
  optionalComment: string;
  setOptionalComment: (value: string) => void;
  resetDraft: (defaultLang?: Language) => void;
}

const SurveyDraftContext = createContext<SurveyDraftContextValue | undefined>(undefined);

export const SurveyDraftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [basicInfo, setBasicInfo] = useState<BasicInfoDraft>({
    state: '',
    education_level: '',
    school_type: '',
    preferred_language: 'en',
  });

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [optionalComment, setOptionalComment] = useState('');

  const setAnswer = (questionId: string, value: AnswerValue | null) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (value === null || value === undefined || value === '') {
        delete next[questionId];
      } else {
        next[questionId] = value;
      }
      return next;
    });
  };

  const resetDraft = (defaultLang: Language = 'en') => {
    setBasicInfo({
      state: '',
      education_level: '',
      school_type: '',
      preferred_language: defaultLang,
    });
    setAnswers({});
    setOptionalComment('');
  };

  return (
    <SurveyDraftContext.Provider
      value={{
        basicInfo,
        setBasicInfo,
        answers,
        setAnswer,
        optionalComment,
        setOptionalComment,
        resetDraft,
      }}
    >
      {children}
    </SurveyDraftContext.Provider>
  );
};

export function useSurveyDraft(): SurveyDraftContextValue {
  const ctx = useContext(SurveyDraftContext);
  if (!ctx) {
    throw new Error('useSurveyDraft must be used within a SurveyDraftProvider');
  }
  return ctx;
}
