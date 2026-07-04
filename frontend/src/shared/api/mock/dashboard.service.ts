import { API_CONSTANTS } from '@/config/constants';

// ── Dashboard Mock Data Service ──

export interface DashboardKpi {
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down';
}

export interface DashboardAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  store: string;
  time: string;
}

export interface StorePerformance {
  name: string;
  revenue: number;
  target: number;
  delta: number;
}

export interface DashboardData {
  kpis: DashboardKpi[];
  alerts: DashboardAlert[];
  topStores: StorePerformance[];
  revenueChart: Array<{ date: string; revenue: number; forecast: number }>;
}

const MOCK_DASHBOARD: DashboardData = {
  kpis: [
    { title: "Today's Revenue", value: "$67,542", change: 12.5, trend: 'up' },
    { title: "Tomorrow Forecast", value: "$72,180", change: 6.8, trend: 'up' },
    { title: "Forecast Confidence", value: "96.2%", change: 1.4, trend: 'up' },
    { title: "Active Alerts", value: "4", change: -2, trend: 'down' },
  ],
  alerts: [
    { id: '1', severity: 'critical', title: 'Inventory below threshold', store: 'Store #402', time: '15 min ago' },
    { id: '2', severity: 'critical', title: 'POS system intermittent', store: 'Store #108', time: '32 min ago' },
    { id: '3', severity: 'warning', title: 'Foot traffic declining', store: 'Mall Location', time: '1 hr ago' },
    { id: '4', severity: 'info', title: 'New forecast model ready', store: 'System', time: '2 hr ago' },
  ],
  topStores: [
    { name: 'Downtown Flagship', revenue: 127450, target: 115000, delta: 10.8 },
    { name: 'Mall Central', revenue: 98200, target: 100000, delta: -1.8 },
    { name: 'Airport Terminal', revenue: 76500, target: 70000, delta: 9.3 },
    { name: 'Suburban Outlet', revenue: 54300, target: 58000, delta: -6.4 },
    { name: 'Express Kiosk', revenue: 31200, target: 30000, delta: 4.0 },
  ],
  revenueChart: [
    { date: 'Mon', revenue: 52000, forecast: 50000 },
    { date: 'Tue', revenue: 58000, forecast: 57000 },
    { date: 'Wed', revenue: 61000, forecast: 59000 },
    { date: 'Thu', revenue: 55000, forecast: 56000 },
    { date: 'Fri', revenue: 67500, forecast: 65000 },
    { date: 'Sat', revenue: 0, forecast: 72000 },
    { date: 'Sun', revenue: 0, forecast: 68000 },
  ],
};

export const DashboardService = {
  async getData(): Promise<DashboardData> {
    await new Promise((r) => setTimeout(r, API_CONSTANTS.MOCK_DELAY_MS));
    return MOCK_DASHBOARD;
  },
};

// ── Reports Mock Data Service ──

export interface Report {
  id: string;
  name: string;
  type: string;
  createdAt: string;
  createdBy: string;
  status: 'completed' | 'scheduled' | 'draft';
  size: string;
}

const MOCK_REPORTS: Report[] = [
  { id: '1', name: 'Q3 Regional Sales Summary', type: 'Sales', createdAt: '2026-07-01', createdBy: 'Sarah Executive', status: 'completed', size: '2.4 MB' },
  { id: '2', name: 'Weekly KPI Dashboard Export', type: 'KPI', createdAt: '2026-06-30', createdBy: 'System', status: 'completed', size: '1.1 MB' },
  { id: '3', name: 'Promotion Impact Analysis', type: 'Promo', createdAt: '2026-06-28', createdBy: 'John Manager', status: 'completed', size: '3.7 MB' },
  { id: '4', name: 'Store Performance Audit', type: 'Audit', createdAt: '2026-06-25', createdBy: 'Sarah Executive', status: 'completed', size: '5.2 MB' },
  { id: '5', name: 'Inventory Health Check', type: 'Inventory', createdAt: '2026-06-24', createdBy: 'System', status: 'completed', size: '1.8 MB' },
  { id: '6', name: 'August Forecast Pre-Season', type: 'Forecast', createdAt: '2026-07-03', createdBy: 'ML Pipeline', status: 'scheduled', size: '—' },
  { id: '7', name: 'Monthly Executive Brief (Draft)', type: 'Executive', createdAt: '2026-07-02', createdBy: 'Sarah Executive', status: 'draft', size: '0.9 MB' },
];

export const ReportsService = {
  async getReports(): Promise<Report[]> {
    await new Promise((r) => setTimeout(r, API_CONSTANTS.MOCK_DELAY_MS));
    return MOCK_REPORTS;
  },
};
