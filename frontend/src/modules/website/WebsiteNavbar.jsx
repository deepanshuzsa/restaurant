import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Menu, X, Lock } from 'lucide-react';

export default function WebsiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0D0D0D]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#hero" className="flex items-center gap-2.5 text-decoration-none">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#E89A3C] to-[#D94E28] text-[#0D0D0D] shadow-lg shadow-[#D94E28]/20">
            <Flame size={20} strokeWidth={2.5} />
          </div>
          <div className="leading-none">
            <span className="font-condensed block text-2xl tracking-wider text-[#F5EFE6]">
              BURGER LAYERS
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E89A3C]">
              Artisanal Smash Craft
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#menu" className="text-sm font-medium text-[#F5EFE6]/80 transition hover:text-[#E89A3C] text-decoration-none">
            Menu
          </a>
          <a href="#story" className="text-sm font-medium text-[#F5EFE6]/80 transition hover:text-[#E89A3C] text-decoration-none">
            Story
          </a>
          <a href="#ingredients" className="text-sm font-medium text-[#F5EFE6]/80 transition hover:text-[#E89A3C] text-decoration-none">
            Ingredients
          </a>
          <a href="#build-stack" className="text-sm font-medium text-[#F5EFE6]/80 transition hover:text-[#E89A3C] text-decoration-none">
            Build Stack
          </a>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#F5EFE6]/80 transition hover:border-[#E89A3C]/60 hover:text-[#E89A3C] text-decoration-none"
          >
            <Lock size={13} />
            ERP Portal
          </Link>
          <a
            href="#build-stack"
            className="rounded-full bg-gradient-to-r from-[#E89A3C] to-[#D94E28] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0D0D0D] shadow-lg shadow-[#D94E28]/25 transition hover:scale-105 text-decoration-none"
          >
            Order Now
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-[#F5EFE6] md:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#121212] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a href="#menu" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#F5EFE6] text-decoration-none">Menu</a>
            <a href="#story" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#F5EFE6] text-decoration-none">Story</a>
            <a href="#ingredients" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#F5EFE6] text-decoration-none">Ingredients</a>
            <a href="#build-stack" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#F5EFE6] text-decoration-none">Build Stack</a>
            <div className="mt-2 flex gap-2">
              <Link to="/login" className="flex-1 rounded-full border border-white/15 py-2 text-center text-xs font-semibold text-[#F5EFE6] text-decoration-none">
                ERP Portal
              </Link>
              <a href="#build-stack" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-[#E89A3C] py-2 text-center text-xs font-bold text-[#0D0D0D] text-decoration-none">
                Order Now
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
