import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from '@/context/AppContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { ToastBanner } from '@/components/common/ToastBanner';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
          <ToastBanner />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
};

export default App;
