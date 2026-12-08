import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import {
  BottomBunSvg,
  CheddarSliceSvg,
  LettuceSvg,
  OnionRingsSvg,
  SauceDrizzleSvg,
  SmashPattySvg,
  TomatoSliceSvg,
  TopBunSvg,
} from './BurgerArt';

const BURGER_LAYERS = [
  {
    id: 'top-bun',
    Component: TopBunSvg,
    yRange: [0, -175],
    rotate: -3,
    side: 'left',
    badge: 'Toasted Hokkaido Brioche',
    detail: 'Butter-glazed dome • White & black sesame',
    zIndex: 8,
  },
  {
    id: 'onion-rings',
    Component: OnionRingsSvg,
    yRange: [-10, -118],
    rotate: 2.5,
    side: 'right',
    badge: 'Crispy Caramelized Onion Rings',
    detail: 'Beer-battered shallots • Golden crunch',
    zIndex: 7,
  },
  {
    id: 'cheddar',
    Component: CheddarSliceSvg,
    yRange: [-16, -65],
    rotate: -2,
    side: 'left',
    badge: '24-Month Aged Sharp Cheddar',
    detail: 'Double-draped & torch-melted',
    zIndex: 6,
  },
  {
    id: 'patty',
    Component: SmashPattySvg,
    yRange: [-22, -5],
    rotate: 1.5,
    side: 'right',
    badge: '45-Day Dry-Aged Brisket Blend',
    detail: 'Double 110g smash • Lacy seared crust',
    zIndex: 5,
  },
  {
    id: 'tomato',
    Component: TomatoSliceSvg,
    yRange: [-26, 52],
    rotate: -2.2,
    side: 'left',
    badge: 'Vine-Ripened Heirloom Tomato',
    detail: 'Flaky sea salt • Thick-cut slice',
    zIndex: 4,
  },
  {
    id: 'lettuce',
    Component: LettuceSvg,
    yRange: [-30, 105],
    rotate: 2,
    side: 'right',
    badge: 'Crisp Hydroponic Butter Lettuce',
    detail: 'Chilled crunch • Farm-to-griddle',
    zIndex: 3,
  },
  {
    id: 'sauce',
    Component: SauceDrizzleSvg,
    yRange: [-34, 152],
    rotate: -1.5,
    side: 'left',
    badge: 'House Smoky Chipotle Glaze',
    detail: 'Roasted garlic • Ember chili emulsion',
    zIndex: 2,
  },
  {
    id: 'bottom-bun',
    Component: BottomBunSvg,
    yRange: [-38, 198],
    rotate: 1,
    side: 'right',
    badge: 'Butter-Griddled Brioche Base',
    detail: 'Sealed crisp to hold every juice',
    zIndex: 1,
  },
];

function ExplodedLayer({ layer, progress }) {
  const y = useTransform(progress, [0.05, 0.85], layer.yRange);
  const rotate = useTransform(progress, [0.05, 0.85], [0, layer.rotate]);
  const calloutOpacity = useTransform(progress, [0.22, 0.55], [0, 1]);
  const calloutX = useTransform(
    progress,
    [0.22, 0.55],
    [layer.side === 'left' ? 28 : -28, 0]
  );

  const LayerSvg = layer.Component;
  const isLeft = layer.side === 'left';

  return (
    <motion.div
      style={{ y, rotate, zIndex: layer.zIndex }}
      className="relative flex w-full items-center justify-center will-change-transform"
    >
      {/* Burger Layer Visual */}
      <div
        className="w-[240px] sm:w-[300px] md:w-[340px]"
        style={{ filter: 'drop-shadow(0 18px 24px rgba(0, 0, 0, 0.65))' }}
      >
        <LayerSvg />
      </div>

      {/* Leader Line & Floating Callout Badge (Desktop & Tablet) */}
      <motion.div
        style={{ opacity: calloutOpacity, x: calloutX }}
        className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 items-center gap-2.5 lg:flex ${
          isLeft ? 'right-[calc(50%+185px)] flex-row-reverse text-right' : 'left-[calc(50%+185px)] flex-row text-left'
        }`}
      >
        <div className="h-[1px] w-14 bg-gradient-to-r from-[#E89A3C] to-[#D94E28]" />
        <div className="h-2 w-2 rounded-full bg-[#E89A3C] shadow-[0_0_10px_#E89A3C]" />
        <div className="min-w-[215px] rounded-xl border border-[#E89A3C]/30 bg-[#141311]/90 px-3.5 py-2 backdrop-blur-md">
          <div className="text-xs font-bold uppercase tracking-wide text-[#E89A3C]">
            {layer.badge}
          </div>
          <div className="text-[11px] text-[#F5EFE6]/70">{layer.detail}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ExplodedBurgerHero() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const titleOpacity = useTransform(smoothProgress, [0, 0.28], [1, 0.15]);
  const titleScale = useTransform(smoothProgress, [0, 0.3], [1, 0.92]);
  const mobileBadgeOpacity = useTransform(smoothProgress, [0.3, 0.6], [0, 1]);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative h-[235vh] bg-[#0D0D0D]"
    >
      {/* Sticky Viewport Stage */}
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden px-4">
        {/* Radial Ember Glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(217, 78, 40, 0.18) 0%, rgba(232, 154, 60, 0.08) 32%, rgba(13, 13, 13, 0) 68%)',
          }}
        />

        {/* Editorial Headline Behind / Above Stack */}
        <motion.div
          style={{ opacity: titleOpacity, scale: titleScale }}
          className="relative z-0 mb-2 text-center"
        >
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#E89A3C]/30 bg-[#E89A3C]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E89A3C]">
            <Sparkles size={12} /> 8 Precision-Engineered Layers
          </div>
          <h1 className="font-condensed text-6xl leading-[0.88] tracking-wide text-[#F5EFE6] sm:text-7xl md:text-8xl">
            ANATOMY OF <span className="text-[#E89A3C]">OBSESSION</span>
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-xs text-[#F5EFE6]/70 sm:text-sm">
            Scroll to deconstruct our signature 45-day dry-aged double smash burger — every sear, melt, and crunch revealed.
          </p>
        </motion.div>

        {/* Stacked / Exploding Burger Core */}
        <div
          id="ingredients"
          className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-center py-6"
        >
          <div className="relative flex flex-col items-center -space-y-6 sm:-space-y-7">
            {BURGER_LAYERS.map((layer) => (
              <ExplodedLayer key={layer.id} layer={layer} progress={smoothProgress} />
            ))}
          </div>
        </div>

        {/* Mobile Compact Ingredient Callout Strip */}
        <motion.div
          style={{ opacity: mobileBadgeOpacity }}
          className="mt-4 flex flex-wrap justify-center gap-1.5 lg:hidden"
        >
          {BURGER_LAYERS.slice(0, 4).map((l) => (
            <span
              key={l.id}
              className="rounded-full border border-[#E89A3C]/30 bg-[#161513]/90 px-2.5 py-1 text-[10px] font-semibold text-[#E89A3C]"
            >
              {l.badge}
            </span>
          ))}
        </motion.div>

        {/* Scroll Cue */}
        <div className="absolute bottom-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5EFE6]/50">
          <ArrowDown size={14} className="animate-bounce text-[#E89A3C]" />
          Scroll to Explode Layers
        </div>
      </div>
    </section>
  );
}
