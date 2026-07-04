
import { NavLink } from 'react-router-dom';
import { NAVIGATION } from '@/config/navigation';
import { useUiStore } from '@/shared/stores/ui.store';
import { cn } from '@/shared/lib/cn';
import { ChevronRight, LogOut } from 'lucide-react';

export function Sidebar() {
  const { sidebarCollapsed } = useUiStore();

  return (
    <aside
      className={cn(
        'h-screen flex flex-col bg-sidebar-bg border-r border-sidebar-border transition-all duration-300',
        sidebarCollapsed ? 'w-[var(--spacing-sidebar-collapsed)]' : 'w-[var(--spacing-sidebar)]'
      )}
    >
      <div className="h-[var(--spacing-topbar)] flex items-center justify-center border-b border-sidebar-border px-4">
        {sidebarCollapsed ? (
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white font-bold">
            IQ
          </div>
        ) : (
          <div className="flex items-center gap-2 w-full font-bold text-xl text-primary">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white text-sm">
              IQ
            </div>
            RetailIQ
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {NAVIGATION.map((item) => (
          <div key={item.id}>
            <NavLink
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md transition-colors',
                  isActive
                    ? 'bg-sidebar-active text-sidebar-active-text font-medium'
                    : 'text-foreground hover:bg-sidebar-hover'
                )
              }
              title={sidebarCollapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!sidebarCollapsed && (
                <div className="flex flex-1 justify-between items-center">
                  <span>{item.label}</span>
                  {item.children && <ChevronRight className="w-4 h-4 opacity-50" />}
                </div>
              )}
            </NavLink>
            {/* Simple sub-menu render - can be improved with disclosure later */}
            {!sidebarCollapsed && item.children && (
              <div className="ml-6 mt-1 pl-3 border-l border-border space-y-1">
                {item.children.map((child) => (
                  <NavLink
                    key={child.id}
                    to={child.path}
                    className={({ isActive }) =>
                      cn(
                        'block px-2 py-1.5 rounded-md text-sm transition-colors',
                        isActive
                          ? 'text-primary font-medium'
                          : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-hover'
                      )
                    }
                  >
                    {child.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <button
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-sidebar-hover transition-colors',
            sidebarCollapsed ? 'justify-center' : ''
          )}
          title={sidebarCollapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-5 h-5" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
