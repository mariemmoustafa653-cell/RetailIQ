import { useState } from "react"
import { motion } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import { FileText, Download, Plus, Clock, CheckCircle, FileEdit } from "lucide-react"
import { PageHeader } from "@/shared/components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/Card"
import { Button } from "@/shared/components/ui/Button"
import { Badge } from "@/shared/components/ui/Badge"
import { DataTable, type ColumnDef } from "@/shared/components/ui/DataTable"
import { ReportsService, type Report } from "@/shared/api/mock/dashboard.service"

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" | "warning"; icon: React.ElementType }> = {
  completed: { label: "Completed", variant: "default", icon: CheckCircle },
  scheduled: { label: "Scheduled", variant: "warning", icon: Clock },
  draft: { label: "Draft", variant: "secondary", icon: FileEdit },
}

const columns: ColumnDef<Report>[] = [
  {
    header: "Report Name",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <FileText className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="font-medium text-sm">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.type}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Created By",
    accessorKey: "createdBy",
  },
  {
    header: "Date",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {new Date(row.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </span>
    ),
  },
  {
    header: "Status",
    cell: ({ row }) => {
      const cfg = statusConfig[row.status]
      return (
        <Badge variant={cfg.variant} className="gap-1">
          <cfg.icon className="h-3 w-3" />
          {cfg.label}
        </Badge>
      )
    },
  },
  {
    header: "Size",
    accessorKey: "size",
  },
  {
    header: "",
    cell: ({ row }) => row.status === "completed" ? (
      <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
        <Download className="h-3.5 w-3.5" /> Download
      </Button>
    ) : null,
  },
]

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: ReportsService.getReports,
  })

  const filtered = reports.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const pageSize = 5
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <PageHeader
          title="Reports Center"
          description="View, generate, and schedule enterprise reports."
        >
          <Button>
            <Plus className="h-4 w-4 mr-2" /> New Report
          </Button>
        </PageHeader>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-xl font-bold">{reports.filter(r => r.status === 'completed').length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Scheduled</p>
              <p className="text-xl font-bold">{reports.filter(r => r.status === 'scheduled').length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
              <FileEdit className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Drafts</p>
              <p className="text-xl font-bold">{reports.filter(r => r.status === 'draft').length}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Reports Table */}
      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Reports</CardTitle>
            <CardDescription>Browse and download generated reports.</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={paginated}
              isLoading={isLoading}
              searchPlaceholder="Search reports..."
              onSearch={(q) => { setSearchQuery(q); setPage(1) }}
              pagination={{
                pageIndex: page,
                pageSize,
                pageCount: Math.ceil(filtered.length / pageSize),
                totalRecords: filtered.length,
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
