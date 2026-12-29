import { UserRole } from "@/types";
import { useEffect } from "react";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";

export interface User {
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  profilePhotoUrl?: string | null;
  lastPasswordChangeAt?: string | null;
}

export function useAuth() {
  const { 
    user, 
    setUser, 
    isLoading, 
    setIsLoading, 
    isFetchingProfile, 
    setIsFetchingProfile,
    logout 
  } = useAuthStore();

  useEffect(() => {
    // Se já houver utilizador ou uma pesquisa em curso, não faz nada.
    if (user || isFetchingProfile) {
      if (user && isLoading) setIsLoading(false);
      return;
    }

    // Tentar recuperar do localStorage primeiro para UX imediata
    const saved = typeof window !== "undefined" ? localStorage.getItem("medproject.user") : null;
    if (saved && !user) {
      setUser(JSON.parse(saved));
    }

    setIsFetchingProfile(true);

    // O resultado vai para a store global, por isso não depende deste componente:
    // cancelar na limpeza do efeito descartava sempre o perfil recebido.
    authService.getProfile()
      .then((profile) => {
        // Terminou a sessão enquanto o pedido estava em curso
        if (!useAuthStore.getState().isFetchingProfile) return;
        setUser(profile);
        localStorage.setItem("medproject.user", JSON.stringify(profile));
      })
      .catch(() => {
        if (useAuthStore.getState().user) {
          // Falha de rede: mantém o perfil guardado. A sessão expirada (401) é tratada em services/api
          setIsFetchingProfile(false);
        } else {
          // Sem perfil, o RoleGuard leva ao login. isFetchingProfile fica activo para não repetir o pedido
          setIsLoading(false);
        }
      });
  }, [setUser, setIsLoading, setIsFetchingProfile, user, isFetchingProfile, isLoading]);

  return { 
    user, 
    isLoading,
    isAuthenticated: !!user,
    logout
  };
}
