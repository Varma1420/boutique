import { useState } from 'react';
import { BoutiqueStoreProvider } from '@/context/BoutiqueStoreContext';
import { Footer, ShowroomLayout } from '@/components/layout';
import { HeroSection } from '@/components/hero';
import { SixMoodsSection } from '@/components/six-moods';
import { TryTheLookSection } from '@/components/try-the-look';
import { PickASilkSection } from '@/components/pick-a-silk';
import { RACK_SAREE_ITEMS, TheRackSection } from '@/components/the-rack';
import { RackDetailSection } from '@/components/rack-detail';
import { MuseFilmSection } from '@/components/muse-film';
import { MuseReelsSection } from '@/components/muse-reels';
import { BridalSection } from '@/components/bridal';
import { prefersReducedMotion } from '@/lib/gsap';

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function App() {
  const [selectedRackId, setSelectedRackId] = useState<string>(RACK_SAREE_ITEMS[0].id);

  const selectedRackItem =
    RACK_SAREE_ITEMS.find((item) => item.id === selectedRackId) ?? RACK_SAREE_ITEMS[0];

  const handleInspectDetail = (id: string) => {
    setSelectedRackId(id);
    scrollToSection('rack-detail');
  };

  const handleBackToRack = () => {
    scrollToSection('the-rack');
  };

  return (
    <BoutiqueStoreProvider>
      <ShowroomLayout flushTop>
        <HeroSection />
        <SixMoodsSection />
        <TryTheLookSection />
        <PickASilkSection />
        <TheRackSection
          selectedId={selectedRackId}
          onSelect={setSelectedRackId}
          onInspectDetail={handleInspectDetail}
        />
        <RackDetailSection
          items={RACK_SAREE_ITEMS}
          selectedItem={selectedRackItem}
          onSelect={setSelectedRackId}
          onBackToRack={handleBackToRack}
        />
        <MuseFilmSection />
        <MuseReelsSection />
        <BridalSection />
        <Footer />
      </ShowroomLayout>
    </BoutiqueStoreProvider>
  );
}

export default App;
