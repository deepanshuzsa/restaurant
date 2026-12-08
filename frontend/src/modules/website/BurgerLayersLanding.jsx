import WebsiteNavbar from './WebsiteNavbar';
import ExplodedBurgerHero from './ExplodedBurgerHero';
import CraftedShowcase from './CraftedShowcase';
import BuildYourStack from './BuildYourStack';
import WebsiteFooter from './WebsiteFooter';

export default function BurgerLayersLanding() {
  return (
    <div className="burger-site min-h-screen bg-[#0D0D0D] text-[#F5EFE6] selection:bg-[#E89A3C] selection:text-[#0D0D0D]">
      <WebsiteNavbar />
      <main>
        <ExplodedBurgerHero />
        <CraftedShowcase />
        <BuildYourStack />
      </main>
      <WebsiteFooter />
    </div>
  );
}
