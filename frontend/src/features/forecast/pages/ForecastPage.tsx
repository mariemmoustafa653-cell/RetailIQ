import { useState } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp, Calendar, MapPin, ShoppingCart, Layers, ChevronRight,
  Download, BookOpen, Lightbulb, BarChart3, AlertCircle, CheckCircle2
} from "lucide-react"
import { PageHeader, SectionHeader } from "@/shared/components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/Card"
import { Badge } from "@/shared/components/ui/Badge"
import { Button } from "@/shared/components/ui/Button"
import { Input } from "@/shared/components/ui/Input"
import { ForecastTrendChart } from "@/shared/components/charts/Charts"
import { cn } from "@/shared/lib/cn"

const forecastResult = {
  predictedSales: "$72,180",
  confidence: 96.2,
  range: { low: "$68,400", high: "$76,100" },
  mape: 3.8,
}

const forecastData = [
  { name: "Mon", actual: 8200, forecast: 8200 }, { name: "Tue", actual: 7900, forecast: 8100 },
  { name: "Wed", actual: 8600, forecast: 8400 }, { name: "Thu", actual: 9200, forecast: 8800 },
  { name: "Fri", actual: 11300, forecast: 10500 }, { name: "Sat", forecast: 12800 }, { name: "Sun", forecast: 9600 },
]

const featureImportance = [
  { name: "Day of Week", importance: 0.28 }, { name: "Previous Sales", importance: 0.22 },
  { name: "Promotion Active", importance: 0.18 }, { name: "Season", importance: 0.14 },
  { name: "Weather", importance: 0.10 }, { name: "Holiday", importance: 0.05 }, { name: "Competition", importance: 0.03 },
]

const businessImpact = [
  { label: "Expected revenue change", value: "+$4,638", direction: "up" },
  { label: "Staffing recommendation", value: "12 associates", direction: "neutral" },
  { label: "Inventory needed", value: "340 units", direction: "neutral" },
]

const recommendations = [
  { title: "Increase electronics display space", reason: "Electronics category predicted to surge 22% this weekend", priority: "high" },
  { title: "Schedule additional staff for Saturday peak", reason: "Forecast shows 45% higher traffic than average Saturday", priority: "high" },
  { title: "Pre-order seasonal inventory", reason: "Back-to-school demand expected to rise in 2 weeks", priority: "medium" },
]

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

export default function ForecastPage() {
  const [isRunning, setIsRunning] = useState(false)

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <PageHeader title="Forecast Workspace" description="AI-powered demand prediction and business planning">
        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" /> Export Results</Button>
        <Button variant="outline" size="sm"><BookOpen className="h-4 w-4 mr-2" /> Methodology</Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── Left: Input Panel ───────────────────────────────────────────── */}
        <motion.div variants={fadeUp} className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Forecast Parameters</CardTitle>
              <CardDescription>Configure the prediction inputs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Store</label>
                <div className="flex items-center gap-2 p-2.5 rounded-md border bg-muted/30 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  Downtown Flagship
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Forecast Period</label>
                <div className="flex items-center gap-2 p-2.5 rounded-md border bg-muted/30 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  Next 7 Days
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Product Category</label>
                <div className="flex items-center gap-2 p-2.5 rounded-md border bg-muted/30 text-sm">
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  All Categories
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Model</label>
                <div className="flex items-center gap-2 p-2.5 rounded-md border bg-muted/30 text-sm">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                  XGBoost Ensemble v3.2
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="promo-toggle" className="rounded" defaultChecked />
                <label htmlFor="promo-toggle" className="text-sm">Include active promotions</label>
              </div>
              <Button className="w-full" onClick={() => setIsRunning(true)}>
                <TrendingUp className="h-4 w-4 mr-2" /> Run Forecast
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* ─── Right: Results Panel ────────────────────────────────────────── */}
        <motion.div variants={fadeUp} className="lg:col-span-2 space-y-4">
          {/* Prediction Result */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-primary">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-muted-foreground">Predicted Sales</p>
                <p className="text-2xl font-bold mt-1">{forecastResult.predictedSales}</p>
                <p className="text-xs text-muted-foreground mt-1">{forecastResult.range.low} — {forecastResult.range.high}</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-accent">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-muted-foreground">Confidence</p>
                <p className="text-2xl font-bold mt-1">{forecastResult.confidence}%</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${forecastResult.confidence}%` }} />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-warning">
              <CardContent className="pt-5">
                <p className="text-xs font-medium text-muted-foreground">Model Accuracy (MAPE)</p>
                <p className="text-2xl font-bold mt-1">{forecastResult.mape}%</p>
                <p className="text-xs text-accent mt-1">↓ 0.4pp improvement</p>
              </CardContent>
            </Card>
          </div>

          {/* Forecast Chart */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Forecast Chart</CardTitle>
                <Badge variant="outline" className="text-xs">7-Day Prediction</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ForecastTrendChart data={forecastData} />
            </CardContent>
          </Card>

          {/* Feature Importance */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-warning" />
                <CardTitle className="text-base">Feature Importance</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {featureImportance.map((f) => (
                <div key={f.name} className="flex items-center gap-3">
                  <span className="text-sm w-36 shrink-0">{f.name}</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${f.importance * 100}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-10 text-right">{(f.importance * 100).toFixed(0)}%</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Business Impact + Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Business Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {businessImpact.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className={cn("text-sm font-semibold", item.direction === "up" ? "text-accent" : "")}>{item.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recommendations.map((rec, i) => (
                  <div key={i} className="p-3 rounded-lg border bg-muted/30">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className={cn("h-4 w-4 mt-0.5 shrink-0", rec.priority === "high" ? "text-destructive" : "text-warning")} />
                      <div>
                        <p className="text-sm font-medium">{rec.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{rec.reason}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
