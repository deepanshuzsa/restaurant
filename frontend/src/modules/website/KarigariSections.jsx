import { useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  Clock,
  Flame,
  MapPin,
  Newspaper,
  Quote,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

const STORYTELLING_DISHES = [
  {
    id: 1,
    name: 'Mitti De Chulhe Da Kukkad',
    category: 'Signature Mains',
    tag: 'Chef Signature',
    veg: false,
    price: '₹695',
    story: 'Slow-simmered on earthen clay stoves with heirloom Kashmiri chillies, roasted garlic, and hand-pounded garam masala.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    name: 'Nalli Nihari Purani Dilli',
    category: 'Signature Mains',
    tag: '12-Hr Slow Cook',
    veg: false,
    price: '₹845',
    story: 'Velvety bone-marrow gravy infused with rose petals, nutmeg, and saffron — served with flaky khameeri naan.',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    name: 'Dahi Bhalla Papdi Chaat Theatre',
    category: 'Chaats & Starters',
    tag: 'Table-Side Finish',
    veg: true,
    price: '₹395',
    story: 'Cloud-soft lentil dumplings finished tableside with chilled saffron yoghurt, tamarind glaze, and pomegranate pearls.',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    name: 'Tandoori Bharwan Khumb',
    category: 'Tandoor & Kebabs',
    tag: 'Charcoal Fired',
    veg: true,
    price: '₹525',
    story: 'Button mushrooms stuffed with smoked cottage cheese, pine nuts, and black cardamom, blistered in a glowing tandoor.',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    name: 'Dal Karigari 24-Hour',
    category: 'Signature Mains',
    tag: 'House Legend',
    veg: true,
    price: '₹545',
    story: 'Whole black urad simmered overnight over dying embers with white butter, smoked tomato, and fenugreek mist.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    name: 'Kesar Pista Shahi Tukda & Sharbat',
    category: 'Sharbats & Desserts',
    tag: 'Royal Finale',
    veg: true,
    price: '₹375',
    story: 'Crisp saffron-soaked brioche crowned with clotted rabri, silver warq, and roasted pistachio crumble.',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80',
  },
];

const LOCATIONS = [
  { city: 'Noida Sector 51', address: '1st Floor, Metro Station Complex, Sector 51, Noida', hours: '12:00 PM – 11:30 PM', seats: '140 Covers' },
  { city: 'Connaught Place, Delhi', address: 'Outer Circle, Block H, Connaught Place, New Delhi', hours: '12:00 PM – 12:00 AM', seats: '165 Covers' },
  { city: 'Chandigarh', address: 'SCO 42, Sector 26, Madhya Marg, Chandigarh', hours: '12:00 PM – 11:30 PM', seats: '120 Covers' },
  { city: 'Gurugram, Sector 82A', address: 'Sapphire 83 Mall, NH-48, Sector 82A, Gurugram', hours: '12:00 PM – 11:30 PM', seats: '130 Covers' },
  { city: 'Dehradun', address: 'Rajpur Road, Jakhan, Dehradun, Uttarakhand', hours: '12:00 PM – 11:00 PM', seats: '110 Covers' },
  { city: 'Phoenix Mall of Asia, Bangalore', address: '2nd Floor Dining Terrace, Hebbal, Bengaluru', hours: '12:00 PM – 11:30 PM', seats: '150 Covers' },
];

const HEAD_KARIGARS = [
  {
    name: 'Chef Harpal Singh Sokhi',
    role: 'Culinary Visionary & Mentor',
    specialty: 'Contemporary North Indian Storytelling',
    bio: 'Blending soulful Punjabi warmth and royal court techniques into theatrical modern dining.',
  },
  {
    name: 'Chef Kabir Malhotra',
    role: 'Executive Head Karigar',
    specialty: 'Tandoor & Slow-Braised Curries',
    bio: 'Master of 24-hour coal-fired dals, wood-smoked kebabs, and regional spice alchemy.',
  },
  {
    name: 'Chef Meera Deshmukh',
    role: 'Master Pastry & Sharbat Artisan',
    specialty: 'Heritage Mithai & Botanical Sharbats',
    bio: 'Crafting nostalgic Indian desserts and house-infused floral sharbats with modern finesse.',
  },
];

const GUEST_REVIEWS = [
  {
    name: 'Aarav & Naina Kapoor',
    location: 'Connaught Place, Delhi',
    quote: 'Every dish arrives with a story. The Dahi Bhalla theatre and 24-hour Dal Karigari made our anniversary unforgettable.',
  },
  {
    name: 'Rhea Sengupta',
    location: 'Noida Sector 51',
    quote: 'Warm hospitality, stunning artisanal interiors, and flavors that feel both deeply nostalgic and excitingly new.',
  },
  {
    name: 'Vikramjeet Singh',
    location: 'Chandigarh',
    quote: 'From the first welcome sharbat to the Shahi Tukda, the craftsmanship in every detail is unmatched.',
  },
];

const FAQS = [
  {
    q: 'What kind of cuisine does Karigari offer?',
    a: 'Karigari serves contemporary Indian cuisine with a creative storytelling twist — blending traditional North Indian and royal heritage flavors with modern presentation and techniques.',
  },
  {
    q: 'What makes Karigari different from other restaurants?',
    a: 'Every dish is crafted by seasoned Karigars (culinary artisans) with an authentic backstory, tableside theatrical finishes, house-ground spices, and warm immersive interiors.',
  },
  {
    q: 'Do you offer vegetarian, Jain, and gluten-friendly options?',
    a: 'Yes, over half of our storytelling menu features signature vegetarian creations, and our kitchen happily customizes dishes for Jain or gluten-sensitive guests.',
  },
  {
    q: 'Can I book a table for large family celebrations or corporate dining?',
    a: 'Absolutely. All our flagship locations feature dedicated private and group dining zones. Use the reservation form below to request your preferred outlet and time.',
  },
];

export function KarigariHero() {
  return (
    <section
      id="hero"
      className="py-5 py-lg-6 position-relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FFFDF9 0%, #FFF0DA 55%, #F0F5FA 100%)',
        color: '#111111',
      }}
    >
      <div className="container-xl px-3 px-md-4 py-lg-4">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 fw-semibold small"
              style={{ background: '#FFFFFF', border: '1px solid #E5D5B8', color: '#046BD2' }}
            >
              <Sparkles size={14} /> Karigari — Ek Ehsaas
            </div>

            <h1
              className="display-4 fw-bold mb-3 lh-sm"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#111111' }}
            >
              A Journey of Taste,{' '}
              <span style={{ color: '#046BD2', fontStyle: 'italic' }}>Built by Karigars</span>
            </h1>

            {/* Decorative brush underline matching Karigari aesthetic */}
            <svg width="220" height="14" viewBox="0 0 220 14" fill="none" className="mb-3">
              <path
                d="M3 10C58 2 142 2 217 9"
                stroke="#C6A15B"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            <p className="lead mb-4" style={{ color: '#334155', lineHeight: 1.7, maxWidth: 540 }}>
              Celebrating the artistry behind Indian cuisine — where heirloom recipes, slow-simmered spices, and modern plating come together in an unforgettable dining experience.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4">
              <a
                href="#dishes"
                className="btn rounded-pill px-4 py-2.5 fw-semibold text-white d-inline-flex align-items-center gap-2"
                style={{ background: '#046BD2', boxShadow: '0 8px 24px rgba(4, 107, 210, 0.25)' }}
              >
                <Utensils size={16} /> Explore Storytelling Menu
              </a>
              <a
                href="#contact"
                className="btn rounded-pill px-4 py-2.5 fw-semibold d-inline-flex align-items-center gap-2"
                style={{ background: '#FFFFFF', color: '#111111', border: '1px solid #D1D5DB' }}
              >
                <Calendar size={16} /> Reserve a Table
              </a>
            </div>

            <div className="row g-3 pt-2">
              {[
                ['14+', 'Signature Outlets'],
                ['4.9★', 'Guest Dining Rating'],
                ['100%', 'Handcrafted Spices'],
              ].map(([stat, label]) => (
                <div className="col-4" key={label}>
                  <div className="p-3 rounded-3 bg-white border" style={{ borderColor: '#ECEFF3' }}>
                    <div className="fw-bold fs-4" style={{ color: '#046BD2', fontFamily: "'Playfair Display', serif" }}>
                      {stat}
                    </div>
                    <div className="small" style={{ color: '#475569', fontSize: '0.75rem' }}>{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-6">
            <div className="position-relative">
              <div
                className="rounded-4 overflow-hidden shadow-lg border bg-white p-2"
                style={{ borderColor: '#E6E6E6' }}
              >
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80"
                  alt="Karigari Fine Dining Interior"
                  className="w-100 rounded-3 object-fit-cover"
                  style={{ height: 420 }}
                />
              </div>
              <div
                className="position-absolute bottom-0 start-0 m-3 p-3 rounded-3 shadow bg-white border"
                style={{ borderColor: '#E5D5B8', maxWidth: 270 }}
              >
                <div className="d-flex align-items-center gap-2 fw-bold small" style={{ color: '#111111' }}>
                  <Flame size={16} style={{ color: '#C6A15B' }} /> Live Tandoor &amp; Kitchen
                </div>
                <div className="small mt-1" style={{ color: '#475569', fontSize: '0.76rem' }}>
                  Open daily 12:00 PM – 11:30 PM • Crafted fresh for every table
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KarigariStory() {
  return (
    <section id="story" className="py-5 bg-white" style={{ color: '#111111' }}>
      <div className="container-xl px-3 px-md-4 py-lg-4">
        <div className="row align-items-center g-5">
          <div className="col-lg-5">
            <div className="rounded-4 overflow-hidden shadow-sm border p-2" style={{ background: '#FFF0DA', borderColor: '#E5D5B8' }}>
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
                alt="About Karigari Restaurants"
                className="w-100 rounded-3 object-fit-cover"
                style={{ height: 380 }}
              />
            </div>
          </div>

          <div className="col-lg-7">
            <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
              About Karigari Restaurants
            </div>
            <h2 className="display-6 fw-bold mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Craftsmanship Passed Through Generations of Karigars
            </h2>
            <p className="mb-3" style={{ color: '#475569', lineHeight: 1.8 }}>
              Karigari — meaning true artistry — was born to honor the unsung culinary craftsmen who turn humble regional ingredients into timeless memories. Every spice blend is roasted in-house, every stock simmers patiently, and every plate tells a story of India’s diverse kitchens.
            </p>
            <p className="mb-4" style={{ color: '#475569', lineHeight: 1.8 }}>
              From nostalgic Purani Dilli chaats to royal slow-cooked curries and artisanal botanical sharbats, we pair heritage warmth with contemporary fine-dining elegance.
            </p>

            <div className="row g-3">
              {[
                ['Heirloom Recipes', 'Authentic regional techniques preserved without shortcuts.'],
                ['Theatrical Plating', 'Table-side aromas, copperware, and memorable presentation.'],
                ['Warm Hospitality', 'Thoughtful service designed for family feasts & celebrations.'],
              ].map(([title, desc]) => (
                <div className="col-md-4" key={title}>
                  <div className="p-3 rounded-3 h-100" style={{ background: '#FBFBFB', border: '1px solid #ECEFF3' }}>
                    <div className="fw-bold small mb-1" style={{ color: '#111111' }}>{title}</div>
                    <div className="small" style={{ color: '#475569', fontSize: '0.78rem' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KarigariDishes({ onSelectDish }) {
  const [activeCat, setActiveCat] = useState('All');
  const categories = ['All', 'Signature Mains', 'Tandoor & Kebabs', 'Chaats & Starters', 'Sharbats & Desserts'];

  const visible = activeCat === 'All'
    ? STORYTELLING_DISHES
    : STORYTELLING_DISHES.filter((d) => d.category === activeCat);

  return (
    <section id="dishes" className="py-5" style={{ background: '#F9FAFB', color: '#111111' }}>
      <div className="container-xl px-3 px-md-4 py-lg-4">
        <div className="text-center mb-4">
          <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
            Culinary Anthology
          </div>
          <h2 className="display-6 fw-bold mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Our Storytelling Dishes
          </h2>
          <p className="small mx-auto mb-4" style={{ color: '#475569', maxWidth: 560 }}>
            Each creation carries a regional heritage, slow-crafted by our Head Karigars with hand-pounded spices.
          </p>

          <div className="d-flex justify-content-center flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="btn btn-sm rounded-pill px-3 py-1.5 fw-semibold"
                style={{
                  background: activeCat === cat ? '#046BD2' : '#FFFFFF',
                  color: activeCat === cat ? '#FFFFFF' : '#334155',
                  border: activeCat === cat ? '1px solid #046BD2' : '1px solid #D1D5DB',
                }}
                onClick={() => setActiveCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="row g-4">
          {visible.map((dish) => (
            <div className="col-md-6 col-lg-4" key={dish.id}>
              <div className="card h-100 border rounded-4 overflow-hidden shadow-sm bg-white" style={{ borderColor: '#E7E7E7' }}>
                <div className="position-relative">
                  <img src={dish.image} alt={dish.name} className="w-100 object-fit-cover" style={{ height: 215 }} />
                  <span
                    className="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-1"
                    style={{ background: '#FFF0DA', color: '#111111', border: '1px solid #E5D5B8' }}
                  >
                    {dish.tag}
                  </span>
                  <span
                    className="position-absolute top-0 end-0 m-3 badge rounded-pill px-2 py-1"
                    style={{ background: dish.veg ? '#16A34A' : '#DC2626', color: '#FFFFFF' }}
                  >
                    {dish.veg ? 'VEG' : 'NON-VEG'}
                  </span>
                </div>
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h5 className="fw-bold mb-0" style={{ fontFamily: "'Playfair Display', serif", color: '#111111' }}>
                      {dish.name}
                    </h5>
                    <span className="fw-bold font-mono" style={{ color: '#046BD2' }}>{dish.price}</span>
                  </div>
                  <p className="small flex-grow-1 mb-3" style={{ color: '#475569', lineHeight: 1.6 }}>
                    {dish.story}
                  </p>
                  <a
                    href="#contact"
                    onClick={() => onSelectDish?.(dish.name)}
                    className="btn btn-sm rounded-pill fw-semibold w-100"
                    style={{ background: '#F0F5FA', color: '#046BD2', border: '1px solid #D6E4F5' }}
                  >
                    Reserve &amp; Taste This Dish
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function KarigariLocations({ onSelectLocation }) {
  return (
    <section id="locations" className="py-5 bg-white" style={{ color: '#111111' }}>
      <div className="container-xl px-3 px-md-4 py-lg-4">
        <div className="text-center mb-5">
          <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
            Across India
          </div>
          <h2 className="display-6 fw-bold mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Our Locations
          </h2>
          <p className="small mx-auto" style={{ color: '#475569', maxWidth: 520 }}>
            Visit our signature dining rooms designed with warm brass accents, handcrafted murals, and welcoming hospitality.
          </p>
        </div>

        <div className="row g-4">
          {LOCATIONS.map((loc) => (
            <div className="col-md-6 col-lg-4" key={loc.city}>
              <div className="p-4 rounded-4 h-100 border d-flex flex-column justify-content-between" style={{ background: '#FBFBFB', borderColor: '#E7E7E7' }}>
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <h5 className="fw-bold mb-0" style={{ fontFamily: "'Playfair Display', serif", color: '#111111' }}>
                      {loc.city}
                    </h5>
                    <span className="badge rounded-pill" style={{ background: '#FFF0DA', color: '#111111' }}>{loc.seats}</span>
                  </div>
                  <div className="small d-flex align-items-start gap-2 mb-2" style={{ color: '#475569' }}>
                    <MapPin size={14} className="mt-1 flex-shrink-0" style={{ color: '#046BD2' }} />
                    <span>{loc.address}</span>
                  </div>
                  <div className="small d-flex align-items-center gap-2 mb-3" style={{ color: '#475569' }}>
                    <Clock size={14} style={{ color: '#C6A15B' }} />
                    <span>{loc.hours}</span>
                  </div>
                </div>
                <a
                  href="#contact"
                  onClick={() => onSelectLocation?.(loc.city)}
                  className="btn btn-sm rounded-pill fw-semibold"
                  style={{ border: '1px solid #046BD2', color: '#046BD2', background: '#FFFFFF' }}
                >
                  Book Table at {loc.city.split(',')[0]}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function KarigariChefsAndPress() {
  return (
    <section id="chefs" className="py-5" style={{ background: '#FFFDF9', color: '#111111', borderTop: '1px solid #ECEFF3', borderBottom: '1px solid #ECEFF3' }}>
      <div className="container-xl px-3 px-md-4 py-lg-4">
        <div className="text-center mb-5">
          <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
            Culinary Leadership
          </div>
          <h2 className="display-6 fw-bold mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Our Head Karigars
          </h2>
          <p className="small mx-auto" style={{ color: '#475569', maxWidth: 520 }}>
            The master artisans behind every spice blend, slow-cooked curry, and unforgettable evening.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {HEAD_KARIGARS.map((chef) => (
            <div className="col-md-4" key={chef.name}>
              <div className="p-4 rounded-4 h-100 bg-white border shadow-sm" style={{ borderColor: '#E7E7E7' }}>
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: 52, height: 52, background: '#FFF0DA', color: '#046BD2' }}
                >
                  <ChefHat size={24} />
                </div>
                <h5 className="fw-bold mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>{chef.name}</h5>
                <div className="small fw-semibold mb-2" style={{ color: '#046BD2' }}>{chef.role}</div>
                <div className="badge rounded-pill mb-3" style={{ background: '#F0F5FA', color: '#1E293B' }}>{chef.specialty}</div>
                <p className="small mb-0" style={{ color: '#475569', lineHeight: 1.65 }}>{chef.bio}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Achievements & In The News */}
        <div className="p-4 rounded-4 bg-white border" style={{ borderColor: '#E5D5B8' }}>
          <div className="row align-items-center g-3 text-center text-md-start">
            <div className="col-md-4">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-2 fw-bold" style={{ color: '#111111' }}>
                <Award size={20} style={{ color: '#C6A15B' }} />
                <span>Our Achievements &amp; In The News</span>
              </div>
            </div>
            <div className="col-md-8 d-flex flex-wrap justify-content-center justify-content-md-end gap-3">
              {[
                'Times Food Award — Best North Indian',
                'Restaurant India — Culinary Excellence',
                'Featured in Vogue & Architectural Digest',
              ].map((badge) => (
                <span
                  key={badge}
                  className="d-inline-flex align-items-center gap-1 px-3 py-2 rounded-pill small fw-semibold"
                  style={{ background: '#FFF0DA', color: '#111111' }}
                >
                  <Newspaper size={13} style={{ color: '#046BD2' }} /> {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KarigariReviewsAndFaq({ selectedLocation, selectedDish }) {
  const { addToast } = useToast();
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    guests: '4 Guests',
    date: '',
    location: selectedLocation || 'Noida Sector 51',
    notes: selectedDish ? `Interested in tasting: ${selectedDish}` : '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleReserve = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast(`Table request received for ${form.location || selectedLocation}! Our host team will confirm shortly.`);
  };

  return (
    <>
      {/* Testimonials */}
      <section className="py-5 bg-white" style={{ color: '#111111' }}>
        <div className="container-xl px-3 px-md-4 py-lg-3">
          <div className="text-center mb-4">
            <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
              Guest Chronicles
            </div>
            <h2 className="display-6 fw-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              What Guests Say
            </h2>
          </div>

          <div className="row g-4">
            {GUEST_REVIEWS.map((rev) => (
              <div className="col-md-4" key={rev.name}>
                <div className="p-4 rounded-4 h-100 border" style={{ background: '#FBFBFB', borderColor: '#E7E7E7' }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex gap-1" style={{ color: '#F59E0B' }}>
                      {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="#F59E0B" />)}
                    </div>
                    <Quote size={18} style={{ color: '#046BD2', opacity: 0.45 }} />
                  </div>
                  <p className="small mb-3" style={{ color: '#334155', lineHeight: 1.7 }}>“{rev.quote}”</p>
                  <div className="fw-bold small">{rev.name}</div>
                  <div className="small" style={{ color: '#475569', fontSize: '0.74rem' }}>{rev.location}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="py-5" style={{ background: '#F9FAFB', color: '#111111' }}>
        <div className="container-xl px-3 px-md-4" style={{ maxWidth: 860 }}>
          <div className="text-center mb-4">
            <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
              Good To Know
            </div>
            <h2 className="display-6 fw-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              FAQs
            </h2>
          </div>

          <div className="d-flex flex-column gap-2">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-3 border bg-white overflow-hidden" style={{ borderColor: '#E7E7E7' }}>
                  <button
                    type="button"
                    className="w-100 text-start p-3 px-4 bg-white border-0 d-flex justify-content-between align-items-center fw-semibold"
                    style={{ color: '#111111' }}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 160ms ease', color: '#046BD2' }} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3 small" style={{ color: '#475569', lineHeight: 1.7 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connect / Reserve Table */}
      <section id="contact" className="py-5 bg-white" style={{ color: '#111111' }}>
        <div className="container-xl px-3 px-md-4 py-lg-3">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <div className="text-uppercase fw-bold small mb-2" style={{ color: '#046BD2', letterSpacing: '0.16em' }}>
                Connect With Us
              </div>
              <h2 className="display-6 fw-bold mb-3" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Reserve Your Table
              </h2>
              <p className="small mb-4" style={{ color: '#475569', lineHeight: 1.7 }}>
                Planning an intimate dinner, family celebration, or corporate gathering? Share your preferred outlet and timing, and our hospitality team will have your table ready.
              </p>
              <div className="p-3 rounded-3" style={{ background: '#FFF0DA', border: '1px solid #E5D5B8' }}>
                <div className="fw-bold small mb-1">Direct Concierge Desk</div>
                <div className="small" style={{ color: '#334155' }}>+91 98100 45210 • reservations@aureliakarigari.com</div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="p-4 rounded-4 border shadow-sm" style={{ background: '#FBFBFB', borderColor: '#E7E7E7' }}>
                {submitted ? (
                  <div className="text-center py-4">
                    <CheckCircle2 size={44} className="mb-2" style={{ color: '#16A34A' }} />
                    <h4 className="fw-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Reservation Request Received</h4>
                    <p className="small text-muted mb-3">
                      Thank you, {form.name}. Our team at {form.location || selectedLocation} will reach out on {form.phone}.
                    </p>
                    <button type="button" className="btn btn-sm rounded-pill px-4 text-white" style={{ background: '#046BD2' }} onClick={() => setSubmitted(false)}>
                      Make Another Request
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleReserve} className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Full Name</label>
                      <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Guest Name" required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Phone Number</label>
                      <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98..." required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Location</label>
                      <select
                        className="form-select"
                        value={selectedLocation || form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                      >
                        {LOCATIONS.map((l) => <option key={l.city} value={l.city}>{l.city}</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Date</label>
                      <input type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Party Size</label>
                      <select className="form-select" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })}>
                        <option>2 Guests</option>
                        <option>4 Guests</option>
                        <option>6 Guests</option>
                        <option>8+ Group / Private</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Special Requests / Dish Note</label>
                      <input
                        className="form-control"
                        value={selectedDish && !form.notes ? `Interested in tasting: ${selectedDish}` : form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Anniversary setup, Jain preference, etc."
                      />
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn rounded-pill px-4 py-2 fw-semibold text-white w-100" style={{ background: '#046BD2' }}>
                        Confirm Reservation Request
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

