import { useState } from "react"
import { motion } from "framer-motion"
import {
  Brain, ShieldAlert, PackageCheck, Megaphone, DollarSign,
  ChevronRight, CheckCircle2, AlertTriangle, XCircle, Clock,
  ArrowRight, Flag, Zap, TrendingUp, BarChart3
} from "lucide-react"
import { PageHeader } from "@/shared/components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/Card"
import { Badge } from "@/shared/components/ui/Badge"
import { Button } from "@/shared/components/ui/Button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/Tabs"
import { cn } from "@/shared/lib/cn"

const priorityConfig = {
  critical: { color: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle, label: "Critical" },
  high: { color: "bg-warning/10 text-warning border-warning/20", icon: AlertTriangle, label: "High" },
  medium: { color: "bg-primary/10 text-primary border-primary/20", icon: Flag, label: "Medium" },
  low: { color: "bg-accent/10 text-accent border-accent/20", icon: CheckCircle2, label: "Low" },
}

const recommendations = [
  { id: 1, title: "Increase safety stock for Electronics", description: "Demand forecasted to spike by 35% next week due to upcoming promotion. Current stock will deplete by Thursday.", impact: "+$18,400 revenue protected", priority: "critical" as const, category: "inventory", confidence: 94 },
  { id: 2, title: 'Extend Summer Sale by 1 week', description: "Analysis shows 82% of promotion momentum remains. Extending could capture additional $8,200 in incremental revenue.", impact: "+$8,200 revenue", priority: "high" as const, category: "promotion", confidence: 87 },
  { id: 3, title: "Reallocate staff to Downtown Flagship", description: "Weekend forecast shows 45% higher traffic. Current staffing is insufficient for projected demand.", impact: "15% efficiency gain", priority: "high" as const, category: "operations", confidence: 91 },
  { id: 4, title: "Launch loyalty-member-only flash sale", description: "Loyalty segment shows 3.2x higher conversion rate. Targeted promotion predicted to drive $7,800 incremental.", impact: "+$7,800 revenue", priority: "medium" as const, category: "promotion", confidence: 78 },
  { id: 5, title: "Reduce order quantity for seasonal items", description: "End-of-season demand declining. Reducing orders by 20% prevents $5,200 in excess inventory cost.", impact: "-$5,200 cost saved", priority: "medium" as const, category: "inventory", confidence: 85 },
]

const risks = [
  { id: 1, title: "Industrial Zone revenue decline", severity: "high", probability: 78, impact: "-$12,300/week", description: "New competitor opened 500m away. Revenue dropped 12.3% this week with accelerating trend." },
  { id: 2, title: "Electronics supply chain disruption", severity: "medium", probability: 45, impact: "-$8,700 potential", description: "Key supplier reporting shipping delays of 5-7 days. 12 SKUs may be affected." },
  { id: 3, title: "Weather impact on weekend sales", severity: "low", probability: 35, impact: "-$3,200 potential", description: "Forecast shows rain on Saturday. Historical data shows 8% dip on rainy weekends." },
]

const inventorySuggestions = [
  { sku: "ELEC-TV-55-001", product: '55" Smart TV', store: "Downtown Flagship", currentStock: 8, reorderPoint: 15, suggestedOrder: 30, urgency: "critical" },
  { sku: "ELEC-LAP-PRO", product: "ProBook Laptop", store: "Downtown Flagship", currentStock: 12, reorderPoint: 20, suggestedOrder: 25, urgency: "high" },
  { sku: "HOME-BLD-MIX", product: "Stand Mixer Pro", store: "Mall of Emirates", currentStock: 5, reorderPoint: 8, suggestedOrder: 15, urgency: "high" },
  { sku: "FASH-SNK-RUN", product: "AirRun Sneakers", store: "Airport Terminal 3", currentStock: 18, reorderPoint: 25, suggestedOrder: 20, urgency: "medium" },
]

const promotionSuggestions = [
  { title: "Back-to-School Electronics Bundle", targetRevenue: "$18,500", roi: "3.2x", startDate: "Jul 15", confidence: 92 },
  { title: "Weekend Flash Sale — Home Appliances", targetRevenue: "$12,300", roi: "2.8x", startDate: "Jul 5", confidence: 88 },
  { title: "Loyalty Member Summer Exclusive", targetRevenue: "$7,800", roi: "4.1x", startDate: "Jul 10", confidence: 78 },
]

const actionCenter = [
  { id: 1, action: "Approve restock order: Electronics", status: "pending", assignee: "Supply Chain", dueDate: "Today" },
  { id: 2, action: "Extend Summer Sale promotion", status: "pending", assignee: "Marketing", dueDate: "Tomorrow" },
  { id: 3, action: "Adjust Saturday staffing schedule", status: "in-progress", assignee: "Operations", dueDate: "Jul 4" },
  { id: 4, action: "Review competitor pricing", status: "completed", assignee: "Pricing Team", dueDate: "Jul 2" },
]

const statusStyles: Record<string, string> = {
  pending: "bg-warning/10 text-warning",
  "in-progress": "bg-primary/10 text-primary",
  completed: "bg-accent/10 text-accent",
}

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

