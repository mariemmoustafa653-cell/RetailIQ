import { useState } from "react"
import { motion } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import {
  DollarSign, TrendingUp, TrendingDown, Package, Users,
  AlertTriangle, CheckCircle2, RotateCcw, Play, Info
} from "lucide-react"
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/Card"
import { Button } from "@/shared/components/ui/Button"
import { Badge } from "@/shared/components/ui/Badge"
import { PageHeader } from "@/shared/components/ui/PageHeader"
import { Skeleton } from "@/shared/components/ui/Skeleton"
import { WhatIfService, type WhatIfParams, type SimulationResult } from "../services/whatif.service"
import { cn } from "@/shared/lib/cn"

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

const DEFAULT_PARAMS: WhatIfParams = {
  priceChangePercent: 0,
  marketingSpendChange: 0,
  inventoryLevelChange: 0,
  promotionIntensity: 30,
  seasonalityFactor: 1.0,
}

function SliderField({
  label, value, onChange, min, max, step = 1, unit = "%", description,
}: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number; unit?: string; description?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className={cn(
          "text-sm font-bold tabular-nums",
          value > 0 ? "text-emerald-600" : value < 0 ? "text-red-500" : "text-muted-foreground"
        )}>
          {value > 0 ? "+" : ""}{value}{unit}
        </span>
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
      />
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  )
}

