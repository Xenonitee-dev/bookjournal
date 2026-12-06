import React from 'react';
import {
  Home,
  Library,
  BookOpen,
  Feather,
  History,
  Target,
  Sparkles,
  Heart,
  Cat,
  Palette,
  User,
  Settings,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAVIGATION_SECTIONS } from '../../data/initialReadingData';
import { SectionId } from '../../types/readingWorld';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  lanternWarmth: boolean;
  onToggleLantern: () => void;
  ambientSound: boolean;
  onToggleSound: () => void;
}

export const SECTION_ICONS: Record<SectionId, React.ComponentType<{ className?: string }>> = {
  home: Home,
  library: Library,
  'currently-reading': BookOpen,
  journal: Feather,
  history: History,
  goals: Target,
  wishlist: Sparkles,
  favorites: Heart,
  pets: Cat,
  customize: Palette,
  profile: User,
  settings: Settings,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  lanternWarmth,
  onToggleLantern,
  ambientSound,
  onToggleSound,
}) => {
  const groups: { key: 'sanctuary' | 'chronicles' | 'collections' | 'world'; title: string }[] = [
    { key: 'sanctuary', title: 'Reading Sanctuary' },
    { key: 'chronicles', title: 'Chronicles & Quests' },
    { key: 'collections', title: 'Shelves & Keepsakes' },
    { key: 'world', title: 'My Pixel World' },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 wood-grain-sidebar text-[#F6EFE0] border-r-4 border-[#1C110A] select-none">
      {/* Sanctuary Brand Signboard */}
      <div className="p-5 border-b-2 border-[#3E271C]">
        <button
          onClick={() => onSelectSection('home')}
          className="w-full text-left group focus:outline-none"
        >
          <div className="p-3.5 bg-[#3E271C] border-2 border-[#754E3B] shadow-[3px_3px_0px_#1C110A] transition-transform duration-150 group-hover:translate-x-0.5">
            <div className="flex items-center justify-between mb-1">
              <span className="font-pixel text-[10px] tracking-widest text-[#F4C47C]">
                PRIVATE SANCTUARY
              </span>
              <Flame className="w-3.5 h-3.5 text-[#E8A44A]" />
            </div>
            <h1 className="font-serif text-xl font-bold text-[#FDF8EE] leading-tight">
              Anoin’s Reading space
            </h1>
            <p className="text-xs text-[#DCCBA8] mt-1">
              Cozy Personal Library & Study
            </p>
          </div>
        </button>
      </div>

      {/* Navigation Sections Grouped by Bookshelf Tiers */}
      <nav aria-label="Main Library Navigation" className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {groups.map((group) => {
          const items = NAVIGATION_SECTIONS.filter((item) => item.group === group.key);
          return (
            <div key={group.key}>
              <div className="px-2.5 mb-2 flex items-center justify-between">
                <span className="font-pixel text-[10px] tracking-wider text-[#DCCBA8]/80">
                  {group.title}
                </span>
              </div>
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = SECTION_ICONS[item.id];
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => onSelectSection(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#23422E] text-[#FDF8EE] border-2 border-[#E8A44A] shadow-[2px_2px_0px_#1C110A]'
                            : 'text-[#EBE0C9] hover:bg-[#3E271C]/80 hover:text-[#FDF8EE] border-2 border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-3 truncate">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#F4C47C]' : 'text-[#DCCBA8]'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {isActive && (
                          <span className="font-pixel text-[10px] text-[#F4C47C] ml-2">
                            ►
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Cozy Study Atmosphere Controls Footer */}
      <div className="p-4 border-t-2 border-[#3E271C] bg-[#22140D]">
        <div className="text-xs text-[#DCCBA8] mb-2.5 flex items-center justify-between">
          <span>Study Atmosphere</span>
          <span className="font-pixel text-[10px] text-[#F4C47C]">
            {lanternWarmth ? 'LANTERN LIT' : 'SOFT DAYLIGHT'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onToggleLantern}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium border-2 transition-colors whitespace-nowrap shrink-0 ${
              lanternWarmth
                ? 'bg-[#5E2129] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#593A2B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-[#F4C47C]" />
            <span>Lantern Glow</span>
          </button>
          <button
            onClick={onToggleSound}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium border-2 transition-colors whitespace-nowrap shrink-0 ${
              ambientSound
                ? 'bg-[#23422E] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#593A2B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            {ambientSound ? (
              <Volume2 className="w-3.5 h-3.5 text-[#F4C47C]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#DCCBA8]" />
            )}
            <span>{ambientSound ? 'Chimes On' : 'Quiet Mode'}</span>
          </button>
        </div>
        <div className="mt-2.5 flex justify-center">
          <PWAInstallButton />
        </div>
      </div>
    </aside>
  );
};
