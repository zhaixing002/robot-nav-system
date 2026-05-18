import { create } from 'zustand';
import type { MapInfo, Position, PathData, LocationCode, RobotInfo, NavPosition, SystemUser, RobotNavStatus } from '../types';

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
  updateMapName: (id: string, name: string) => void;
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

  // Robot navigation status
  robotStatus: RobotNavStatus;
  updateTime: string;
  setRobotStatus: (status: RobotNavStatus) => void;

  // Navigation target positions
  navPositions: NavPosition[];

  // System users
  systemUsers: SystemUser[];
  addSystemUser: (user: SystemUser) => void;
  deleteSystemUser: (id: string) => void;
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
  updateMapName: (id, name) =>
    set((s) => ({
      currentMap: s.currentMap?.id === id ? { ...s.currentMap, name } : s.currentMap,
      mapList: s.mapList.map((m) => (m.id === id ? { ...m, name } : m)),
    })),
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
    { id: 'r1', name: 'GO-2-001' },
    { id: 'r2', name: 'GO-2-002' },
    { id: 'r3', name: 'GO2-RET1' },
  ],

  // TF
  tfX: 0,
  tfY: 0,
  tfZ: 0,
  tfYaw: 0,
  updateTf: (x, y, z, yaw) => set({ tfX: x, tfY: y, tfZ: z, tfYaw: yaw }),

  // Robot navigation
  robotStatus: '空闲',
  updateTime: '',
  setRobotStatus: (status) => {
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    set({ robotStatus: status, updateTime: timeStr });
  },
  navPositions: [
    { id: 'np1', name: 'A点 - 原料区', x: 0, y: 0, z: 0 },
    { id: 'np2', name: 'B点 - 加工区', x: 5, y: 3, z: 0 },
    { id: 'np3', name: 'C点 - 包装区', x: 10, y: 5, z: 0 },
    { id: 'np4', name: 'D点 - 仓库区', x: 8, y: 8, z: 0 },
    { id: 'np5', name: 'E点 - 充电站', x: 2, y: 7, z: 0 },
    { id: 'np6', name: 'F点 - 质检区', x: 12, y: 2, z: 0 },
  ],

  // System users
  systemUsers: [
    { id: 'su1', username: 'admin', password: 'admin123', role: '管理员', createdAt: '2025-01-01' },
    { id: 'su2', username: 'operator', password: '123456', role: '操作员', createdAt: '2025-03-15' },
  ],
  addSystemUser: (user) => set((s) => ({ systemUsers: [...s.systemUsers, user] })),
  deleteSystemUser: (id) => set((s) => ({ systemUsers: s.systemUsers.filter((u) => u.id !== id) })),
}));
