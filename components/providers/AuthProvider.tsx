"use client";

import { ReactNode, useEffect } from "react";
import { useAuthStore } from "@/lib/authStore";
import { onAuthStateChange, getSession } from "@/lib/supabase";

export function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const setSession = useAuthStore((state) => state.setSession);
  const setProfile = useAuthStore((state) => state.setProfile);

  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      const { session } = await getSession();
      if (session) {
        setSession(session);
        setUser(session.user);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const subscription = onAuthStateChange((event, session) => {
      if (session) {
        setSession(session);
        setUser(session.user);
        // In a real app, you'd fetch the profile here
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [setUser, setSession, setProfile]);

  return <>{children}</>;
}
