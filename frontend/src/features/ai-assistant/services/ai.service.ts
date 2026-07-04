import { API_CONSTANTS } from '@/config/constants';

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actions?: Array<{ label: string; type: string }>;
}

export interface AiConversation {
  id: string;
  title: string;
  date: string;
  messageCount: number;
}

// Mock response lookup keyed by topic detection
const RESPONSE_MAP: Record<string, string> = {
  forecast:
    "Based on the latest model (XGBoost Ensemble v3.2), tomorrow's total predicted sales across all stores is **$72,180** with a 96.2% confidence interval. Downtown Flagship is expected to contribute the highest share at $15,400. The forecast accounts for active promotions and weekend traffic patterns.",
  downtown:
    "Downtown Flagship outperformed this week primarily due to:\n\n1. **Electronics Promotion** — drove 32% lift in category sales\n2. **Weekend foot traffic** — 18% higher than average\n3. **Loyalty member engagement** — 45% of transactions from loyalty customers\n\nThe store generated $127,450 in revenue, which is 12.4% above target.",
  promotion:
    "I recommend three promotions for next week:\n\n1. **Back-to-School Electronics Bundle** — projected +$18,500, confidence 92%\n2. **Weekend Flash Sale** on Home Appliances — projected +$12,300\n3. **Loyalty Member Exclusive** — projected +$7,800 with 4.1x ROI\n\nShall I generate the detailed promotion plan?",
  report:
    "I've prepared a summary report covering:\n\n• **Revenue**: $67,542 today (+12.5% vs yesterday)\n• **Top Store**: Downtown Flagship ($127,450 weekly)\n• **Forecast Accuracy**: MAPE 3.8% (improved)\n• **Alerts**: 4 active (2 critical)\n\nWould you like me to export this as PDF or send it via email?",
};

const DEFAULT_RESPONSE =
  "I've analyzed your question against our current data. Based on the latest sales data and ML model outputs, here are my findings:\n\n• Overall performance is trending 8.3% above target\n• 4 stores are exceeding projections, 2 need attention\n• The ML forecast model confidence is at 96.2%\n\nWould you like me to dig deeper into any specific area?";

function detectTopic(query: string): string | null {
  const lower = query.toLowerCase();
  for (const key of Object.keys(RESPONSE_MAP)) {
    if (lower.includes(key)) return key;
  }
  return null;
}

export const AiService = {
  /**
   * Sends a user message and returns a simulated AI response.
   */
  async chat(userMessage: string): Promise<AiMessage> {
    await new Promise((r) => setTimeout(r, API_CONSTANTS.MOCK_DELAY_MS + 500));

    const topic = detectTopic(userMessage);
    const content = topic ? RESPONSE_MAP[topic] : DEFAULT_RESPONSE;

    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actions: [
        { label: 'Show Details', type: 'details' },
        { label: 'Export', type: 'export' },
      ],
    };
  },

  /**
   * Returns conversation history (mock).
   */
  async getHistory(): Promise<AiConversation[]> {
    await new Promise((r) => setTimeout(r, API_CONSTANTS.MOCK_DELAY_MS));
    return [
      { id: '1', title: 'Revenue analysis for Q3', date: 'Today, 9:15 AM', messageCount: 12 },
      { id: '2', title: 'Forecast accuracy review', date: 'Yesterday, 3:42 PM', messageCount: 8 },
      { id: '3', title: 'Promotion strategy discussion', date: 'Jul 1, 11:20 AM', messageCount: 15 },
      { id: '4', title: 'Inventory optimization', date: 'Jun 30, 2:10 PM', messageCount: 6 },
    ];
  },
};
