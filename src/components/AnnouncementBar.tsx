import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AnnouncementBar: React.FC = () => {
  const { cartCount, setIsCartOpen, user } = useStore();

  return (
    <div className="bg-[#3B0C17] text-[#E8ECE6] text-[10px] sm:text-[11px] font-normal py-1 px-3 sm:px-4 border-b border-[#2A0810] relative z-[60]">
      <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Sprout className="w-3.5 h-3.5 text-[#E6CA8A] flex-shrink-0" />
          <span className="tracking-wide text-white/90 hidden sm:inline truncate">
            Heritage Weaves &bull; Handloom Sarees &bull; Direct From Master Artisans
          </span>
          <span className="tracking-wide text-white/90 sm:hidden truncate">
            Heritage Weaves &bull; Handloom &bull; Direct From Artisans
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-[#E2ECE0]/90 flex-shrink-0">
          {user?.isLoggedIn ? (
            <span className="text-white font-medium truncate max-w-[100px]">Hello, {user.name}</span>
          ) : (
            <div className="flex items-center">
              <Link
                to="/vendor/register"
                className="hover:text-white transition-colors hover:underline hidden md:inline"
              >
                Become a Seller
              </Link>
            </div>
          )}

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1 hover:text-white transition-colors pl-1.5 sm:pl-2 border-l border-[#8A6F52]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#E6CA8A]" />
            <span className="font-semibold text-white">({cartCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
