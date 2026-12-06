import React from 'react';
import { Home, Library, Feather, Cat, User } from 'lucide-react';
import { SectionId } from '../../types/readingWorld';

interface MobileBottomNavProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  lanternWarmth: boolean;
  onToggleLantern: () => void;
}

interface MobileNavTab {
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Required Mobile Bottom Navigation: Home | Library | Journal | Pets | Profile
const MOBILE_BOTTOM_TABS: MobileNavTab[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'journal', label: 'Journal', icon: Feather },
  { id: 'pets', label: 'Pets', icon: Cat },
  { id: 'profile', label: 'Profile', icon: User },
];

const DIRECT_TAB_IDS: SectionId[] = ['home', 'library', 'journal', 'pets', 'profile'];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  onSelectSection,
}) => {
  const isProfileOrSubRoomActive = !DIRECT_TAB_IDS.slice(0, 4).includes(activeSection);

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#2A1A12] border-t-2 border-[#E8A44A] text-[#EBE0C9] shadow-[0_-4px_14px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)] select-none"
    >
      <div className="grid grid-cols-5 items-stretch min-h-[62px] px-1">
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.id === 'profile'
              ? isProfileOrSubRoomActive
              : activeSection === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[52px] flex flex-col items-center justify-center py-1.5 px-1 transition-colors touch-manipulation active:scale-95 ${
                isActive
                  ? 'bg-[#23422E] text-[#F4C47C] border-t-2 border-[#F4C47C]'
                  : 'text-[#DCCBA8] hover:text-[#FDF8EE] border-t-2 border-transparent'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? 'text-[#F4C47C]' : 'text-[#DCCBA8]'
                }`}
              />
              <span className="text-[11px] font-semibold tracking-tight mt-1 whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
