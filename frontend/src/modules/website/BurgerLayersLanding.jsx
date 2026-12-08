import WebsiteNavbar from './WebsiteNavbar';
import ExplodedBurgerHero from './ExplodedBurgerHero';
import CraftedShowcase from './CraftedShowcase';
import BuildYourStack from './BuildYourStack';
import WebsiteFooter from './WebsiteFooter';

export default function BurgerLayersLanding() {
  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: '#0B0D12', color: '#FAF8F3' }}>
      <WebsiteNavbar />
      <main className="flex-grow-1">
        <ExplodedBurgerHero />
        <CraftedShowcase />
        <BuildYourStack />
      </main>
      <WebsiteFooter />
    </div>
  );
}
