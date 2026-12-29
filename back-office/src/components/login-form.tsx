"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginFormData } from "@/schemas/auth";
import { loginAction } from "@/actions/auth";
import { useAuthStore } from "@/stores/auth-store";
import { ErrorMessage } from "@/utils/messages"
import { useRouter } from "next/navigation";
import { Icon } from "@/components/common/icon";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setIsPending(true);
    try {
      const result = await loginAction(data);
      if (result.success) {
        if (typeof window !== "undefined") {
          localStorage.setItem("medproject.user", JSON.stringify(result.user));
                    useAuthStore.getState().setUser(result.user);
        }
        router.push("/dashboard");
      } else {
        ErrorMessage(result.message || "Erro ao realizar login");
      }
    } catch {
      ErrorMessage("Erro inesperado. Tente novamente.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit(onSubmit)}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <Image
          src="/cn-iilp-logo.svg"
          alt="Logótipo CN-IILP Angola"
          width={220}
          height={70}
          className="h-14 w-auto object-contain dark:hidden"
          priority
          unoptimized
        />
        <Image
          src="/cn-iilp-logo-white.svg"
          alt="Logótipo CN-IILP Angola"
          width={220}
          height={70}
          className="hidden h-14 w-auto object-contain dark:block"
          priority
          unoptimized
        />
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Bem-vindo(a) ao Portal CN-IILP
          </h1>
          <p className="text-sm text-muted-foreground">
            Introduza as suas credenciais para aceder ao sistema
          </p>
        </div>
      </div>

      <div className="grid gap-5">
        <Input
          id="email"
          type="email"
          label="Email"
          startIcon="AtSign"
          placeholder="Endereço de email"
          autoComplete="email"
          {...register("email")}
          disabled={isPending}
          error={errors.email?.message}
        />

        <Input
          id="password"
          type="password"
          label="Palavra-passe"
          startIcon="Lock"
          placeholder="Introduza a palavra-passe"
          autoComplete="current-password"
          {...register("password")}
          disabled={isPending}
          error={errors.password?.message}
        />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? (
            <>
              <Icon name="LoaderCircle" className="animate-spin w-4 h-4" />
              A entrar...
            </>
          ) : (
            "Entrar"
          )}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Ministério da Educação · Comissão Nacional para o IILP
      </p>
    </form>
  );
}
