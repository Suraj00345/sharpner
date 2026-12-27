import React, { useState, useMemo } from "react";
import { Plus, Minus, Search, Clock, Star } from "lucide-react";
import { MENU_ITEMS, CATEGORIES } from "./menuData";

export default function MenuSection({
  cart,
  selectedCategory,
  setSelectedCategory,
  onAddToCart,
  onIncrement,
  onDecrement,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = !vegOnly || item.isVeg;
      return matchesCategory && matchesSearch && matchesVeg;
    });
  }, [selectedCategory, searchQuery, vegOnly]);

  return (
    <section
      id="menu-section"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
            Seasonal Selection
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 mt-1">
            Our Signature Menu
          </h2>
          <p className="text-stone-600 mt-2 max-w-xl">
            Select your favorite dishes and customize quantities directly from
            the menu cards.
          </p>
        </div>

        {/* Search & Veg Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes..."
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all"
            />
          </div>

          <button
            onClick={() => setVegOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${
              vegOnly
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white text-stone-700 border-stone-200 hover:border-emerald-500"
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                vegOnly ? "border-white bg-white" : "border-emerald-600"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            </span>
            Pure Veg Only
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-stone-900 text-white shadow-md"
                  : "bg-white text-stone-600 border border-stone-200 hover:border-stone-400 hover:text-stone-900"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Menu Food Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
          <p className="text-lg font-medium text-stone-700">
            No dishes match your filter.
          </p>
          <p className="text-sm text-stone-500 mt-1">
            Try clearing your search or switching categories.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              setVegOnly(false);
            }}
            className="mt-4 px-5 py-2 bg-amber-600 text-white text-sm font-medium rounded-full hover:bg-amber-700 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredItems.map((item) => {
            const quantityInCart = cart[item.id] || 0;

            return (
              <div
                key={item.id}
                className="group bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-stone-300 transition-all duration-300 flex flex-col"
              >
                {/* Food Image Container */}
                <div className="relative h-56 overflow-hidden bg-stone-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span
                      title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                      className="w-6 h-6 rounded-md bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center"
                    >
                      <span
                        className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center ${
                          item.isVeg ? "border-emerald-600" : "border-rose-600"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                          }`}
                        />
                      </span>
                    </span>

                    {item.isPopular && (
                      <span className="px-3 py-1 rounded-full bg-amber-500 text-stone-950 text-xs font-bold shadow-sm">
                        Bestseller
                      </span>
                    )}
                  </div>

                  {/* Bottom Image Metadata */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-medium">
                    <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-full">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {item.rating}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5 text-stone-300" />
                      {item.prepTime}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-1">
                      {item.category}
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 leading-snug group-hover:text-amber-700 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-sm text-stone-600 mt-2 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Price & Interactive Cart Controls */}
                  <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-stone-400 block">
                        Price
                      </span>
                      <span className="text-xl font-bold text-stone-900">
                        ₹{item.price}
                      </span>
                    </div>

                    {quantityInCart === 0 ? (
                      <button
                        onClick={() => onAddToCart(item.id)}
                        className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-semibold text-sm px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add to Cart
                      </button>
                    ) : (
                      <div className="inline-flex items-center bg-stone-900 text-white rounded-full p-1 shadow-md">
                        <button
                          onClick={() => onDecrement(item.id)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-stone-700 active:scale-90 transition-colors cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-[34px] text-center font-bold text-sm select-none"
                        >
                          {quantityInCart}
                        </span>
                        <button
                          onClick={() => onIncrement(item.id)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-8 rounded-full bg-amber-600 hover:bg-amber-500 flex items-center justify-center active:scale-90 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}