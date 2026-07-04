import { API_CONSTANTS } from '@/config/constants';

export interface SearchResult {
  id: string;
  type: 'page' | 'report' | 'store' | 'action';
  title: string;
  description: string;
  route?: string;
  icon?: string;
}

const MOCK_SEARCH_DATA: SearchResult[] = [
  { id: '1', type: 'page', title: 'Executive Dashboard', description: 'View high-level KPIs', route: '/', icon: 'BarChart3' },
  { id: '2', type: 'page', title: 'Analytics', description: 'Deep dive into retail metrics', route: '/analytics', icon: 'PieChart' },
  { id: '3', type: 'report', title: 'Q3 Regional Sales Report', description: 'Generated on Oct 1', route: '/reports?id=q3-sales', icon: 'FileText' },
  { id: '4', type: 'store', title: 'Store #402 (Seattle)', description: 'Low inventory alert', route: '/analytics?store=402', icon: 'Store' },
  { id: '5', type: 'action', title: 'Run What-If Simulation', description: 'Forecast pricing changes', route: '/what-if', icon: 'Zap' },
  { id: '6', type: 'page', title: 'Decision Center', description: 'Review AI recommendations', route: '/decision-center', icon: 'CheckSquare' },
];

export const SearchService = {
  async globalSearch(query: string): Promise<SearchResult[]> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, API_CONSTANTS.MOCK_DELAY_MS));

    if (!query.trim()) {
      return MOCK_SEARCH_DATA;
    }

    const lowerQuery = query.toLowerCase();
    return MOCK_SEARCH_DATA.filter(
      (item) =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery)
    );
  },
};
