// ============================================================
// RetailIQ — Route Path Constants
// ============================================================
// Single source of truth for all application routes.
// ============================================================

export const ROUTES = {
  // Public
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',

  // Protected — Main
  DASHBOARD: '/',
  ANALYTICS: '/analytics',
  ANALYTICS_SALES: '/analytics/sales',
  ANALYTICS_TRENDS: '/analytics/trends',
  ANALYTICS_CATEGORY: '/analytics/category',

  FORECAST: '/forecast',
  FORECAST_DETAIL: '/forecast/:forecastId',

  DECISION_CENTER: '/decisions',
  DECISION_DETAIL: '/decisions/:decisionId',

  WHAT_IF: '/what-if',
  WHAT_IF_SCENARIO: '/what-if/:scenarioId',

  REPORTS: '/reports',
  REPORTS_NEW: '/reports/new',
  REPORTS_DETAIL: '/reports/:reportId',

  AI_ASSISTANT: '/assistant',

  SETTINGS: '/settings',
  SETTINGS_PROFILE: '/settings/profile',
  SETTINGS_TEAM: '/settings/team',
  SETTINGS_SYSTEM: '/settings/system',
  SETTINGS_NOTIFICATIONS: '/settings/notifications',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
