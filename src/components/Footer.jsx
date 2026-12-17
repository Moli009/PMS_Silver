import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Truck, 
  RefreshCw, 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  Facebook, 
  Twitter, 
  ArrowRight,
  Check
} from 'lucide-react';

export default function Footer({ onSelectCategory, onOpenCertificate, onOpenAdmin }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Newsletter Card */}
        <div className="bg-gradient-to-r from-slate-900 to-stone-900 rounded-3xl p-6 sm:p-8 border border-slate-800 mb-14 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-7">
              <span className="text-[10px] font-bold tracking-widest uppercase text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-1 rounded-full">
                PMS Silver Club
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2">
                Join the PMS Silver Trend Privilege List
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Subscribe for private festive drops, secret flash sales, and sterling silver care tips delivered right to your inbox.
              </p>
            </div>

            <div className="lg:col-span-5">
              {newsletterSubscribed ? (
                <div className="bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 p-3.5 rounded-2xl text-xs flex items-center space-x-2">
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Welcome to PMS Silver Trend! You are subscribed for festive drops and exclusive member updates.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 text-xs px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-5 py-3 rounded-xl transition flex items-center space-x-1 shrink-0"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-slate-800 text-xs">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3.5">
              <img 
                src="/pms-logo.png" 
                alt="PMS Silver Trend Logo" 
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover shadow-lg border-2 border-amber-400/60 shrink-0"
              />
              <div>
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-white block">
                  PMS SILVER TREND
                </span>
                <p className="text-[10px] tracking-widest text-amber-300 uppercase font-medium">
                  Lala Pradeep Kumar Mohit Agarwal Saraf
                </p>
              </div>
            </div>

            <p className="text-slate-400 leading-relaxed text-xs pr-4">
              PMS Silver Trend carries the trusted legacy of Lala Pradeep Kumar Mohit Agarwal Saraf. We bridge tradition with modern luxury, crafting genuine 925 sterling silver hallmarked jewellery with anti-tarnish rhodium protection for daily elegance and special occasions.
            </p>

            <div className="pt-2 flex items-center space-x-3 text-slate-400">
              <button 
                onClick={onOpenCertificate} 
                className="hover:text-amber-300 transition flex items-center space-x-1 underline text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>BIS 925 Hallmark Verified</span>
              </button>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">
              Shop Categories
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li><button onClick={() => onSelectCategory('rings')} className="hover:text-white transition">925 Silver Rings</button></li>
              <li><button onClick={() => onSelectCategory('earrings')} className="hover:text-white transition">Earrings & Huggies</button></li>
              <li><button onClick={() => onSelectCategory('necklaces')} className="hover:text-white transition">Pendants & Necklaces</button></li>
              <li><button onClick={() => onSelectCategory('bracelets')} className="hover:text-white transition">Bracelets & Cuffs</button></li>
              <li><button onClick={() => onSelectCategory('mangalsutras')} className="hover:text-white transition">Silver Mangalsutras</button></li>
              <li><button onClick={() => onSelectCategory('men')} className="hover:text-white transition">Men's Chains & Kadas</button></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">
              Customer Care
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#track" onClick={(e) => { e.preventDefault(); alert("Track your order anytime using your PMS Order ID!"); }} className="hover:text-white transition">Track Order</a></li>
              <li><a href="#returns" onClick={(e) => { e.preventDefault(); alert("30-Day Easy Returns with complimentary doorstep pickup!"); }} className="hover:text-white transition">Returns & Exchanges</a></li>
              <li><a href="#warranty" onClick={(e) => { e.preventDefault(); alert("6-Month Comprehensive Anti-Tarnish Warranty included with every purchase."); }} className="hover:text-white transition">Warranty & Replating</a></li>
              <li><button onClick={onOpenCertificate} className="hover:text-white transition text-left">BIS Hallmark Authenticity</button></li>
              <li><a href="#faq" className="hover:text-white transition">FAQs & Silver Care</a></li>
              {onOpenAdmin && (
                <li>
                  <a
                    href="/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenAdmin();
                    }}
                    className="hover:text-amber-300 transition text-left text-slate-500"
                  >
                    Admin Portal
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="font-semibold text-white uppercase tracking-wider text-xs mb-3">
              Connect With Us
            </h4>
            <ul className="space-y-2.5 text-slate-400">
              <li className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <a href="tel:+918445847007" className="hover:text-white transition">
                  +91 84458 47007 (10am - 7pm)
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>pmsdhampur25@gmail.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Mumbai, Maharashtra, India</span>
              </li>
            </ul>

            <div className="mt-4 flex items-center space-x-3 text-slate-400">
              <a
                href="https://www.instagram.com/pmsbypreeti/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow @pmsbypreeti on Instagram"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 hover:text-amber-300 border border-slate-800 transition"
              >
                <Instagram className="w-4 h-4 text-rose-400" />
                <span className="text-[11px] font-medium">@pmsbypreeti</span>
              </a>
              <span className="p-2 rounded-full bg-slate-900 hover:text-white transition cursor-pointer"><Facebook className="w-4 h-4" /></span>
              <span className="p-2 rounded-full bg-slate-900 hover:text-white transition cursor-pointer"><Twitter className="w-4 h-4" /></span>
            </div>
          </div>

        </div>

        {/* Bottom Strip: Payment methods & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} PMS Silver Trend (Lala Pradeep Kumar Mohit Agarwal Saraf). All rights reserved. BIS 925 Hallmark Certified.</p>

          <div className="flex items-center space-x-2 text-[10px] text-slate-400">
            <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">UPI</span>
            <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">VISA</span>
            <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">MASTERCARD</span>
            <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">RUPAY</span>
            <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">CASH ON DELIVERY</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
