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
  { id: 'bacon', name: 'Applewood Smoked Bacon', price: 110, cal: '+140 kcal', Svg: BaconLayerSvg },
  { id: 'jalapenos', name: 'Charred Jalapeños', price: 55, cal: '+15 kcal', Svg: JalapenoLayerSvg },
  { id: 'double_cheese', name: 'Double Aged Cheddar', price: 85, cal: '+120 kcal', Svg: CheddarSliceSvg },
  { id: 'truffle_mayo', name: 'Black Truffle Mayo', price: 95, cal: '+95 kcal', Svg: SauceDrizzleSvg },
];

export default function BuildYourStack() {
  const [activeToppings, setActiveToppings] = useState(['double_cheese']);
  const [orderedToast, setOrderedToast] = useState(false);
  const basePrice = 490;

  const toggleTopping = (id) => {
    setActiveToppings((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const extrasTotal = EXTRA_TOPPINGS.filter((t) => activeToppings.includes(t.id)).reduce((sum, t) => sum + t.price, 0);
  const totalPrice = basePrice + extrasTotal;

  return (
    <section
      id="build-stack"
      className="py-5 border-top"
      style={{ background: '#11131A', borderColor: 'rgba(255,255,255,0.08)' }}
    >
      <div className="container-xl px-3 px-md-4 py-4">
        <div className="row align-items-center g-5">
          {/* Left: Controls */}
          <div className="col-lg-6">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3"
              style={{
                background: 'rgba(232, 154, 60, 0.12)',
                border: '1px solid rgba(232, 154, 60, 0.3)',
                color: '#E89A3C',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
              }}
            >
              <Layers size={13} /> INTERACTIVE STACK STUDIO
            </div>
            <h2
              className="fw-bold mb-2"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2.4rem, 4.5vw, 3.6rem)', color: '#FAF8F3' }}
            >
              BUILD YOUR STACK
            </h2>
            <p className="small mb-4" style={{ color: 'rgba(250, 248, 243, 0.68)', maxWidth: 480 }}>
              Toggle extra artisanal toppings below and watch your custom smash burger assemble in real time.
            </p>

            <div className="row g-3">
              {EXTRA_TOPPINGS.map((t) => {
                const isSelected = activeToppings.includes(t.id);
                return (
                  <div key={t.id} className="col-sm-6">
                    <button
                      type="button"
                      onClick={() => toggleTopping(t.id)}
                      className="w-100 p-3 rounded-3 d-flex align-items-center justify-content-between text-start"
                      style={{
                        background: isSelected ? 'rgba(232, 154, 60, 0.12)' : '#171923',
                        border: `1px solid ${isSelected ? '#E89A3C' : 'rgba(255,255,255,0.1)'}`,
                        color: '#FAF8F3',
                        transition: 'all 160ms ease',
                      }}
                    >
                      <div>
                        <div className="small fw-bold">{t.name}</div>
                        <div className="small mt-0.5 font-mono" style={{ color: 'rgba(250,248,243,0.6)', fontSize: '0.74rem' }}>
                          +₹{t.price} • {t.cal}
                        </div>
                      </div>
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 28,
                          height: 28,
                          background: isSelected ? '#E89A3C' : 'transparent',
                          color: isSelected ? '#0B0D12' : 'rgba(250,248,243,0.6)',
                          border: `1px solid ${isSelected ? '#E89A3C' : 'rgba(255,255,255,0.2)'}`,
                        }}
                      >
                        {isSelected ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-4 p-4 rounded-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
              style={{ background: '#0B0D12', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div>
                <div className="small text-uppercase fw-semibold" style={{ color: 'rgba(250,248,243,0.55)', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                  Custom Stack Total
                </div>
                <div className="fs-3 fw-bold font-mono" style={{ color: '#E89A3C' }}>
                  ₹{totalPrice}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderedToast(true);
                  setTimeout(() => setOrderedToast(false), 3000);
                }}
                className="btn rounded-pill px-4 py-2.5 fw-bold d-inline-flex align-items-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #E89A3C 0%, #D94E28 100%)',
                  color: '#0B0D12',
                }}
              >
                <Sparkles size={16} /> Send to POS Counter
              </button>
            </div>

            {orderedToast && (
              <div className="mt-3 p-2.5 rounded-3 small fw-semibold" style={{ background: 'rgba(22, 163, 106, 0.16)', color: '#4ADE80', border: '1px solid rgba(22, 163, 106, 0.35)' }}>
                Custom stack queued! Staff can finalize this order in the POS Terminal.
              </div>
            )}
          </div>

          {/* Right: Live Visual Stack */}
          <div className="col-lg-6">
            <div
              className="rounded-4 p-4 p-md-5 d-flex flex-column align-items-center justify-content-center position-relative"
              style={{
                background: 'radial-gradient(circle at 50% 45%, rgba(232, 154, 60, 0.14) 0%, #0B0D12 72%)',
                border: '1px solid rgba(255,255,255,0.09)',
                minHeight: 420,
              }}
            >
              <div className="d-flex flex-column align-items-center" style={{ width: 250, maxWidth: '80%' }}>
                <div style={{ zIndex: 10, marginBottom: -22 }}><TopBunSvg /></div>
                <AnimatePresence>
                  {EXTRA_TOPPINGS.filter((t) => activeToppings.includes(t.id)).map((t, idx) => {
                    const LayerSvg = t.Svg;
                    return (
                      <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: -24, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -16, scale: 0.9 }}
                        transition={{ duration: 0.22 }}
                        style={{ zIndex: 9 - idx, marginBottom: -24, width: '100%' }}
                      >
                        <LayerSvg />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                <div style={{ zIndex: 4, marginBottom: -24, width: '100%' }}><SmashPattySvg /></div>
                <div style={{ zIndex: 3, marginBottom: -24, width: '100%' }}><LettuceSvg /></div>
                <div style={{ zIndex: 2, width: '100%' }}><BottomBunSvg /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
