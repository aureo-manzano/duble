import SwipeFeed from "@/components/swipe/SwipeFeed";

export default function SwipePage() {
  return (
    <div className="mx-auto w-full max-w-container px-4 py-10 sm:px-8">
      <h1 className="font-heading text-[34px] text-text md:text-[42px]">Swipe file</h1>
      <p className="mt-2 text-sm text-muted">
        Os ganchos que estão vendendo agora — escolha um e leve direto para o estúdio.
      </p>
      <div className="mt-6">
        <SwipeFeed />
      </div>
    </div>
  );
}