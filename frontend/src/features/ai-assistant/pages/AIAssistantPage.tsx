import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Bot, Send, User, Sparkles, FileText, TrendingUp,
  BarChart3, Lightbulb, History, ChevronRight, Loader2,
  MessageSquare, Brain
} from "lucide-react"
import { PageHeader } from "@/shared/components/ui/PageHeader"
import { Card, CardContent } from "@/shared/components/ui/Card"
import { Button } from "@/shared/components/ui/Button"
import { Badge } from "@/shared/components/ui/Badge"
import { cn } from "@/shared/lib/cn"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: string
  actions?: Array<{ label: string; icon: React.ElementType }>
}

const suggestedQuestions = [
  { text: "Why did Downtown Flagship outperform this week?", icon: Lightbulb },
  { text: "Show me tomorrow's sales forecast for all stores", icon: TrendingUp },
  { text: "What promotions should I run next week?", icon: Sparkles },
  { text: "Generate a weekly performance report", icon: FileText },
  { text: "Which stores are at risk of stockouts?", icon: BarChart3 },
  { text: "Explain the prediction confidence for Saturday", icon: Brain },
]

const quickReports = [
  { label: "Daily Summary", icon: FileText },
  { label: "Weekly KPIs", icon: BarChart3 },
  { label: "Store Rankings", icon: TrendingUp },
  { label: "Inventory Status", icon: Sparkles },
]

const conversationHistory = [
  { id: "1", title: "Revenue analysis for Q3", date: "Today, 9:15 AM", messages: 12 },
  { id: "2", title: "Forecast accuracy review", date: "Yesterday, 3:42 PM", messages: 8 },
  { id: "3", title: "Promotion strategy discussion", date: "Jul 1, 11:20 AM", messages: 15 },
  { id: "4", title: "Inventory optimization", date: "Jun 30, 2:10 PM", messages: 6 },
]

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content: "Hello! I'm your RetailIQ AI Assistant. I can help you analyze sales data, explain predictions, generate reports, and provide business insights. What would you like to explore today?",
    timestamp: "9:00 AM",
    actions: [
      { label: "Explain Prediction", icon: Brain },
      { label: "Generate Report", icon: FileText },
      { label: "Business Insights", icon: Lightbulb },
    ],
  },
]

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => { scrollToBottom() }, [messages])

  const handleSend = (text?: string) => {
    const messageText = text || input
    if (!messageText.trim()) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: generateMockResponse(messageText),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        actions: [
          { label: "Show Details", icon: BarChart3 },
          { label: "Export", icon: FileText },
        ],
      }
      setMessages((prev) => [...prev, assistantMsg])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }} className="h-[calc(100vh-var(--spacing-topbar)-48px)] flex flex-col">
      <PageHeader title="AI Assistant" description="Natural language interface for retail intelligence">
        <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)}>
          <History className="h-4 w-4 mr-2" /> History
        </Button>
      </PageHeader>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* ─── Chat Area ─────────────────────────────────────────────────── */}
        <motion.div variants={fadeUp} className="flex-1 flex flex-col min-w-0">
          <Card className="flex-1 flex flex-col min-h-0">
            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto py-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "")}>
                  {msg.role === "assistant" && (
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div className={cn("max-w-[70%]", msg.role === "user" ? "order-first" : "")}>
                    <div className={cn(
                      "rounded-xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-muted rounded-tl-sm"
                    )}>
                      {msg.content}
                    </div>
                    {msg.actions && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {msg.actions.map((action) => (
                          <Button key={action.label} variant="outline" size="sm" className="text-xs h-7 gap-1.5">
                            <action.icon className="h-3 w-3" /> {action.label}
                          </Button>
                        ))}
                      </div>
                    )}
                    <span className="text-[10px] text-muted-foreground mt-1 block">{msg.timestamp}</span>
                  </div>
                  {msg.role === "user" && (
                    <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="h-4 w-4 text-accent" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-xl px-4 py-3 rounded-tl-sm">
                    <div className="flex items-center gap-1">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Analyzing...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </CardContent>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="px-6 pb-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">Suggested Questions</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(q.text)}
                      className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/30 hover:bg-muted/60 transition-colors text-left text-sm"
                    >
                      <q.icon className="h-4 w-4 text-primary shrink-0" />
                      <span className="truncate">{q.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {quickReports.map((qr) => (
                    <Button key={qr.label} variant="ghost" size="icon" className="h-8 w-8" title={qr.label}>
                      <qr.icon className="h-4 w-4" />
                    </Button>
                  ))}
                </div>
                <div className="flex-1 relative">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Ask about sales, forecasts, or recommendations..."
                    className="w-full h-10 bg-muted/50 rounded-lg px-4 text-sm outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <Button onClick={() => handleSend()} disabled={!input.trim() || isTyping} size="icon" className="h-10 w-10 shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* ─── Sidebar: History ───────────────────────────────────────────── */}
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-72 shrink-0 hidden lg:block"
          >
            <Card className="h-full">
              <CardContent className="py-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">Conversation History</h3>
                  <Badge variant="secondary" className="text-[10px]">{conversationHistory.length}</Badge>
                </div>
                <div className="space-y-1">
                  {conversationHistory.map((conv) => (
                    <button
                      key={conv.id}
                      className="w-full text-left p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <p className="text-sm font-medium truncate">{conv.title}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span>{conv.date}</span>
                        <span>·</span>
                        <span>{conv.messages} messages</span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

// ─── Mock Response Generator ─────────────────────────────────────────────────
function generateMockResponse(question: string): string {
  const lower = question.toLowerCase()
  if (lower.includes("forecast") || lower.includes("tomorrow"))
    return "Based on the latest model (XGBoost Ensemble v3.2), tomorrow's total predicted sales across all stores is **$72,180** with a 96.2% confidence interval. Downtown Flagship is expected to contribute the highest share at $15,400. The forecast accounts for active promotions and weekend traffic patterns."
  if (lower.includes("downtown") || lower.includes("outperform"))
    return "Downtown Flagship outperformed this week primarily due to:\n\n1. **Electronics Promotion** — drove 32% lift in category sales\n2. **Weekend foot traffic** — 18% higher than average\n3. **Loyalty member engagement** — 45% of transactions from loyalty customers\n\nThe store generated $127,450 in revenue, which is 12.4% above target."
  if (lower.includes("promotion") || lower.includes("next week"))
    return "I recommend three promotions for next week:\n\n1. **Back-to-School Electronics Bundle** — projected +$18,500, confidence 92%\n2. **Weekend Flash Sale** on Home Appliances — projected +$12,300\n3. **Loyalty Member Exclusive** — projected +$7,800 with 4.1x ROI\n\nShall I generate the detailed promotion plan?"
  if (lower.includes("report"))
    return "I've prepared a summary report covering:\n\n• **Revenue**: $67,542 today (+12.5% vs yesterday)\n• **Top Store**: Downtown Flagship ($127,450 weekly)\n• **Forecast Accuracy**: MAPE 3.8% (improved)\n• **Alerts**: 4 active (2 critical)\n\nWould you like me to export this as PDF or send it via email?"
  return "I've analyzed your question against our current data. Based on the latest sales data and ML model outputs, here are my findings:\n\n• Overall performance is trending 8.3% above target\n• 4 stores are exceeding projections, 2 need attention\n• The ML forecast model confidence is at 96.2%\n\nWould you like me to dig deeper into any specific area?"
}
