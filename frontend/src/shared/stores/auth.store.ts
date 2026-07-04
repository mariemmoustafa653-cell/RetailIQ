import { create } from 'zustand';
import { type AppRole, ROLES } from '@/config/constants';

interface User {
  id: string;
  name: string;
  email: string;
  role: AppRole;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: {
    id: 'usr_mock123',
    name: 'Sarah Executive',
    email: 'sarah@retailiq.com',
    role: ROLES.ADMIN, // Defaulting to Admin for mockup purposes
  },
  isAuthenticated: true,
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));
