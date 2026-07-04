import { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { NAVIGATION } from "@/config/navigation"
import { cn } from "@/shared/lib/cn"
import {
  Search, ArrowRight, BarChart3, FileText, Settings, Bot,
  TrendingUp, Layers, Zap, Moon, Sun, Command
} from "lucide-react"
import { useUiStore } from "@/shared/stores/ui.store"

interface CommandItem {
  id: string
  label: string
  description?: string
  icon: React.ElementType
  action: () => void
  group: string
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const { toggleTheme, theme } = useUiStore()

  // Build the list of command items
  const items: CommandItem[] = useMemo(() => {
    const navItems: CommandItem[] = NAVIGATION.flatMap((item) => {
      const base: CommandItem = {
        id: `nav-${item.id}`,
        label: item.label,
        description: `Navigate to ${item.label}`,
        icon: item.icon,
        action: () => { navigate(item.path); setOpen(false) },
        group: "Navigation",
      }
      const children = (item.children ?? []).map((c) => ({
        id: `nav-${c.id}`,
        label: c.label,
        description: `Navigate to ${item.label} → ${c.label}`,
        icon: item.icon,
        action: () => { navigate(c.path); setOpen(false) },
        group: "Navigation",
      }))
      return [base, ...children]
    })

    const quickActions: CommandItem[] = [
      { id: "qa-theme", label: `Switch to ${theme === "light" ? "Dark" : "Light"} Mode`, icon: theme === "light" ? Moon : Sun, action: () => { toggleTheme(); setOpen(false) }, group: "Quick Actions" },
      { id: "qa-report", label: "Generate Report", icon: FileText, description: "Create a new analytics report", action: () => { navigate("/reports"); setOpen(false) }, group: "Quick Actions" },
      { id: "qa-forecast", label: "Run Forecast", icon: TrendingUp, description: "Launch a new sales forecast", action: () => { navigate("/forecast"); setOpen(false) }, group: "Quick Actions" },
      { id: "qa-assistant", label: "Ask AI Assistant", icon: Bot, description: "Open the AI chat", action: () => { navigate("/ai-assistant"); setOpen(false) }, group: "Quick Actions" },
    ]

    return [...navItems, ...quickActions]
  }, [navigate, toggleTheme, theme])

  const filtered = useMemo(() => {
    if (!query) return items
    const lower = query.toLowerCase()
    return items.filter(
      (i) => i.label.toLowerCase().includes(lower) || i.description?.toLowerCase().includes(lower)
    )
  }, [items, query])

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Keyboard shortcut listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
        setQuery("")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Arrow / Enter key navigation within the palette
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].action()
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, filtered, selectedIndex])

  // Group filtered results
  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>()
    filtered.forEach((item) => {
      const arr = map.get(item.group) || []
      arr.push(item)
      map.set(item.group, arr)
    })
    return map
  }, [filtered])

  let globalIdx = 0

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-xl"
          >
            <div className="rounded-xl border bg-card shadow-dialog overflow-hidden">
              {/* Input */}
              <div className="flex items-center border-b px-4 gap-3">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search…"
                  className="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="hidden sm:inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-72 overflow-y-auto py-2">
                {filtered.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">No results found.</div>
                )}
                {Array.from(groups.entries()).map(([group, groupItems]) => (
                  <div key={group}>
                    <div className="px-4 py-1.5 text-xs font-medium text-muted-foreground">{group}</div>
                    {groupItems.map((item) => {
                      const idx = globalIdx++
                      return (
                        <button
                          key={item.id}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={cn(
                            "flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors",
                            idx === selectedIndex ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                          )}
                        >
                          <item.icon className="h-4 w-4 shrink-0 opacity-60" />
                          <div className="flex flex-col items-start flex-1 min-w-0">
                            <span className="font-medium truncate">{item.label}</span>
                            {item.description && (
                              <span className="text-xs text-muted-foreground truncate">{item.description}</span>
                            )}
                          </div>
                          {idx === selectedIndex && <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-40" />}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="border-t px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">↑↓</kbd> Navigate</span>
                <span className="flex items-center gap-1"><kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">↵</kbd> Select</span>
                <span className="flex items-center gap-1"><kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">esc</kbd> Close</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
