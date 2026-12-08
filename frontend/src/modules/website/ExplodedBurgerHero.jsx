import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Clock, Flame, Layers, Lock, Sparkles } from 'lucide-react';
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
  { id: 'top-bun', Component: TopBunSvg, name: 'Toasted Hokkaido Brioche', detail: 'Butter-glazed dome • White & black sesame' },
  { id: 'onion-rings', Component: OnionRingsSvg, name: 'Caramelized Onion Rings', detail: 'Beer-battered shallots • Golden crunch' },
  { id: 'cheddar', Component: CheddarSliceSvg, name: '24-Month Aged Cheddar', detail: 'Double-draped & torch-melted' },
  { id: 'patty', Component: SmashPattySvg, name: '45-Day Dry-Aged Brisket', detail: 'Double 110g smash • Lacy seared crust' },
  { id: 'tomato', Component: TomatoSliceSvg, name: 'Heirloom Tomato', detail: 'Vine-ripened • Flaky Maldon sea salt' },
  { id: 'lettuce', Component: LettuceSvg, name: 'Hydroponic Butter Lettuce', detail: 'Chilled crunch • Farm-to-griddle' },
  { id: 'sauce', Component: SauceDrizzleSvg, name: 'Smoky Chipotle Glaze', detail: 'Roasted garlic • Ember chili emulsion' },
  { id: 'bottom-bun', Component: BottomBunSvg, name: 'Griddled Brioche Base', detail: 'Sealed crisp to hold every juice' },
];

