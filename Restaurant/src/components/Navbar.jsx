import React from "react";
import { ShoppingBag, Utensils } from "lucide-react";

export default function Navbar({
  totalItemCount,
  subtotal,
  onOpenCart,
  onScrollToSection,
}) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-3 group"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-600 to-orange-700 flex items-center justify-center text-white shadow-md shadow-amber-600/20 group-hover:scale-105 transition-transform">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-stone-900 block leading-none">
              Saffron <span className="text-amber-600">&amp;</span> Stone
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-stone-500 font-medium">
              Modern Artisan Kitchen
            </span>
          </div>
        </a>

        {/* Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => onScrollToSection("menu-section")}
            className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors cursor-pointer"
          >
            Menu
          </button>
          <button
            onClick={() => onScrollToSection("about-section")}
            className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors cursor-pointer"
          >
            Our Story
          </button>
          <button
            onClick={() => onScrollToSection("footer-section")}
            className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors cursor-pointer"
          >
            Contact &amp; Hours
          </button>
        </nav>

        {/* Cart Trigger Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCart}
            aria-label="Open shopping cart"
            className="relative flex items-center gap-2.5 bg-stone-900 hover:bg-amber-600 text-white px-4 sm:px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {subtotal > 0 && (
              <span className="hidden md:inline text-xs text-stone-300 border-l border-stone-700 pl-2.5">
                ₹{subtotal}
              </span>
            )}
            <span
              className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-xs font-bold rounded-full transition-transform ${
                totalItemCount > 0
                  ? "bg-amber-500 text-stone-950 scale-100"
                  : "bg-stone-700 text-stone-200"
              }`}
            >
              {totalItemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}