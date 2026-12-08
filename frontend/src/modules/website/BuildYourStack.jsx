import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Layers, Plus, Sparkles } from 'lucide-react';
import {
  BaconLayerSvg,
  BottomBunSvg,
  CheddarSliceSvg,
  JalapenoLayerSvg,
  LettuceSvg,
  SauceDrizzleSvg,
  SmashPattySvg,
  TopBunSvg,
} from './BurgerArt';

const EXTRA_TOPPINGS = [
  {
    id: 'bacon',
    name: 'Applewood Smoked Bacon',
    price: 110,
    cal: '+140 kcal',
    color: '#9E2A2B',
    Svg: BaconLayerSvg,
  },
  {
    id: 'jalapenos',
    name: 'Charred Jalapeños',
    price: 55,
    cal: '+15 kcal',
    color: '#48A842',
    Svg: JalapenoLayerSvg,
  },
  {
    id: 'double_cheese',
    name: 'Double Aged Cheddar',
    price: 85,
    cal: '+120 kcal',
    color: '#FFC83B',
    Svg: CheddarSliceSvg,
  },
  {
    id: 'truffle_mayo',
    name: 'Black Truffle Mayo',
    price: 95,
    cal: '+95 kcal',
    color: '#D94E28',
    Svg: SauceDrizzleSvg,
  },
];

export default function BuildYourStack() {
  const [activeToppings, setActiveToppings] = useState(['double_cheese']);
  const [orderedToast, setOrderedToast] = useState(false);
  const basePrice = 490;

  const toggleTopping = (id) => {
    setActiveToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const extrasTotal = EXTRA_TOPPINGS.filter((t) => activeToppings.includes(t.id)).reduce(
    (sum, t) => sum + t.price,
    0
  );
  const totalPrice = basePrice + extrasTotal;

  return (
    <section id="build-stack" className="border-t border-white/10 bg-[#121110] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Controls */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E89A3C]/30 bg-[#E89A3C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89A3C]">
              <Layers size={13} /> Interactive Stack Studio
            </div>
            <h2 className="font-condensed mt-3 text-5xl tracking-wide text-[#F5EFE6] sm:text-6xl">
              BUILD YOUR STACK
            </h2>
            <p className="mt-2 max-w-lg text-sm text-[#F5EFE6]/70">
              Toggle extra artisanal toppings below and watch your custom smash burger assemble in real time.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {EXTRA_TOPPINGS.map((t) => {
                const isSelected = activeToppings.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTopping(t.id)}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[#E89A3C] bg-[#E89A3C]/12 shadow-lg shadow-[#E89A3C]/10'
                        : 'border-white/10 bg-[#181715] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-[#F5EFE6]">{t.name}</div>
                      <div className="mt-0.5 text-xs text-[#F5EFE6]/60">
                        +₹{t.price} • {t.cal}
                      </div>
                    </div>
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                        isSelected
                          ? 'border-[#E89A3C] bg-[#E89A3C] text-[#0D0D0D]'
                          : 'border-white/20 text-[#F5EFE6]/60'
                      }`}
                    >
                      {isSelected ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Summary & CTA */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D0D0D] p-5">
              <div>
                <div className="text-xs uppercase tracking-widest text-[#F5EFE6]/60">
                  Custom Stack ({5 + activeToppings.length} Layers)
                </div>
                <div className="font-mono mt-1 text-3xl font-bold text-[#E89A3C]">
                  ₹{totalPrice}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderedToast(true);
                  setTimeout(() => setOrderedToast(false), 3000);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E89A3C] to-[#D94E28] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0D0D0D] shadow-lg shadow-[#D94E28]/25 transition hover:scale-105"
              >
                <Sparkles size={15} />
                {orderedToast ? 'Added to Order Queue!' : 'Lock In This Stack'}
              </button>
            </div>
          </div>

          {/* Right: Live Animated Burger Stack */}
          <div className="lg:col-span-6">
            <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[#0D0D0D] p-8">
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(232, 154, 60, 0.14) 0%, rgba(13, 13, 13, 0) 70%)',
                }}
              />
              <div className="relative z-10 flex w-[250px] flex-col items-center -space-y-5 sm:w-[300px]">
                <div className="z-30 w-full"><TopBunSvg /></div>

                <AnimatePresence initial={false}>
                  {activeToppings.includes('bacon') && (
                    <motion.div
                      key="bacon"
                      initial={{ opacity: 0, y: -36, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -24, scale: 0.85 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="z-25 w-full"
                    >
                      <BaconLayerSvg />
                    </motion.div>
                  )}

                  {activeToppings.includes('jalapenos') && (
                    <motion.div
                      key="jalapenos"
                      initial={{ opacity: 0, y: -36, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -24, scale: 0.85 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="z-24 w-full"
                    >
                      <JalapenoLayerSvg />
                    </motion.div>
                  )}

                  {activeToppings.includes('double_cheese') && (
                    <motion.div
                      key="double_cheese"
                      initial={{ opacity: 0, y: -36, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -24, scale: 0.85 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="z-22 w-full"
                    >
                      <CheddarSliceSvg />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="z-20 w-full"><CheddarSliceSvg /></div>
                <div className="z-15 w-full"><SmashPattySvg /></div>
                <div className="z-10 w-full"><LettuceSvg /></div>

                <AnimatePresence initial={false}>
                  {activeToppings.includes('truffle_mayo') && (
                    <motion.div
                      key="truffle_mayo"
                      initial={{ opacity: 0, y: -24, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.85 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="z-12 w-full"
                    >
                      <SauceDrizzleSvg />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="z-5 w-full"><BottomBunSvg /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
