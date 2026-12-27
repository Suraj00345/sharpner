import React, { useState, useMemo } from "react";
import {
  Sparkles,
  ArrowRight,
  Flame,
  ChefHat,
  Leaf,
  Clock,
} from "lucide-react";
import { MENU_ITEMS,CATEGORIES } from "./components/menuData";
import Navbar from "./components/Navbar";
import MenuSection from "./components/MenuSection";
import CartDrawer from "./components/CartDrawer";
import Footer from "./components/Footer";

export default function App() {
  const [cart, setCart] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const handleAddToCart = (itemId) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const handleIncrement = (itemId) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const handleDecrement = (itemId) => {
    setCart((prev) => {
      const currentQty = prev[itemId] || 0;
      if (currentQty <= 1) {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      }
      return {
        ...prev,
        [itemId]: currentQty - 1,
      };
    });
  };

  const handleRemoveItem = (itemId) => {
    setCart((prev) => {
      const updated = { ...prev };
      delete updated[itemId];
      return updated;
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, quantity]) => {
        const product = MENU_ITEMS.find((item) => item.id === Number(id));
        if (!product) return null;
        return {
          ...product,
          quantity,
          totalPrice: product.price * quantity,
        };
      })
      .filter(Boolean);
  }, [cart]);

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.totalPrice, 0),
    [cartItems],
  );

  const gstAmount = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal > 0 ? (subtotal >= 800 ? 0 : 49) : 0;
  const grandTotal = subtotal + gstAmount + deliveryFee;

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handlePlaceOrder = () => {
    const randomOrderNum = `SS-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderNumber(randomOrderNum);
    setOrderPlaced(true);
    setCart({});
  };

  const resetOrderModal = () => {
    setOrderPlaced(false);
    setIsCartOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 font-sans selection:bg-amber-500 selection:text-white">
      <Navbar
        totalItemCount={totalItemCount}
        subtotal={subtotal}
        onOpenCart={() => {
          setOrderPlaced(false);
          setIsCartOpen(true);
        }}
        onScrollToSection={scrollToSection}
      />

      <main className="flex-grow">
        {/* Hero Banner */}
        <section className="relative overflow-hidden bg-stone-900 text-white">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1920&q=80"
              alt="Artisan culinary plating"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-900/85 to-stone-900/40" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Wood-Fired &amp; Contemporary Flavors
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight leading-[1.1] mb-6">
                Crafted over live embers, served with soul.
              </h1>
              <p className="text-base sm:text-lg text-stone-300 leading-relaxed mb-8 max-w-xl">
                Experience heritage Indian spices reimagined with global
                culinary craft. Freshly prepared to order using locally
                harvested organic produce.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollToSection("menu-section")}
                  className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold px-7 py-3.5 rounded-full transition-all shadow-lg shadow-amber-600/30 hover:translate-y-[-1px] cursor-pointer"
                >
                  Explore Menu
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-sm text-stone-200">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Free delivery on orders above ₹800</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights Bar */}
        <section
          id="about-section"
          className="bg-white border-b border-stone-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-100">
                <div className="p-3 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <ChefHat className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">
                    Chef-Curated Recipes
                  </h3>
                  <p className="text-sm text-stone-600 mt-1">
                    Small-batch spice blends roasted in-house daily for peak
                    aroma.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-100">
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <Leaf className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">
                    Farm-to-Table Produce
                  </h3>
                  <p className="text-sm text-stone-600 mt-1">
                    100% traceable herbs, heirloom vegetables, and coastal
                    seafood.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-100">
                <div className="p-3 rounded-xl bg-orange-100 text-orange-700 shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">
                    Express Hot Delivery
                  </h3>
                  <p className="text-sm text-stone-600 mt-1">
                    Insulated eco-packaging keeps every dish piping hot to your
                    door.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Menu Section */}
        <MenuSection
          cart={cart}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onAddToCart={handleAddToCart}
          onIncrement={handleIncrement}
          onDecrement={handleDecrement}
        />
      </main>

      <Footer
        onSelectCategory={setSelectedCategory}
        onScrollToSection={scrollToSection}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        subtotal={subtotal}
        gstAmount={gstAmount}
        deliveryFee={deliveryFee}
        grandTotal={grandTotal}
        orderPlaced={orderPlaced}
        orderNumber={orderNumber}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
        onResetOrderModal={resetOrderModal}
      />
    </div>
  );
}
