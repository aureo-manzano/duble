// Tabela única de pacotes de créditos (checkout Stripe e cobrança PIX leem daqui).
export const PACKS: Record<number, { amountCents: number; name: string }> = {
  10: { amountCents: 19700, name: "Starter 10 créditos" },
  30: { amountCents: 49700, name: "Pro 30 créditos" },
  100: { amountCents: 129700, name: "Scale 100 créditos" },
  300: { amountCents: 299700, name: "Agência 300 créditos" },
};