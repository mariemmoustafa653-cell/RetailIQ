import { useState } from "react"
import { motion } from "framer-motion"
import { Shield, Bell, Key, Database, Activity, ShieldAlert, Monitor, User as UserIcon, LogOut } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/Card"
import { Button } from "@/shared/components/ui/Button"
import { Badge } from "@/shared/components/ui/Badge"
import { PageHeader } from "@/shared/components/ui/PageHeader"
import { RequirePermission } from "@/shared/components/RequirePermission"
import { PERMISSIONS } from "@/shared/lib/permissions"
import { useAuthStore } from "@/shared/stores/auth.store"
import { useUiStore } from "@/shared/stores/ui.store"

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }

const settingsTabs = [
  { id: "profile", label: "Profile & Appearance", icon: UserIcon },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "api", label: "API Keys", icon: Key },
  { id: "data", label: "Data Management", icon: Database },
  { id: "audit", label: "Audit Logs", icon: Activity, adminOnly: true },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile")
  const { user, logout } = useAuthStore()
  const { theme, setTheme } = useUiStore()

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      <motion.div variants={fadeUp}>
        <PageHeader
          title="Settings & Preferences"
          description="Manage your account settings, security preferences, and enterprise configuration."
        >
          <Button variant="destructive" onClick={logout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </PageHeader>
      </motion.div>

      <motion.div variants={fadeUp} className="flex flex-col md:flex-row gap-6">
        {/* Settings Navigation Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col space-y-1">
            {settingsTabs.map((tab) => {
              if (tab.adminOnly) {
                return (
                  <RequirePermission key={tab.id} permission={PERMISSIONS.VIEW_AUDIT_LOGS}>
                    <button
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      }`}
                    >
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  </RequirePermission>
                )
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Settings Content Area */}
        <div className="flex-1 space-y-6">
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle>Profile & Appearance</CardTitle>
                <CardDescription>Update your personal details and UI preferences.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold mb-2">User Profile</h4>
                  <div className="p-4 border rounded-lg bg-muted/20 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-lg font-bold">
                      {user?.name.charAt(0) || "U"}
                    </div>
                    <div>
                      <p className="font-medium">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email} • {user?.role}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-3">Theme Preference</h4>
                  <div className="flex gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`flex-1 p-4 border rounded-xl flex flex-col items-center gap-3 transition-all ${
                        theme === "light" ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-foreground/20"
                      }`}
                    >
                      <div className="h-20 w-full rounded-md bg-[#f8fafc] border shadow-sm p-2 flex flex-col gap-2">
                        <div className="h-2 w-1/3 bg-slate-200 rounded" />
                        <div className="h-6 w-full bg-white border rounded shadow-sm" />
                      </div>
                      <span className="text-sm font-medium">Light</span>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`flex-1 p-4 border rounded-xl flex flex-col items-center gap-3 transition-all ${
                        theme === "dark" ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-foreground/20"
                      }`}
                    >
                      <div className="h-20 w-full rounded-md bg-slate-950 border border-slate-800 shadow-sm p-2 flex flex-col gap-2">
                        <div className="h-2 w-1/3 bg-slate-800 rounded" />
                        <div className="h-6 w-full bg-slate-900 border border-slate-800 rounded shadow-sm" />
                      </div>
                      <span className="text-sm font-medium">Dark</span>
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Manage your password, 2FA, and active sessions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <ShieldAlert className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Two-Factor Authentication</h4>
                      <p className="text-sm text-muted-foreground mt-1">Add an extra layer of security to your account.</p>
                    </div>
                  </div>
                  <Button variant="outline">Enable</Button>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Active Sessions</h4>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                    <div className="flex items-start gap-4">
                      <Monitor className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Windows PC • Chrome</p>
                        <p className="text-xs text-muted-foreground mt-0.5">San Francisco, CA • Active now</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30">Current</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "audit" && (
            <Card>
              <CardHeader>
                <CardTitle>Audit Logs</CardTitle>
                <CardDescription>View all system activity and security events across the organization.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { event: "What-If Simulation Run", user: "Sarah Executive", time: "10 minutes ago", risk: "Low" },
                    { event: "Promotion Strategy Approved", user: "John Manager", time: "2 hours ago", risk: "Medium" },
                    { event: "System Login", user: "Sarah Executive", time: "5 hours ago", risk: "Low" },
                    { event: "API Key Generated", user: "Admin", time: "1 day ago", risk: "High" },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg text-sm bg-card hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="font-medium">{log.event}</p>
                        <p className="text-xs text-muted-foreground mt-1">{log.user} • {log.time}</p>
                      </div>
                      <Badge variant={log.risk === 'High' ? 'destructive' : log.risk === 'Medium' ? 'warning' : 'outline'}>
                        {log.risk} Risk
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {["notifications", "api", "data"].includes(activeTab) && (
            <Card>
              <CardHeader>
                <CardTitle className="capitalize">{activeTab} Settings</CardTitle>
                <CardDescription>Configure your {activeTab} preferences for the platform.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-48 rounded-lg border-2 border-dashed flex flex-col items-center justify-center text-muted-foreground">
                  <p className="text-sm">This section is under construction.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
