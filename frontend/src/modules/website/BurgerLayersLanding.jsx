import { useState } from 'react';
import WebsiteNavbar from './WebsiteNavbar';
import WebsiteFooter from './WebsiteFooter';
import {
  KarigariChefsAndPress,
  KarigariDishes,
  KarigariHero,
  KarigariLocations,
  KarigariReviewsAndFaq,
  KarigariStory,
} from './KarigariSections';

export default function BurgerLayersLanding() {
  const [selectedLocation, setSelectedLocation] = useState('Noida Sector 51');
  const [selectedDish, setSelectedDish] = useState('');

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: '#FFFFFF', color: '#111111' }}>
      <WebsiteNavbar />
      <main className="flex-grow-1">
        <KarigariHero />
        <KarigariStory />
        <KarigariDishes onSelectDish={setSelectedDish} />
        <KarigariLocations onSelectLocation={setSelectedLocation} />
        <KarigariChefsAndPress />
        <KarigariReviewsAndFaq selectedLocation={selectedLocation} selectedDish={selectedDish} />
      </main>
      <WebsiteFooter />
    </div>
  );
}
