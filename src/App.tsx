import { useState } from 'react';
import { BoutiqueStoreProvider } from '@/context/BoutiqueStoreContext';
import { CatalogNavigationProvider } from '@/context/CatalogNavigationContext';
import { Footer, ShowroomLayout } from '@/components/layout';
import { EditorialCollectionsExperience } from '@/components/editorial';
import { RACK_SAREE_ITEMS } from '@/components/the-rack';
import { prefersReducedMotion } from '@/lib/gsap';

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function AotmsShowroomContent() {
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
    <ShowroomLayout flushTop>
      <EditorialCollectionsExperience
        selectedRackId={selectedRackId}
        selectedRackItem={selectedRackItem}
        onSelectRack={setSelectedRackId}
        onInspectDetail={handleInspectDetail}
        onBackToRack={handleBackToRack}
      />
      <Footer />
    </ShowroomLayout>
  );
}

export function App() {
  return (
    <BoutiqueStoreProvider>
      <CatalogNavigationProvider>
        <AotmsShowroomContent />
      </CatalogNavigationProvider>
    </BoutiqueStoreProvider>
  );
}

export default App;
