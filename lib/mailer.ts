// Envio de e-mail via Resend (https://api.resend.com/emails). Sem RESEND_API_KEY:
// em produção erro ("E-mail não configurado."); fora de produção loga o link no console.
export async function sendMail(to: string, subject: string, link: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Orkestrion <noreply@orkestrion.com>";

  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("E-mail não configurado.");
    console.log(`[mailer:dev] para=${to} assunto="${subject}" link=${link}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html: `<p>Entre no seu workspace Orkestrion:</p><p><a href="${link}">${link}</a></p>`,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend ${res.status}: ${detail.slice(0, 200)}`);
  }
}
