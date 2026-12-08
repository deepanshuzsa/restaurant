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
    accent: 'from-[#E89A3C] to-[#D94E28]',
    featured: true,
  },
  {
    name: 'EMBER & TRUFFLE',
    tagline: 'Black truffle aioli, roasted cremini, caramelized shallot rings',
    price: '₹580',
    calories: '740 kcal',
    protein: '42g Protein',
    tags: ['Black Truffle', 'Swiss Melt', 'Umami Crust'],
    accent: 'from-[#D94E28] to-[#9E2A2B]',
    featured: false,
  },
  {
    name: 'HOKKAIDO GOLD',
    tagline: 'Triple-seared wagyu-blend patty, smoked gouda, crispy shallots',
    price: '₹690',
    calories: '860 kcal',
    protein: '52g Protein',
    tags: ['Wagyu Blend', 'Smoked Gouda', 'Signature'],
    accent: 'from-[#F5B864] to-[#E89A3C]',
    featured: false,
  },
  {
    name: 'SCORCHED JALAPEÑO',
    tagline: 'Charred jalapeño relish, pepper jack, habanero honey drizzle',
    price: '₹510',
    calories: '710 kcal',
    protein: '44g Protein',
    tags: ['Fiery Heat', 'Pepper Jack', 'Habanero Honey'],
    accent: 'from-[#E98A36] to-[#DC4545]',
    featured: false,
  },
];

export default function CraftedShowcase() {
  return (
    <section id="menu" className="border-t border-white/10 bg-[#0D0D0D] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div id="story" className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#E89A3C]">
              Signature Creations
            </span>
            <h2 className="font-condensed mt-2 text-5xl tracking-wide text-[#F5EFE6] sm:text-6xl">
              CRAFTED LAYER BY LAYER
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#F5EFE6]/70">
            Every burger is smashed to order on a 450°F cast-iron griddle for lacy, caramelized Maillard edges and locked-in juices.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SIGNATURE_BURGERS.map((burger, idx) => (
            <motion.article
              key={burger.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -8 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151412] p-6 transition-colors hover:border-[#E89A3C]/50"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${burger.accent} text-[#0D0D0D]`}>
                    <Flame size={19} strokeWidth={2.4} />
                  </span>
                  <span className="font-mono text-lg font-bold text-[#E89A3C]">{burger.price}</span>
                </div>

                <h3 className="font-condensed text-3xl tracking-wide text-[#F5EFE6] transition-colors group-hover:text-[#E89A3C]">
                  {burger.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#F5EFE6]/70">
                  {burger.tagline}
                </p>

                {/* Macro & Ingredient Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {burger.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F5EFE6]/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] font-medium text-[#F5EFE6]/60">
                <span>{burger.calories} • {burger.protein}</span>
                <a
                  href="#build-stack"
                  className="inline-flex items-center gap-1 font-bold text-[#E89A3C] transition group-hover:translate-x-0.5 text-decoration-none"
                >
                  Customize <ArrowUpRight size={13} />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
