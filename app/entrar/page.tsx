"use client";

import { useState } from "react";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";

export default function EntrarPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const erroLink =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("erro") === "link";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setMsg("");
    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setState("sent");
      } else {
        setState("error");
        setMsg(data.error === "E-mail não configurado." ? "E-mail não configurado." : data.error || "Algo deu errado.");
      }
    } catch {
      setState("error");
      setMsg("Falha de rede. Tente de novo.");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center p-4 lg:p-8">
      <Card className="w-full max-w-md space-y-4">
        <h1 className="font-display text-2xl font-medium tracking-tight">Entrar</h1>
        <p className="text-sm text-muted">
          Digite seu e-mail e enviaremos um link de acesso — sem senha.
        </p>

        {erroLink && state === "idle" && (
          <p className="text-sm text-accent">Link inválido ou expirado. Peça um novo abaixo.</p>
        )}

        {state === "sent" ? (
          <p className="text-sm text-text">Verifique seu e-mail.</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Input
              type="email"
              required
              placeholder="voce@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="E-mail"
            />
            <Button type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Enviando…" : "Enviar link de acesso"}
            </Button>
            {state === "error" && <p className="text-sm text-red-400">{msg}</p>}
          </form>
        )}
      </Card>
    </div>
  );
}
