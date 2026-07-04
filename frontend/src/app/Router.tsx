import React, { Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { AppShell } from '@/shared/components/layout/AppShell';

// Lazy loaded feature pages
const DashboardPage = React.lazy(() => import('@/features/dashboard/pages/DashboardPage').catch(() => ({ default: () => <div>Error Loading Dashboard</div> })));
const AnalyticsPage = React.lazy(() => import('@/features/analytics/pages/AnalyticsPage').catch(() => ({ default: () => <div>Error Loading Analytics</div> })));
const LoginPage = React.lazy(() => import('@/features/auth/pages/LoginPage').catch(() => ({ default: () => <div>Error Loading Login</div> })));
const ForecastPage = React.lazy(() => import('@/features/forecast/pages/ForecastPage').catch(() => ({ default: () => <div>Error Loading Forecast</div> })));
const DecisionCenterPage = React.lazy(() => import('@/features/decision-center/pages/DecisionCenterPage').catch(() => ({ default: () => <div>Error Loading Decision Center</div> })));
const ReportsPage = React.lazy(() => import('@/features/reports/pages/ReportsPage').catch(() => ({ default: () => <div>Error Loading Reports</div> })));
const AIAssistantPage = React.lazy(() => import('@/features/ai-assistant/pages/AIAssistantPage').catch(() => ({ default: () => <div>Error Loading AI Assistant</div> })));
const SettingsPage = React.lazy(() => import('@/features/settings/pages/SettingsPage').catch(() => ({ default: () => <div>Error Loading Settings</div> })));
const WhatIfPage = React.lazy(() => import('@/features/what-if/pages/WhatIfPage').catch(() => ({ default: () => <div>Error Loading What-If</div> })));

// Loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center h-[calc(100vh-200px)] w-full">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: (
      <Suspense fallback={<PageLoader />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.ANALYTICS,
        element: (
          <Suspense fallback={<PageLoader />}>
            <AnalyticsPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.FORECAST,
        element: (
          <Suspense fallback={<PageLoader />}>
            <ForecastPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.DECISION_CENTER,
        element: (
          <Suspense fallback={<PageLoader />}>
            <DecisionCenterPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.WHAT_IF,
        element: (
          <Suspense fallback={<PageLoader />}>
            <WhatIfPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.REPORTS,
        element: (
          <Suspense fallback={<PageLoader />}>
            <ReportsPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.AI_ASSISTANT,
        element: (
          <Suspense fallback={<PageLoader />}>
            <AIAssistantPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <Suspense fallback={<PageLoader />}>
            <SettingsPage />
          </Suspense>
        ),
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
