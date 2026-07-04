export const APP_CONSTANTS = {
  APP_NAME: "RetailIQ",
  SUPPORT_EMAIL: "support@retailiq.com",
}

export const API_CONSTANTS = {
  TIMEOUT: 30000,
  MOCK_DELAY_MS: 800,
  RETRY_COUNT: 2,
}

export const UI_CONSTANTS = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_PAGE_SIZE: 15,
    PAGE_SIZE_OPTIONS: [10, 15, 25, 50, 100],
  },
  TOAST_DURATION: 4000,
  SIDEBAR_WIDTH_EXPANDED: 240,
  SIDEBAR_WIDTH_COLLAPSED: 64,
}

export const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  USER: "user",
} as const

export type AppRole = typeof ROLES[keyof typeof ROLES]
