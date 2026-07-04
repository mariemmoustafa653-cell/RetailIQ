
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from '../CommandPalette';
import { OnboardingTour } from '../OnboardingTour';

export function AppShell() {
  return (
    <div className="flex h-screen bg-background overflow-hidden text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-muted/30">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
      <OnboardingTour />
    </div>
  );
}
