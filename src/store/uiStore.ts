import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  sidebarCollapsed: boolean;
  openMenus: string[];
  darkMode: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  toggleMenu: (menuId: string) => void;
  setOpenMenus: (menus: string[]) => void;
  toggleDarkMode: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      openMenus: [],
      darkMode: false,

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      toggleMenu: (menuId) => {
        const current = get().openMenus;
        const isOpen = current.includes(menuId);
        set({ openMenus: isOpen ? current.filter((id) => id !== menuId) : [...current, menuId] });
      },

      setOpenMenus: (menus) => set({ openMenus: menus }),

      toggleDarkMode: () => {
        const next = !get().darkMode;
        document.documentElement.classList.toggle('dark', next);
        set({ darkMode: next });
      },
    }),
    {
      name: 'wms-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        openMenus: state.openMenus,
        darkMode: state.darkMode,
      }),
    }
  )
);
