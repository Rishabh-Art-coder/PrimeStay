import { Compass, Globe, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#173A32] text-[#F6F2EA] mt-20">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F6F2EA]/15">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[11px] bg-[#C86D43] text-white flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-display text-2xl italic font-semibold text-[#F6F2EA]">
                PrimeStay
              </span>
            </Link>
            <p className="text-sm text-[#F6F2EA]/75 max-w-sm leading-relaxed">
              An editorial collection of architectural villas, mountain cabins, coastal houses, and city lofts curated for unhurried travel.
            </p>
            <Link
              to="/host/new"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E9A584] hover:text-white transition pt-1"
            >
              List your property <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F6F2EA]/55 mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#F6F2EA]/85">
              <li><Link to="/" className="hover:text-[#E9A584]">All Retreats</Link></li>
              <li><Link to="/wishlists" className="hover:text-[#E9A584]">Saved Stays</Link></li>
              <li><Link to="/trips" className="hover:text-[#E9A584]">My Trips</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F6F2EA]/55 mb-4">
              Hosting
            </h4>
            <ul className="space-y-2.5 text-sm text-[#F6F2EA]/85">
              <li><Link to="/host" className="hover:text-[#E9A584]">Host Studio</Link></li>
              <li><Link to="/host/new" className="hover:text-[#E9A584]">Publish a Home</Link></li>
              <li><span className="text-[#F6F2EA]/60">Superhost Standard</span></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F6F2EA]/55 mb-4">
              Concierge
            </h4>
            <p className="text-sm text-[#F6F2EA]/75 leading-relaxed">
              Dedicated guest support available around the clock for arrival coordination, extended stays, and private requests.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold border border-[#F6F2EA]/25 rounded-full px-3.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#E9A584]" /> English · INR (₹)
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F6F2EA]/55">
          <span>© {new Date().getFullYear()} PrimeStay Hospitality. All rights reserved.</span>
          <span>Privacy · Terms · Guest Care</span>
        </div>
      </div>
    </footer>
  );
}
