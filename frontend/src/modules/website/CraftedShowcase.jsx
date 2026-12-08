import { motion } from 'framer-motion';
import { Flame, ArrowUpRight } from 'lucide-react';

const SIGNATURE_BURGERS = [
  {
    name: 'THE SMASH ROYALE',
    tagline: 'Double 45-day dry-aged brisket, aged cheddar, chipotle glaze',
    price: '₹490',
    calories: '780 kcal',
    protein: '46g Protein',
    tags: ['Dry-Aged', 'Double Smash', 'Hokkaido Brioche'],
    accent: 'linear-gradient(135deg, #E89A3C 0%, #D94E28 100%)',
  },
  {
    name: 'EMBER & TRUFFLE',
    tagline: 'Black truffle aioli, roasted cremini, caramelized shallot rings',
    price: '₹580',
    calories: '740 kcal',
    protein: '42g Protein',
    tags: ['Black Truffle', 'Swiss Melt', 'Umami Crust'],
    accent: 'linear-gradient(135deg, #D94E28 0%, #9E2A2B 100%)',
  },
  {
    name: 'HOKKAIDO GOLD',
    tagline: 'Triple-seared wagyu-blend patty, smoked gouda, crispy shallots',
    price: '₹690',
    calories: '860 kcal',
    protein: '52g Protein',
    tags: ['Wagyu Blend', 'Smoked Gouda', 'Signature'],
    accent: 'linear-gradient(135deg, #F5B864 0%, #E89A3C 100%)',
  },
  {
    name: 'SCORCHED JALAPEÑO',
    tagline: 'Charred jalapeño relish, pepper jack, habanero honey drizzle',
    price: '₹510',
    calories: '710 kcal',
    protein: '44g Protein',
    tags: ['Fiery Heat', 'Pepper Jack', 'Habanero Honey'],
    accent: 'linear-gradient(135deg, #E98A36 0%, #DC4545 100%)',
  },
];

export default function CraftedShowcase() {
  return (
    <section
      id="menu"
      className="py-5 border-top"
      style={{ background: '#0D0E13', borderColor: 'rgba(255,255,255,0.08)' }}
    >
      <div className="container-xl px-3 px-md-4 py-4">
        <div className="row align-items-end g-3 mb-5">
          <div className="col-lg-7">
            <span className="small fw-bold text-uppercase" style={{ color: '#E89A3C', letterSpacing: '0.2em', fontSize: '0.72rem' }}>
              Signature Creations
            </span>
            <h2
              className="fw-bold mt-2 mb-0"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2.4rem, 4.5vw, 3.6rem)', color: '#FAF8F3', letterSpacing: '0.03em' }}
            >
              CRAFTED LAYER BY LAYER
            </h2>
          </div>
          <div className="col-lg-5">
            <p className="small mb-0" style={{ color: 'rgba(250, 248, 243, 0.68)', lineHeight: 1.65 }}>
              Every burger is smashed to order on a 450°F cast-iron griddle for lacy, caramelized Maillard edges and locked-in juices.
            </p>
          </div>
        </div>

        <div className="row g-4">
          {SIGNATURE_BURGERS.map((burger, idx) => (
            <div key={burger.name} className="col-12 col-sm-6 col-lg-3">
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className="h-100 d-flex flex-column justify-content-between rounded-4 p-4"
                style={{
                  background: '#15171F',
                  border: '1px solid rgba(255, 255, 255, 0.09)',
                  boxShadow: '0 14px 32px rgba(0, 0, 0, 0.35)',
                }}
              >
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <span
                      className="rounded-3 d-inline-flex align-items-center justify-content-center"
                      style={{ width: 42, height: 42, background: burger.accent, color: '#0B0D12' }}
                    >
                      <Flame size={19} strokeWidth={2.4} />
                    </span>
                    <span className="fs-5 fw-bold font-mono" style={{ color: '#E89A3C' }}>
                      {burger.price}
                    </span>
                  </div>

                  <h3
                    className="fw-bold mb-2"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.85rem', letterSpacing: '0.04em', color: '#FAF8F3' }}
                  >
                    {burger.name}
                  </h3>
                  <p className="small mb-3" style={{ color: 'rgba(250, 248, 243, 0.68)', lineHeight: 1.55 }}>
                    {burger.tagline}
                  </p>

                  <div className="d-flex flex-wrap gap-1.5 mb-3">
                    {burger.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-2 fw-semibold text-uppercase"
                        style={{
                          fontSize: '0.64rem',
                          letterSpacing: '0.06em',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: 'rgba(250, 248, 243, 0.8)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="pt-3 border-top d-flex align-items-center justify-content-between small"
                  style={{ borderColor: 'rgba(255, 255, 255, 0.08)', color: 'rgba(250, 248, 243, 0.55)', fontSize: '0.75rem' }}
                >
                  <span>{burger.calories} • {burger.protein}</span>
                  <a href="#build-stack" className="fw-bold text-decoration-none d-inline-flex align-items-center gap-1" style={{ color: '#E89A3C' }}>
                    Customize <ArrowUpRight size={14} />
                  </a>
                </div>
              </motion.article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