export default function ExplodedBurgerHero() {
  const [exploded, setExploded] = useState(false);
  const [activeLayer, setActiveLayer] = useState(BURGER_LAYERS[3]);

  return (
    <section
      id="hero"
      className="position-relative overflow-hidden py-5"
      style={{
        background:
          'radial-gradient(circle at 75% 35%, rgba(232, 154, 60, 0.16) 0%, transparent 48%), radial-gradient(circle at 15% 80%, rgba(217, 78, 40, 0.12) 0%, transparent 45%), #0B0D12',
        minHeight: 'calc(100vh - 76px)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div className="container-xl px-3 px-md-4 py-4">
        <div className="row align-items-center g-5">
          {/* Left Editorial Column */}
          <div className="col-lg-6">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill mb-3"
                style={{
                  background: 'rgba(232, 154, 60, 0.12)',
                  border: '1px solid rgba(232, 154, 60, 0.32)',
                  color: '#E7C98B',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                }}
              >
                <Sparkles size={13} /> 8 PRECISION-ENGINEERED LAYERS
              </div>

              <h1
                className="fw-bold mb-3"
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 'clamp(3.2rem, 6.2vw, 5.4rem)',
                  lineHeight: 0.96,
                  letterSpacing: '0.02em',
                  color: '#FAF8F3',
                }}
              >
                ANATOMY OF <span style={{ color: '#E89A3C' }}>OBSESSION</span>
              </h1>

              <p className="mb-4" style={{ color: 'rgba(250, 248, 243, 0.72)', fontSize: '1.02rem', maxWidth: 520, lineHeight: 1.65 }}>
                Experience our signature 45-day dry-aged double smash burger — seared at 450°F on cast iron, layered with aged cheddar and house-fermented chipotle glaze.
              </p>

              {/* CTA Row */}
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <a
                  href="#build-stack"
                  className="btn rounded-pill px-4 py-2.5 fw-bold d-inline-flex align-items-center gap-2 text-decoration-none"
                  style={{
                    background: 'linear-gradient(135deg, #E89A3C 0%, #D94E28 100%)',
                    color: '#0B0D12',
                    boxShadow: '0 10px 28px rgba(217, 78, 40, 0.32)',
                  }}
                >
                  Customize Your Stack <ArrowRight size={17} />
                </a>
                <Link
                  to="/login"
                  className="btn rounded-pill px-4 py-2.5 fw-semibold d-inline-flex align-items-center gap-2 text-decoration-none"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(250, 248, 243, 0.18)',
                    color: '#FAF8F3',
                  }}
                >
                  <Lock size={15} style={{ color: '#E89A3C' }} /> Open Restaurant ERP
                </Link>
              </div>

              {/* Telemetry Stats Strip */}
              <div
                className="row g-3 pt-4 border-top"
                style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                <div className="col-4">
                  <div className="d-flex align-items-center gap-1.5 small fw-semibold" style={{ color: '#E89A3C' }}>
                    <Flame size={15} /> 450°F Sear
                  </div>
                  <div className="small mt-0.5" style={{ color: 'rgba(250,248,243,0.55)', fontSize: '0.76rem' }}>
                    Maillard crust
                  </div>
                </div>
                <div className="col-4">
                  <div className="d-flex align-items-center gap-1.5 small fw-semibold" style={{ color: '#E7C98B' }}>
                    <Clock size={15} /> 12m Prep
                  </div>
                  <div className="small mt-0.5" style={{ color: 'rgba(250,248,243,0.55)', fontSize: '0.76rem' }}>
                    Live KDS synced
                  </div>
                </div>
                <div className="col-4">
                  <div className="d-flex align-items-center gap-1.5 small fw-semibold" style={{ color: '#4ADE80' }}>
                    <Award size={15} /> 4.9★ Rated
                  </div>
                  <div className="small mt-0.5" style={{ color: 'rgba(250,248,243,0.55)', fontSize: '0.76rem' }}>
                    2,400+ reviews
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive Burger Anatomy Card */}
          <div className="col-lg-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-4 p-4 p-md-5 position-relative overflow-hidden"
              style={{
                background: 'linear-gradient(160deg, rgba(25, 27, 36, 0.92) 0%, rgba(15, 17, 23, 0.96) 100%)',
                border: '1px solid rgba(232, 154, 60, 0.22)',
                boxShadow: '0 28px 70px rgba(0, 0, 0, 0.6)',
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="small fw-bold text-uppercase d-flex align-items-center gap-1.5" style={{ color: '#E89A3C', letterSpacing: '0.1em', fontSize: '0.72rem' }}>
                  <Layers size={14} /> Interactive Layer Inspector
                </span>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className="btn btn-sm rounded-pill px-3 fw-semibold"
                  style={{
                    background: exploded ? '#E89A3C' : 'rgba(255,255,255,0.08)',
                    color: exploded ? '#0B0D12' : '#FAF8F3',
                    border: '1px solid rgba(232, 154, 60, 0.35)',
                    fontSize: '0.74rem',
                  }}
                >
                  {exploded ? 'Stack Together' : 'Explode Layers'}
                </button>
              </div>

              {/* Layered Burger Visual */}
              <div
                className="d-flex flex-column align-items-center justify-content-center py-4 position-relative"
                style={{ minHeight: exploded ? 360 : 270, transition: 'min-height 300ms ease' }}
              >
                {BURGER_LAYERS.map((layer, idx) => {
                  const LayerSvg = layer.Component;
                  const isActive = activeLayer.id === layer.id;
                  const offset = exploded ? (idx - 3.5) * 20 : -idx * 4;
                  return (
                    <motion.div
                      key={layer.id}
                      onClick={() => setActiveLayer(layer)}
                      animate={{
                        y: offset,
                        scale: isActive ? 1.05 : 1,
                      }}
                      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                      style={{
                        width: 240,
                        maxWidth: '75%',
                        zIndex: BURGER_LAYERS.length - idx,
                        cursor: 'pointer',
                        marginTop: idx === 0 ? 0 : -28,
                        filter: isActive
                          ? 'drop-shadow(0 0 18px rgba(232, 154, 60, 0.55))'
                          : 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.55))',
                      }}
                    >
                      <LayerSvg />
                    </motion.div>
                  );
                })}
              </div>

              {/* Active Layer Callout */}
              <div
                className="p-3 rounded-3 mt-2 d-flex align-items-center justify-content-between gap-3"
                style={{
                  background: 'rgba(232, 154, 60, 0.1)',
                  border: '1px solid rgba(232, 154, 60, 0.25)',
                }}
              >
                <div>
                  <div className="fw-bold small" style={{ color: '#FAF8F3' }}>{activeLayer.name}</div>
                  <div className="small" style={{ color: 'rgba(250, 248, 243, 0.68)', fontSize: '0.78rem' }}>
                    {activeLayer.detail}
                  </div>
                </div>
                <span className="badge rounded-pill font-mono" style={{ background: '#E89A3C', color: '#0B0D12' }}>
                  Click any layer
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
