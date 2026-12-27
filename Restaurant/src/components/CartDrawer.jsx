import React from "react";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  gstAmount,
  deliveryFee,
  grandTotal,
  orderPlaced,
  orderNumber,
  onIncrement,
  onDecrement,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onResetOrderModal,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-stone-900">Your Order</h2>
          </div>
          <div className="flex items-center gap-2">
            {cartItems.length > 0 && !orderPlaced && (
              <button
                onClick={onClearCart}
                className="text-xs font-medium text-stone-500 hover:text-rose-600 px-2.5 py-1 rounded-full hover:bg-rose-50 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close cart"
              className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Content */}
        {orderPlaced ? (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-stone-900">
              Order Confirmed!
            </h3>
            <p className="text-sm text-stone-600 mt-2 max-w-xs">
              Thank you for dining with Saffron &amp; Stone. Our kitchen has
              started preparing your order.
            </p>
            <div className="mt-5 px-4 py-2.5 rounded-xl bg-stone-100 border border-stone-200 text-xs font-mono font-semibold text-stone-800">
              Order ID: {orderNumber}
            </div>
            <button
              onClick={onResetOrderModal}
              className="mt-8 w-full py-3 rounded-full bg-stone-900 hover:bg-amber-600 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Back to Menu
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex-grow flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-stone-800">
              Your cart is empty
            </h3>
            <p className="text-sm text-stone-500 mt-1 max-w-xs">
              Explore our menu and add your favorite dishes to get started.
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            {/* Cart Item List */}
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-grow min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-stone-900 leading-snug truncate">
                        {item.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-stone-400 hover:text-rose-600 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      ₹{item.price} each
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      {/* Quantity Stepper (- qty +) */}
                      <div className="inline-flex items-center bg-white border border-stone-200 rounded-full p-0.5">
                        <button
                          onClick={() => onDecrement(item.id)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-bold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onIncrement(item.id)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-bold text-sm text-stone-900">
                        ₹{item.totalPrice}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bill Breakdown & Checkout Footer */}
            <div className="p-6 bg-stone-50 border-t border-stone-200 space-y-3">
              {subtotal < 800 && (
                <div className="text-xs text-amber-800 bg-amber-100/80 border border-amber-200 px-3 py-2 rounded-xl">
                  Add ₹{800 - subtotal} more for{" "}
                  <span className="font-semibold">Free Delivery</span>.
                </div>
              )}

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>GST (5%)</span>
                  <span>₹{gstAmount}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600 font-medium">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-stone-200 flex justify-between text-base font-bold text-stone-900">
                  <span>Grand Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={onPlaceOrder}
                className="w-full py-3.5 rounded-full bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
              >
                Place Order • ₹{grandTotal}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
