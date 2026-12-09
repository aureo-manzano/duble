"use client";

// Botões retry/cancel de um vídeo; recarrega a página após a ação.
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ConfigActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const canRetry = status === "failed" || status === "canceled";
  const canCancel = !["composing", "encoding", "uploading", "ready", "failed", "canceled"].includes(status);

  async function post(path: string) {
    await fetch(`/api/videos/${id}/${path}`, { method: "POST" });
    router.refresh();
  }

  return (
    <>
      {canRetry && (
        <Button size="sm" variant="outline" onClick={() => post("retry")}>Retry</Button>
      )}
      {canCancel && (
        <Button size="sm" variant="ghost" onClick={() => post("cancel")}>Cancel</Button>
      )}
    </>
  );
}