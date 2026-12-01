import React, { useState, useEffect, useMemo } from "react";
import {
  Bus,
  User,
  Mail,
  Phone,
  Filter,
  Edit2,
  Trash2,
  Plus,
  Check,
  X,
  Ticket,
  Search,
} from "lucide-react";

// Available bus routes/numbers
const BUS_OPTIONS = ["Bus 1", "Bus 2", "Bus 3"];

// Helper function to assign distinct badge colors per bus
const getBusBadgeStyles = (bus) => {
  switch (bus) {
    case "Bus 1":
      return "bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20";
    case "Bus 2":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20";
    case "Bus 3":
      return "bg-purple-50 text-purple-700 border-purple-200 ring-purple-600/20";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200 ring-slate-600/20";
  }
};

export default function App() {
  // Initialize bookings state from localStorage under the exact key "bookings"
  const [bookings, setBookings] = useState(() => {
    try {
      const savedBookings = localStorage.getItem("bookings");
      return savedBookings ? JSON.parse(savedBookings) : [];
    } catch (error) {
      console.error("Failed to parse bookings from localStorage:", error);
      return [];
    }
  });

  // Form input states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bus, setBus] = useState("Bus 1");

  // Edit & Filter states
  const [editId, setEditId] = useState(null);
  const [filterBus, setFilterBus] = useState("All");

  // Sync bookings to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("bookings", JSON.stringify(bookings));
    } catch (error) {
      console.error("Failed to save bookings to localStorage:", error);
    }
  }, [bookings]);

  // Derived filtered bookings list — automatically stays consistent with filterBus on add/edit/delete
  const filteredBookings = useMemo(() => {
    if (filterBus === "All") {
      return bookings;
    }
    return bookings.filter((booking) => booking.bus === filterBus);
  }, [bookings, filterBus]);

  // Reset form fields and exit edit mode
  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setBus("Bus 1");
    setEditId(null);
  };

  // Handle form submission for creating or updating a booking
  const handleSubmit = (e) => {
    e.preventDefault();

    const bookingData = {
      id: editId || Date.now(),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      bus,
    };

    if (editId) {
      // Update existing booking
      setBookings((prevBookings) =>
        prevBookings.map((item) => (item.id === editId ? bookingData : item)),
      );
    } else {
      // Add new booking
      setBookings((prevBookings) => [...prevBookings, bookingData]);
    }

    resetForm();
  };

  // Populate form fields with booking details for editing
  const handleEdit = (booking) => {
    setName(booking.name);
    setEmail(booking.email);
    setPhone(booking.phone);
    setBus(booking.bus);
    setEditId(booking.id);
  };

  // Delete a booking by ID
  const handleDelete = (id) => {
    setBookings((prevBookings) =>
      prevBookings.filter((booking) => booking.id !== id),
    );
    // If the user deletes the item currently being edited, reset the form
    if (editId === id) {
      resetForm();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-sm">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Bus Booking{" "}
                <span role="img" aria-label="bus">
                  🚌
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Manage passenger seat reservations and schedules
              </p>
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center gap-2.5 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 self-start sm:self-auto">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <label
              htmlFor="filterBus"
              className="text-sm font-medium text-slate-600 whitespace-nowrap"
            >
              Filter:
            </label>
            <select
              id="filterBus"
              value={filterBus}
              onChange={(e) => setFilterBus(e.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer pr-2"
            >
              <option value="All">All ({bookings.length})</option>
              {BUS_OPTIONS.map((busOption) => {
                const count = bookings.filter(
                  (b) => b.bus === busOption,
                ).length;
                return (
                  <option key={busOption} value={busOption}>
                    {busOption} ({count})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Booking Form Card */}

          <section className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-7 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-indigo-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  {editId ? "Edit Reservation" : "New Reservation"}
                </h2>
              </div>
              {editId && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                  Editing Mode
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name Input */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Passenger Name
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. aarav@example.com"
                    className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Phone Input */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Bus Number Select */}
              <div>
                <label
                  htmlFor="bus"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Bus Number
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Bus className="w-4 h-4" />
                  </div>
                  <select
                    id="bus"
                    value={bus}
                    onChange={(e) => setBus(e.target.value)}
                    className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                  >
                    {BUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer ${
                    editId
                      ? "bg-amber-600 hover:bg-amber-500 focus:ring-amber-500"
                      : "bg-indigo-600 hover:bg-indigo-500 focus:ring-indigo-500"
                  }`}
                >
                  {editId ? (
                    <>
                      <Check className="w-4 h-4" />
                      Update Booking
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Book
                    </>
                  )}
                </button>

                {editId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Right Column: Bookings Table Card */}
          <section className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Passenger Manifest
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {filterBus === "All"
                    ? "Showing all scheduled bus reservations"
                    : `Filtered by ${filterBus}`}
                </p>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                {filteredBookings.length}{" "}
                {filteredBookings.length === 1 ? "Booking" : "Bookings"}
              </span>
            </div>

            {filteredBookings.length === 0 ? (
              /* Empty State */
              <div className="px-6 py-16 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  No bookings found
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  {bookings.length === 0
                    ? "Get started by filling out the reservation form to book your first passenger."
                    : `There are currently no reservations assigned to ${filterBus}.`}
                </p>
                {filterBus !== "All" && bookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilterBus("All")}
                    className="mt-4 inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer"
                  >
                    Show all bookings
                  </button>
                )}
              </div>
            ) : (
              /* Responsive Table Container */
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Name</th>
                      <th className="py-3.5 px-5">Email</th>
                      <th className="py-3.5 px-5">Phone</th>
                      <th className="py-3.5 px-5">Bus</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredBookings.map((booking) => {
                      const isBeingEdited = editId === booking.id;
                      return (
                        <tr
                          key={booking.id}
                          className={`transition-colors ${
                            isBeingEdited
                              ? "bg-amber-50/60"
                              : "hover:bg-slate-50/90"
                          }`}
                        >
                          <td className="py-4 px-5 font-medium text-slate-900 whitespace-nowrap">
                            {booking.name}
                          </td>
                          <td className="py-4 px-5 text-slate-600 whitespace-nowrap">
                            {booking.email}
                          </td>
                          <td className="py-4 px-5 text-slate-600 whitespace-nowrap">
                            {booking.phone}
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ring-1 ring-inset ${getBusBadgeStyles(
                                booking.bus,
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {booking.bus}
                            </span>
                          </td>
                          <td className="py-4 px-5 whitespace-nowrap text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(booking)}
                                title="Edit booking"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(booking.id)}
                                title="Delete booking"
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-1.5 text-xs font-medium text-rose-700 shadow-2xs hover:bg-rose-600 hover:text-white hover:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
