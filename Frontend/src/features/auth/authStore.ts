import { create } from "zustand";
import { getMe, logoutUser, type AuthUser } from "./authApi";

type Status = "loading" | "authenticated" | "guest";

type AuthState = {
  user: AuthUser | null;
  status: Status;
  setUser: (user: AuthUser | null) => void;
  loadSession: () => Promise<void>;
  logout: () => Promise<void>;
};

const sessionOf = (user: AuthUser | null) => ({
  user,
  status: (user ? "authenticated" : "guest") as Status,
});

export const useAuth = create<AuthState>((set) => ({
  user: null,
  status: "loading",

  setUser: (user) => set(sessionOf(user)),

  loadSession: async () => {
    try {
      set(sessionOf(await getMe()));
    } catch {
      set(sessionOf(null));
    }
  },

  logout: async () => {
    try {
      await logoutUser();
    } catch {
      // gagal di server tidak boleh membuat user tertahan di sesi lokal
    }
    set(sessionOf(null));
  },
}));

// Sesi dimuat otomatis sekali saat store pertama kali diimpor,
// jadi tidak bergantung pada pemanggilan manual di App.tsx
void useAuth.getState().loadSession();
