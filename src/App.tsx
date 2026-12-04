import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LanguageProvider } from './context/LanguageContext';
import { SurveyDraftProvider } from './context/SurveyDraftContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BasicInfoPage } from './pages/BasicInfoPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { HomePage } from './pages/HomePage';
import { InsightsPage } from './pages/InsightsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { StoriesPage } from './pages/StoriesPage';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <SurveyDraftProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/basic-info" element={<BasicInfoPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/stories" element={<StoriesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </SurveyDraftProvider>
    </LanguageProvider>
  );
};

export default App;
