import { create } from 'zustand';
import type { MapInfo, Position, PathData, LocationCode, RobotInfo } from '../types';

interface AppState {
  // Auth
  isLoggedIn: boolean;
  username: string;
  password: string;
  rememberPassword: boolean;
  login: (username: string, password: string) => void;
  logout: () => void;
  setRememberPassword: (remember: boolean) => void;

  // Mapping
  isMapping: boolean;
  setIsMapping: (v: boolean) => void;

  // Map list
  mapList: MapInfo[];
  addMap: (map: MapInfo) => void;
  currentMapId: string | null;
  setCurrentMapId: (id: string | null) => void;

  // Editor state
  currentMap: MapInfo | null;
  setCurrentMap: (map: MapInfo | null) => void;
  selectedElementType: 'position' | 'path' | null;
  setSelectedElementType: (t: 'position' | 'path' | null) => void;
  positions: Position[];
  paths: PathData[];
  locationCodes: LocationCode[];
  addPosition: (p: Position) => void;
  updatePosition: (id: string, p: Partial<Position>) => void;
  deletePosition: (id: string) => void;
  addPath: (p: PathData) => void;
  updatePath: (id: string, p: Partial<PathData>) => void;
  deletePath: (id: string) => void;

  // Editor selection
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;

  // Robot list for distribution
  robotList: RobotInfo[];

  // TF coordinates
  tfX: number;
  tfY: number;
  tfZ: number;
  tfYaw: number;
  updateTf: (x: number, y: number, z: number, yaw: number) => void;
}

// Load saved state
const savedUsername = localStorage.getItem('saved_username') || '';
const savedPassword = localStorage.getItem('saved_password') || '';
const savedRemember = localStorage.getItem('remember_password') === 'true';

export const useStore = create<AppState>((set) => ({
  // Auth
  isLoggedIn: false,
  username: savedUsername,
  password: savedPassword,
  rememberPassword: savedRemember,
  login: (username, password) => {
    set({ isLoggedIn: true, username, password });
    const state = useStore.getState();
    if (state.rememberPassword) {
      localStorage.setItem('saved_username', username);
      localStorage.setItem('saved_password', password);
    }
  },
  logout: () => set({ isLoggedIn: false, username: '', password: '' }),
  setRememberPassword: (remember) => {
    set({ rememberPassword: remember });
    localStorage.setItem('remember_password', String(remember));
    if (!remember) {
      localStorage.removeItem('saved_username');
      localStorage.removeItem('saved_password');
    }
  },

  // Mapping
  isMapping: false,
  setIsMapping: (v) => set({ isMapping: v }),

  // Map list
  mapList: [],
  addMap: (map) => set((s) => ({ mapList: [...s.mapList, map] })),
  currentMapId: null,
  setCurrentMapId: (id) => set({ currentMapId: id }),

  // Editor
  currentMap: null,
  setCurrentMap: (map) => set({ currentMap: map, selectedElementId: null }),
  selectedElementType: null,
  setSelectedElementType: (t) => set({ selectedElementType: t }),
  positions: [],
  paths: [],
  locationCodes: [],
  addPosition: (p) => set((s) => ({ positions: [...s.positions, p] })),
  updatePosition: (id, partial) =>
    set((s) => ({
      positions: s.positions.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    })),
  deletePosition: (id) =>
    set((s) => ({
      positions: s.positions.filter((p) => p.id !== id),
      selectedElementId: s.selectedElementId === id ? null : s.selectedElementId,
    })),
  addPath: (p) => set((s) => ({ paths: [...s.paths, p] })),
  updatePath: (id, partial) =>
    set((s) => ({
      paths: s.paths.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    })),
  deletePath: (id) =>
    set((s) => ({
      paths: s.paths.filter((p) => p.id !== id),
      selectedElementId: s.selectedElementId === id ? null : s.selectedElementId,
    })),
  selectedElementId: null,
  setSelectedElementId: (id) => set({ selectedElementId: id }),

  // Robots
  robotList: [
    { id: 'r1', name: 'Robot-001' },
    { id: 'r2', name: 'Robot-002' },
    { id: 'r3', name: 'Robot-003' },
  ],

  // TF
  tfX: 0,
  tfY: 0,
  tfZ: 0,
  tfYaw: 0,
  updateTf: (x, y, z, yaw) => set({ tfX: x, tfY: y, tfZ: z, tfYaw: yaw }),
}));
