import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  Menu, 
  X, 
  MapPin, 
  Sparkles, 
  ShieldCheck, 
  FileCheck,
  User,
  ChevronRight,
  MessageCircle,
  Instagram
} from 'lucide-react';

export default function Navbar({ 
  cartCount, 
  cartTotal, 
  wishlistCount, 
  onOpenCart, 
  onOpenWishlist, 
  onOpenSearch,
  onOpenCertificate,
  onOpenAuth,
  currentUser,
  selectedCategory, 
  onSelectCategory,
  selectedBudget,
  onSelectBudget,
  userPincode,
  onOpenPincodeModal
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { 
      id: 'all', 
      label: 'All Jewellery', 
      mobileLabel: 'All 925 Fine Silver',
      badge: null 
    },
    { 
      id: 'rings', 
      label: 'Rings', 
      mobileLabel: 'Rings', 
      badge: 'Adjustable Free Size',
      badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200/90'
    },
    { 
      id: 'earrings', 
      label: 'Earrings & Huggies', 
      mobileLabel: 'Earrings & Huggies', 
      badge: 'Trending',
      badgeClass: 'bg-rose-50 text-rose-700 border border-rose-200/90'
    },
    { 
      id: 'necklaces', 
      label: 'Pendants & Necklaces', 
      mobileLabel: 'Pendants & Necklaces', 
      badge: null 
    },
    { 
      id: 'bracelets', 
      label: 'Bracelets & Cuffs', 
      mobileLabel: 'Bracelets & Cuffs', 
      badge: null 
    },
    { 
      id: 'mangalsutras', 
      label: 'Mangalsutras', 
      mobileLabel: 'Pure Silver Mangalsutras', 
      badge: 'Bestseller',
      badgeClass: 'bg-amber-100 text-amber-900 border border-amber-300 font-semibold'
    },
    { 
      id: 'men', 
      label: "Men's Silver", 
      mobileLabel: "Men's Silver Chains & Kadas", 
      badge: null 
    },
    { 
      id: 'gifting', 
      label: 'Gift Sets', 
      mobileLabel: 'Complete Gift Sets', 
      badge: 'Popular',
      badgeClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200/90'
    },
  ];

  return (
    <>
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-all duration-300 ${
      isScrolled ? 'shadow-md border-b border-slate-100 py-2.5' : 'border-b border-slate-200/70 py-3.5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Navbar Row */}
        <div className="flex items-center justify-between gap-4">
          
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-slate-700 hover:text-slate-950 focus:outline-none"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Brand Logo - Official PMS Silver Trend Logo */}
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => onSelectCategory('all')}>
            <img 
              src="/pms-logo.png" 
              alt="PMS Silver Trend Logo" 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover shadow-sm border border-amber-300/60 shrink-0"
            />
            <div className="hidden sm:block">
              <div className="flex items-baseline space-x-1.5">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-slate-900">
                  PMS
                </span>
                <span className="font-serif text-lg sm:text-xl font-light tracking-widest text-slate-700">
                  SILVER TREND
                </span>
              </div>
              <p className="text-[9px] tracking-[0.16em] uppercase text-slate-400 font-semibold -mt-1">
                Lala Pradeep Kumar Mohit Agarwal Saraf
              </p>
            </div>
          </div>

          {/* Quick Pincode delivery lookup pill (inspired by GIVA) */}
          <button 
            onClick={onOpenPincodeModal}
            className="hidden xl:flex items-center space-x-1.5 text-xs text-slate-600 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            <span>Deliver to: <strong className="text-slate-900 font-medium">{userPincode || 'Select Pincode'}</strong></span>
          </button>

          {/* Search Bar Input (Trigger for interactive modal or instant input) */}
          <div className="hidden md:flex flex-1 max-w-xs lg:max-w-md mx-2">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center space-x-3 text-left text-sm text-slate-400 bg-slate-50 hover:bg-slate-100/80 px-4 py-2 rounded-full border border-slate-200/90 transition shadow-inner group"
            >
              <Search className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
              <span className="text-xs lg:text-sm text-slate-500 font-normal">Search "Solitaire Ring", "Mangalsutra", "Gift"...</span>
              <kbd className="hidden lg:inline-block ml-auto text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-400">⌘K</kbd>
            </button>
          </div>

          {/* Right Action Icons: Certificate, Search (mobile), Wishlist, Cart */}
          <div className="flex items-center space-x-2 sm:space-x-3.5">
            
            {/* Authenticity Certificate Modal trigger button */}
            <button
              onClick={onOpenCertificate}
              className="hidden sm:flex items-center space-x-1 text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 px-2.5 py-1.5 rounded-full font-medium transition"
              title="View BIS 925 Hallmarking Certificate"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>BIS 925 Verified</span>
            </button>

            {/* Login / Member Profile Button */}
            {currentUser ? (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 text-xs text-slate-800 bg-amber-50 hover:bg-amber-100/80 border border-amber-200/90 px-2.5 sm:px-3 py-1.5 rounded-full font-medium transition shadow-2xs"
                title="My Account & Rewards"
              >
                <div className="w-5 h-5 rounded-full bg-slate-900 text-amber-300 flex items-center justify-center text-[10px] font-bold">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline font-semibold">{currentUser.name.split(' ')[0]}</span>
                <span className="hidden md:inline-block text-[10px] bg-amber-200/70 text-slate-800 font-bold px-1.5 rounded-full">
                  {currentUser.points} pts
                </span>
              </button>
            ) : (
              <button
                onClick={() => onOpenAuth('login')}
                className="flex items-center space-x-1.5 text-xs text-slate-700 hover:text-slate-950 bg-stone-50 hover:bg-stone-100 border border-stone-200/90 px-2.5 sm:px-3 py-1.5 rounded-full font-medium transition"
                aria-label="Sign In"
              >
                <User className="w-3.5 h-3.5 text-slate-700" />
                <span className="text-xs font-semibold">Login</span>
              </button>
            )}

            {/* Wishlist Button */}
            <button 
              onClick={onOpenWishlist}
              className="p-1.5 sm:p-2 text-slate-700 hover:text-rose-600 relative transition group"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 transition-transform group-hover:scale-110" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-fade-in shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button with Total Amount Pill */}
            <button 
              onClick={onOpenCart}
              className="flex items-center space-x-1.5 sm:space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full transition shadow-sm hover:shadow"
              aria-label="Open Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-xs font-semibold tracking-wide">
                  {cartTotal > 0 ? `₹${cartTotal.toLocaleString('en-IN')}` : 'Bag'}
                </span>
              </div>
            </button>

          </div>
        </div>

        {/* Mobile Tap-to-Search Bar (Minous & GIVA mobile style) */}
        <div className="mt-2.5 md:hidden">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center space-x-2.5 text-left text-xs text-slate-400 bg-stone-100 hover:bg-stone-200/70 px-3.5 py-2.5 rounded-full border border-stone-200/80 transition"
          >
            <Search className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500 truncate">Search "Solitaire Ring", "Mangalsutra", "Gift"...</span>
          </button>
        </div>

        {/* Secondary Category Navigation Bar (Desktop) */}
        <nav className="hidden lg:flex items-center justify-center space-x-7 pt-3 mt-1 border-t border-slate-100 text-sm font-medium">
          {navLinks.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative py-1 text-xs tracking-wider uppercase transition cursor-pointer flex items-center space-x-1.5 ${
                  isActive
                    ? 'text-slate-950 font-bold border-b-2 border-slate-900'
                    : 'text-slate-600 hover:text-slate-950 hover:border-b-2 hover:border-slate-300'
                }`}
              >
                <span>{cat.label}</span>
                {cat.badge && (
                  <span className="bg-rose-100 text-rose-700 text-[9px] font-semibold px-1.5 py-0.2 rounded-full lowercase tracking-normal">
                    {cat.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

      </div>
    </header>

    {/* Full-Screen Luxury Mobile Navigation Menu (rendered outside sticky backdrop-blur header) */}
    {mobileMenuOpen && (
      <div className="fixed inset-0 z-50 bg-white flex flex-col lg:hidden animate-fade-in">
        {/* Top Brand Header */}
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
          <div
            className="flex items-center space-x-3 cursor-pointer"
            onClick={() => {
              onSelectCategory('all');
              setMobileMenuOpen(false);
            }}
          >
            <img
              src="/pms-logo.png"
              alt="PMS Silver Trend"
              className="w-10 h-10 rounded-full object-cover shadow-2xs border border-amber-300/60 shrink-0"
            />
            <div>
              <span className="font-serif font-medium text-lg tracking-[0.14em] uppercase text-slate-900 block leading-tight">
                PMS SILVER TREND
              </span>
              <span className="text-[9px] tracking-[0.18em] uppercase text-stone-400 block font-medium">
                925 Fine Sterling Silver
              </span>
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-slate-700 hover:text-slate-950 rounded-full hover:bg-stone-100 transition"
            aria-label="Close Navigation Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="px-5 pt-4 pb-2 shrink-0">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSearch();
            }}
            className="w-full flex items-center space-x-3 text-left text-xs text-stone-500 bg-stone-100/90 hover:bg-stone-200/70 px-4 py-3 rounded-sm border border-stone-200/60 transition"
          >
            <Search className="w-4 h-4 text-stone-400 shrink-0" />
            <span>Search jewellery, rings, chains...</span>
          </button>
        </div>

        {/* Scrollable Luxury Collections List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-[10px] tracking-[0.22em] uppercase font-semibold text-amber-800/75 mb-3 px-1">
            Explore Collections
          </p>

          <div className="space-y-1">
            {navLinks.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-3.5 rounded-sm flex items-center justify-between transition ${
                    isSelected
                      ? 'bg-[#F6F2EE] text-amber-900 font-semibold'
                      : 'text-slate-900 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                    <span className="font-serif text-sm tracking-[0.12em] uppercase truncate">
                      {cat.id === 'all' ? 'HOME' : (cat.mobileLabel || cat.label)}
                    </span>
                    {cat.badge && (
                      <span className="text-[9px] tracking-normal normal-case font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200/80 shrink-0">
                        {cat.badge}
                      </span>
                    )}
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-amber-700' : 'text-stone-400'}`} />
                </button>
              );
            })}

            {/* About / BIS Certificate */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCertificate();
              }}
              className="w-full text-left px-3 py-3.5 rounded-sm flex items-center justify-between text-slate-900 hover:bg-stone-50 transition"
            >
              <span className="font-serif text-sm tracking-[0.12em] uppercase">
                BIS 925 AUTHENTICITY
              </span>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
            </button>

            {/* WhatsApp Stylist */}
            <a
              href="https://wa.me/919876543210?text=Hello%20PMS%20Silver%20Trend,%20I%20need%20help%20choosing%20jewellery"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-left px-3 py-3.5 rounded-sm flex items-center justify-between text-slate-900 hover:bg-stone-50 transition"
            >
              <span className="flex items-center space-x-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span className="font-serif text-sm tracking-[0.12em] uppercase">
                  WHATSAPP STYLIST
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/pmsbypreeti/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-left px-3 py-3.5 rounded-sm flex items-center justify-between text-slate-900 hover:bg-stone-50 transition"
            >
              <span className="flex items-center space-x-2.5">
                <Instagram className="w-4 h-4 text-rose-600" />
                <span className="font-serif text-sm tracking-[0.12em] uppercase">
                  INSTAGRAM
                </span>
                <span className="text-[10px] text-stone-400 font-medium tracking-normal normal-case">
                  @pmsbypreeti
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
            </a>
          </div>
        </div>

        {/* Bottom Pinned Sign In / Register Area */}
        <div className="px-5 py-5 border-t border-stone-200 bg-white shrink-0">
          {currentUser ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-sm font-semibold text-slate-900 truncate">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-stone-500 truncate">
                  {currentUser.email} • {currentUser.points} Coins
                </p>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="bg-slate-950 text-white text-[11px] font-semibold tracking-[0.15em] uppercase px-5 py-3 shrink-0"
              >
                My Account
              </button>
            </div>
          ) : (
            <div>
              <p className="text-center font-serif text-xs text-stone-500 mb-3.5">
                Sign in to track orders &amp; save your favorites
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold tracking-[0.18em] uppercase py-3.5 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('register');
                  }}
                  className="bg-white hover:bg-stone-50 text-slate-950 border border-slate-900 text-xs font-semibold tracking-[0.18em] uppercase py-3.5 transition"
                >
                  Register
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );
}
