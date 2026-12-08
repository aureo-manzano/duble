import AtoresGrid from "@/components/actors/AtoresGrid";

export default function AtoresPage() {
  return (
    <div className="mx-auto w-full max-w-container px-4 py-10 sm:px-8">
      <h1 className="font-heading text-[34px] text-text md:text-[42px]">
        Atores brasileiros
      </h1>
      <p className="mt-2 text-sm text-muted">
        40 atores críveis para estrelar seus anúncios — sem pele de plástico, sem voz de robô.
      </p>
      <div className="mt-6">
        <AtoresGrid />
      </div>
    </div>
  );
}