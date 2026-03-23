import { create } from 'zustand';
import api from '../services/api';

interface OwnerStore {
  user: any; token: string | null; loaded: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useOwnerStore = create<OwnerStore>((set) => ({
  user: null, token: null, loaded: false,
  loadFromStorage: () => {
    const token = localStorage.getItem('owner_token');
    const user = localStorage.getItem('owner_user');
    if (token && user) set({ token, user: JSON.parse(user), loaded: true });
    else set({ loaded: true });
  },
  login: async (username, password) => {
    const { data } = await api.post('/auth/login', { identity: username, password, role: 'owner' });
    localStorage.setItem('owner_token', data.token);
    localStorage.setItem('owner_user', JSON.stringify(data.user));
    set({ token: data.token, user: data.user });
  },
  logout: () => { localStorage.removeItem('owner_token'); localStorage.removeItem('owner_user'); set({ token: null, user: null }); },
}));