export default function DecisionCenterPage() {
  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <PageHeader title="Decision Center" description="AI-powered insights and actionable recommendations">
        <Badge variant="default" className="gap-1"><Brain className="h-3 w-3" /> AI Engine Active</Badge>
      </PageHeader>

      <motion.div variants={fadeUp}>
        <Tabs defaultValue="recommendations">
          <TabsList>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="risks">Risk Analysis</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="promotions">Promotions</TabsTrigger>
            <TabsTrigger value="actions">Action Center</TabsTrigger>
          </TabsList>

          {/* ─── Recommendations ─────────────────────────────────────────── */}
          <TabsContent value="recommendations" className="mt-4 space-y-3">
            {recommendations.map((rec) => {
              const pCfg = priorityConfig[rec.priority]
              return (
                <Card key={rec.id} className="hover:shadow-dropdown transition-shadow cursor-pointer group">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-4">
                      <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0 border", pCfg.color)}>
                        <pCfg.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-semibold">{rec.title}</h3>
                          <Badge variant="outline" className={cn("text-[10px]", pCfg.color)}>{pCfg.label}</Badge>
                          <Badge variant="secondary" className="text-[10px] capitalize">{rec.category}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs font-medium text-accent">{rec.impact}</span>
                          <span className="text-xs text-muted-foreground">Confidence: {rec.confidence}%</span>
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button variant="outline" size="sm" className="text-xs h-8">Dismiss</Button>
                        <Button size="sm" className="text-xs h-8">Take Action <ArrowRight className="h-3 w-3 ml-1" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </TabsContent>

          {/* ─── Risk Analysis ───────────────────────────────────────────── */}
          <TabsContent value="risks" className="mt-4 space-y-3">
            {risks.map((risk) => (
              <Card key={risk.id}>
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0 border", priorityConfig[risk.severity as keyof typeof priorityConfig]?.color || priorityConfig.medium.color)}>
                      <ShieldAlert className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold">{risk.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{risk.description}</p>
                      <div className="flex items-center gap-6 mt-3">
                        <div>
                          <span className="text-xs text-muted-foreground">Probability</span>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-warning rounded-full" style={{ width: `${risk.probability}%` }} />
                            </div>
                            <span className="text-xs font-medium">{risk.probability}%</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground">Revenue Impact</span>
                          <p className="text-sm font-semibold text-destructive mt-0.5">{risk.impact}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* ─── Inventory ───────────────────────────────────────────────── */}
          <TabsContent value="inventory" className="mt-4">
            <Card>
              <CardContent className="pt-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="pb-3 font-medium text-muted-foreground">SKU</th>
                        <th className="pb-3 font-medium text-muted-foreground">Product</th>
                        <th className="pb-3 font-medium text-muted-foreground">Store</th>
                        <th className="pb-3 font-medium text-muted-foreground text-right">Stock</th>
                        <th className="pb-3 font-medium text-muted-foreground text-right">Reorder Point</th>
                        <th className="pb-3 font-medium text-muted-foreground text-right">Suggested Order</th>
                        <th className="pb-3 font-medium text-muted-foreground">Urgency</th>
                        <th className="pb-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventorySuggestions.map((item) => (
                        <tr key={item.sku} className="border-b last:border-b-0 hover:bg-muted/50 transition-colors">
                          <td className="py-3 font-mono text-xs">{item.sku}</td>
                          <td className="py-3 font-medium">{item.product}</td>
                          <td className="py-3 text-muted-foreground">{item.store}</td>
                          <td className={cn("py-3 text-right font-medium", item.currentStock < item.reorderPoint ? "text-destructive" : "")}>{item.currentStock}</td>
                          <td className="py-3 text-right">{item.reorderPoint}</td>
                          <td className="py-3 text-right font-semibold text-primary">{item.suggestedOrder}</td>
                          <td className="py-3"><Badge variant={item.urgency === "critical" ? "destructive" : item.urgency === "high" ? "warning" : "secondary"} className="text-[10px] capitalize">{item.urgency}</Badge></td>
                          <td className="py-3"><Button variant="outline" size="sm" className="text-xs h-7">Order</Button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Promotions ──────────────────────────────────────────────── */}
          <TabsContent value="promotions" className="mt-4 space-y-3">
            {promotionSuggestions.map((promo, i) => (
              <Card key={i}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/20">
                        <Megaphone className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">{promo.title}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>Target: {promo.targetRevenue}</span>
                          <span>ROI: {promo.roi}</span>
                          <span>Start: {promo.startDate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs text-muted-foreground">Confidence</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-accent rounded-full" style={{ width: `${promo.confidence}%` }} />
                          </div>
                          <span className="text-xs font-medium">{promo.confidence}%</span>
                        </div>
                      </div>
                      <Button size="sm" className="text-xs h-8">Launch</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* ─── Action Center ───────────────────────────────────────────── */}
          <TabsContent value="actions" className="mt-4">
            <Card>
              <CardContent className="pt-4 space-y-2">
                {actionCenter.map((action) => (
                  <div key={action.id} className="flex items-center gap-4 p-3 rounded-lg border bg-muted/30">
                    <div className={cn("h-2 w-2 rounded-full shrink-0", action.status === "completed" ? "bg-accent" : action.status === "in-progress" ? "bg-primary" : "bg-warning")} />
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium", action.status === "completed" && "line-through text-muted-foreground")}>{action.action}</p>
                      <p className="text-xs text-muted-foreground">{action.assignee} · Due: {action.dueDate}</p>
                    </div>
                    <Badge variant="outline" className={cn("text-[10px] capitalize", statusStyles[action.status])}>{action.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
