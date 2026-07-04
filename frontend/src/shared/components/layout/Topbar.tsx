import { useState } from 'react';
import { useUiStore } from '@/shared/stores/ui.store';
import { useNotificationStore } from '@/shared/stores/notification.store';
import { useAuthStore } from '@/shared/stores/auth.store';
import { Menu, Bell, Search, Sun, Moon, User } from 'lucide-react';

export function Topbar() {
  const { toggleSidebar, theme, toggleTheme } = useUiStore();
  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotificationStore();
  const { user } = useAuthStore();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  return (
    <header className="h-[var(--spacing-topbar)] bg-topbar-bg border-b border-topbar-border flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        {/* Simple Breadcrumb stub */}
        <div className="hidden sm:flex items-center text-sm text-muted-foreground">
          <span>RetailIQ</span>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">Dashboard</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden md:flex relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search anything... (Cmd+K)"
            className="pl-9 pr-4 py-1.5 bg-muted rounded-md text-sm w-64 focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="relative">
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-topbar-bg flex items-center justify-center text-[10px] text-white">
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-popover text-popover-foreground rounded-xl shadow-dialog border z-50">
              <div className="p-4 border-b flex items-center justify-between">
                <h4 className="font-semibold">Notifications</h4>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-xs text-primary hover:underline">
                    Mark all as read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    No new notifications
                  </div>
                ) : (
                  <div className="divide-y">
                    {notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-4 flex gap-3 hover:bg-muted/50 cursor-pointer transition-colors ${!notif.isRead ? 'bg-primary/5' : ''}`}
                        onClick={() => markAsRead(notif.id)}
                      >
                        <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                          notif.type === 'error' ? 'bg-destructive' : 
                          notif.type === 'success' ? 'bg-emerald-500' : 'bg-primary'
                        }`} />
                        <div>
                          <p className={`text-sm ${!notif.isRead ? 'font-semibold' : 'font-medium'}`}>{notif.title}</p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notif.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-2 opacity-70">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary cursor-pointer border border-primary/20 hover:bg-primary/20 transition-colors ml-2">
          {user?.name.charAt(0) || <User className="w-4 h-4" />}
        </div>
      </div>
    </header>
  );
}
