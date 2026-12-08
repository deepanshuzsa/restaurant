import { Link } from 'react-router-dom';
import { Flame, Globe, MapPin, Clock, Share2 } from 'lucide-react';

export default function WebsiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0A0A0A] py-12 text-[#F5EFE6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <Flame size={20} className="text-[#E89A3C]" />
              <span className="font-condensed text-2xl tracking-wider">BURGER LAYERS</span>
            </div>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#F5EFE6]/60">
              Single-branch artisanal smash burger kitchen. Dry-aged beef, Hokkaido brioche, and house-fermented glazes.
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#F5EFE6]/70">
            <div className="flex items-center gap-2 font-semibold text-[#E89A3C]">
              <Clock size={14} /> STORE HOURS
            </div>
            <div>Mon – Thu: 11:30 AM – 11:30 PM</div>
            <div>Fri – Sun: 11:30 AM – 01:00 AM</div>
            <div className="flex items-center gap-2 pt-2 text-[#F5EFE6]/80">
              <MapPin size={14} className="text-[#D94E28]" /> 42 Heritage Courtyard, Bandra West, Mumbai
            </div>
          </div>

          <div className="flex flex-col justify-between md:items-end">
            <div className="flex items-center gap-3">
              <a href="#hero" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F5EFE6]/70 transition hover:border-[#E89A3C] hover:text-[#E89A3C]">
                <Globe size={16} />
              </a>
              <a href="#hero" aria-label="Share" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F5EFE6]/70 transition hover:border-[#E89A3C] hover:text-[#E89A3C]">
                <Share2 size={16} />
              </a>
              <Link
                to="/login"
                className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#F5EFE6]/80 transition hover:border-[#E89A3C] hover:text-[#E89A3C] text-decoration-none"
              >
                Staff ERP Login →
              </Link>
            </div>
            <div className="mt-6 text-[11px] text-[#F5EFE6]/40">
              © {new Date().getFullYear()} BURGER LAYERS. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
