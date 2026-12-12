import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';

// Public Website Screens
import { HomePage } from '@/pages/website/HomePage';
import { AboutPage } from '@/pages/website/AboutPage';
import { ServicesPage } from '@/pages/website/ServicesPage';
import { ServiceDetailsPage } from '@/pages/website/ServiceDetailsPage';
import { ProjectsPage } from '@/pages/website/ProjectsPage';
import { ProjectDetailsPage } from '@/pages/website/ProjectDetailsPage';
import { ContactPage } from '@/pages/website/ContactPage';
import { ConsultationPage } from '@/pages/website/ConsultationPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book-consultation" element={<ConsultationPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
