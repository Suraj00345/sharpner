import React from "react";
import {
  Utensils,
  MapPin,
  Phone,
  Clock,
  Camera,
  Share2,
  Globe,
} from "lucide-react";

export default function Footer({ onSelectCategory, onScrollToSection }) {
  return (
    <footer
      id="footer-section"
      className="bg-stone-950 text-stone-300 border-t border-stone-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white">
                <Utensils className="w-5 h-5" />
              </div>
              <span className="text-xl font-serif font-bold text-white">
                Saffron <span className="text-amber-500">&amp;</span> Stone
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed mb-5">
              Celebrating India’s rich culinary heritage through wood-fired
              artistry, seasonal ingredients, and warm hospitality.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-white hover:border-amber-500 transition-colors"
              >
                <Camera className="w-4 h-4" />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Social Share"
                className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-white hover:border-amber-500 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="#website"
                onClick={(e) => e.preventDefault()}
                aria-label="Website"
                className="w-9 h-9 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-400 hover:text-white hover:border-amber-500 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-semibold uppercase tracking-wider text-xs mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => {
                    onSelectCategory("All");
                    onScrollToSection("menu-section");
                  }}
                  className="text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Full Menu
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onSelectCategory("Starters");
                    onScrollToSection("menu-section");
                  }}
                  className="text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Small Plates &amp; Starters
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onSelectCategory("Mains");
                    onScrollToSection("menu-section");
                  }}
                  className="text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Signature Mains
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onSelectCategory("Desserts");
                    onScrollToSection("menu-section");
                  }}
                  className="text-stone-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Artisan Desserts
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h4 className="text-white font-semibold uppercase tracking-wider text-xs mb-4">
              Visit &amp; Contact
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                <span>42 Park Street, Heritage Quarter, Kolkata 700016</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>+91 98300 45120</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Hours */}
          <div>
            <h4 className="text-white font-semibold uppercase tracking-wider text-xs mb-4">
              Opening Hours
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                <div>
                  <p className="text-white font-medium">Mon – Fri</p>
                  <p>12:00 PM – 11:00 PM</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                <div>
                  <p className="text-white font-medium">Sat – Sun</p>
                  <p>11:30 AM – 11:45 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} Saffron &amp; Stone Kitchen. All rights
            reserved.
          </p>
          <p>Freshly prepared to order • Prices exclusive of 5% GST</p>
        </div>
      </div>
    </footer>
  );
}