function KpiCard({
  title, value, changePercent, icon: Icon, prefix = "$", isLoading,
}: {
  title: string; value: number; changePercent: number;
  icon: React.ElementType; prefix?: string; isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <Card><CardContent className="py-4 space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-20" />
      </CardContent></Card>
    )
  }
  const isPositive = changePercent >= 0
  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold tracking-tight">
          {prefix}{value.toLocaleString()}
        </p>
        <div className={cn(
          "flex items-center gap-1 text-xs mt-1",
          isPositive ? "text-emerald-600" : "text-red-500"
        )}>
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          <span>{isPositive ? "+" : ""}{changePercent}% vs baseline</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function WhatIfPage() {
  const [params, setParams] = useState<WhatIfParams>(DEFAULT_PARAMS)
  const [submittedParams, setSubmittedParams] = useState<WhatIfParams | null>(null)

  const { data: result, isLoading, isFetching } = useQuery<SimulationResult>({
    queryKey: ['whatif-simulation', submittedParams],
    queryFn: () => WhatIfService.simulate(submittedParams!),
    enabled: submittedParams !== null,
  })

  const handleRunSimulation = () => setSubmittedParams({ ...params })
  const handleReset = () => { setParams(DEFAULT_PARAMS); setSubmittedParams(null) }

  const updateParam = <K extends keyof WhatIfParams>(key: K, value: WhatIfParams[K]) =>
    setParams((p) => ({ ...p, [key]: value }))

  const hasResult = !!result && !isLoading

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <PageHeader
          title="What-If Analysis"
          description="Simulate business scenarios and see their projected impact on revenue, margins, and inventory."
        >
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset
            </Button>
            <Button onClick={handleRunSimulation} disabled={isFetching}>
              <Play className="h-4 w-4 mr-2" />
              {isFetching ? "Running…" : "Run Simulation"}
            </Button>
          </div>
        </PageHeader>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ─── Parameter Panel ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-4">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="text-base">Scenario Parameters</CardTitle>
              <CardDescription>Adjust levers and run the simulation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <SliderField
                label="Price Change"
                value={params.priceChangePercent}
                onChange={(v) => updateParam("priceChangePercent", v)}
                min={-30} max={30}
                description="Applies constant-elasticity demand model (ε = -1.3)"
              />
              <SliderField
                label="Marketing Spend"
                value={params.marketingSpendChange}
                onChange={(v) => updateParam("marketingSpendChange", v)}
                min={-100} max={200}
                description="Diminishing returns modeled via √ function"
              />
              <SliderField
                label="Inventory Level"
                value={params.inventoryLevelChange}
                onChange={(v) => updateParam("inventoryLevelChange", v)}
                min={-50} max={50}
                description="Below -30% triggers stockout risk"
              />
              <SliderField
                label="Promotion Intensity"
                value={params.promotionIntensity}
                onChange={(v) => updateParam("promotionIntensity", v)}
                min={0} max={100}
                description="Logistic saturation — diminishing lift past 60"
              />
              <SliderField
                label="Seasonality Factor"
                value={params.seasonalityFactor}
                onChange={(v) => updateParam("seasonalityFactor", v)}
                min={0.5} max={2.0} step={0.1} unit="x"
                description="1.0 = normal, >1.0 = peak season"
              />

              <div className="pt-2">
                <Button className="w-full" onClick={handleRunSimulation} disabled={isFetching}>
                  <Play className="h-4 w-4 mr-2" />
                  {isFetching ? "Simulating…" : "Run Simulation"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ─── Results Panel ─── */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          {!submittedParams && (
            <Card>
              <CardContent className="py-16 text-center">
                <Info className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold">Adjust Parameters & Run</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                  Configure the scenario levers on the left, then click <strong>Run Simulation</strong> to see
                  the projected impact on your retail metrics.
                </p>
              </CardContent>
            </Card>
          )}

          {submittedParams && (
            <>
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard
                  title="Projected Revenue"
                  value={result?.projectedRevenue ?? 0}
                  changePercent={result?.revenueChangePercent ?? 0}
                  icon={DollarSign}
                  isLoading={isLoading}
                />
                <KpiCard
                  title="Projected Margin"
                  value={result?.projectedMargin ?? 0}
                  changePercent={result?.marginChangePercent ?? 0}
                  icon={TrendingUp}
                  isLoading={isLoading}
                />
                <KpiCard
                  title="Units Sold"
                  value={result?.projectedUnitsSold ?? 0}
                  changePercent={result?.unitsSoldChangePercent ?? 0}
                  icon={Package}
                  prefix=""
                  isLoading={isLoading}
                />
                <KpiCard
                  title="Customer Traffic"
                  value={result?.customerTrafficChange ?? 0}
                  changePercent={result?.customerTrafficChange ?? 0}
                  icon={Users}
                  prefix=""
                  isLoading={isLoading}
                />
              </div>

              {/* Risk + ROI + Recommendation Row */}
              {hasResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="py-4 flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-lg flex items-center justify-center",
                        result.stockoutRisk === 'High' ? 'bg-red-100 text-red-600' :
                        result.stockoutRisk === 'Medium' ? 'bg-amber-100 text-amber-600' :
                        'bg-emerald-100 text-emerald-600'
                      )}>
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Stockout Risk</p>
                        <p className="font-bold">{result.stockoutRisk}</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="py-4 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Return on Investment</p>
                        <p className="font-bold">{result.roi}x</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="py-4 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Recommendation</p>
                        <p className="font-semibold text-sm leading-snug">{result.recommendedAction}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Weekly Projection Chart */}
              {hasResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">8-Week Revenue Projection</CardTitle>
                    <CardDescription>Baseline vs. simulated scenario</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={result.weeklyProjection}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis dataKey="week" className="text-xs" tick={{ fontSize: 12 }} />
                          <YAxis className="text-xs" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
                          <Tooltip
                            contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                            formatter={(value: number) => [`$${value.toLocaleString()}`, undefined]}
                          />
                          <Legend />
                          <Line type="monotone" dataKey="baseline" name="Baseline" stroke="#94a3b8" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                          <Line type="monotone" dataKey="simulated" name="Simulated" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Impact Breakdown Chart */}
              {hasResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Impact Breakdown by Factor</CardTitle>
                    <CardDescription>Contribution of each lever to the overall revenue change</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.impactBreakdown} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${v}%`} />
                          <YAxis type="category" dataKey="factor" width={140} tick={{ fontSize: 12 }} />
                          <Tooltip
                            contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                            formatter={(value: number) => [`${value}%`, 'Impact']}
                          />
                          <ReferenceLine x={0} stroke="#64748b" />
                          <Bar dataKey="impact" fill="#2563eb" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}
