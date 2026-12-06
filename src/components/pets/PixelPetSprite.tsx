import React, { useEffect, useState } from 'react';
import {
  PetAccessoryId,
  PetBehaviorState,
  PetColorVariantId,
  PetSpeciesId,
} from '../../types/readingWorld';

interface PixelPetSpriteProps {
  speciesId?: PetSpeciesId;
  accessory?: PetAccessoryId;
  colorVariant?: PetColorVariantId;
  behaviorState?: PetBehaviorState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PixelPetSpriteProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
};

const VARIANT_TINTS: Record<
  PetColorVariantId,
  { filterStyle?: string; accentColor: string }
> = {
  classic: { accentColor: '#E8A44A' },
  'warm-gold': {
    filterStyle: 'sepia(0.28) saturate(1.3) hue-rotate(-8deg)',
    accentColor: '#D98A2B',
  },
  'midnight-star': {
    filterStyle: 'hue-rotate(190deg) saturate(1.1) brightness(0.95)',
    accentColor: '#88B4F8',
  },
  'sakura-bloom': {
    filterStyle: 'hue-rotate(310deg) saturate(1.25) brightness(1.03)',
    accentColor: '#F497A9',
  },
  'emerald-moss': {
    filterStyle: 'hue-rotate(85deg) saturate(1.15)',
    accentColor: '#52B788',
  },
};

export const PixelPetSprite: React.FC<PixelPetSpriteProps> = ({
  speciesId = 'orange-cat',
  accessory = 'none',
  colorVariant = 'classic',
  behaviorState = 'walking',
  size = 'md',
  className = '',
}) => {
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    const interval =
      behaviorState === 'playing' || behaviorState === 'happy'
        ? 220
        : behaviorState === 'sleeping'
        ? 750
        : 380;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 4);
    }, interval);
    return () => window.clearInterval(timer);
  }, [behaviorState]);

  const isBounce = tick % 2 === 1;
  const isSleeping = behaviorState === 'sleeping';
  const isHappyOrPlaying =
    behaviorState === 'happy' ||
    behaviorState === 'playing' ||
    behaviorState === 'eating';

  const variantMeta = VARIANT_TINTS[colorVariant] || VARIANT_TINTS.classic;

  const renderAccessoryOverlay = () => {
    switch (accessory) {
      case 'red-bow':
        return (
          <g>
            <rect x="15" y="4" width="2" height="2" fill="#D62828" />
            <rect x="13" y="3" width="2" height="3" fill="#E63946" />
            <rect x="17" y="3" width="2" height="3" fill="#E63946" />
          </g>
        );
      case 'wizard-hat':
        return (
          <g>
            <rect x="7" y="4" width="10" height="2" fill="#2A1B4E" />
            <rect x="9" y="2" width="6" height="2" fill="#3D2773" />
            <rect x="11" y="0" width="3" height="2" fill="#3D2773" />
            <rect x="8" y="4" width="8" height="1" fill="#F4C47C" />
          </g>
        );
      case 'brass-collar':
        return (
          <g>
            <rect x="8" y="15" width="8" height="1" fill="#7A2E38" />
            <rect x="11" y="15" width="2" height="2" fill="#F4C47C" />
          </g>
        );
      case 'cozy-scarf':
        return (
          <g>
            <rect x="7" y="14" width="10" height="2" fill="#23422E" />
            <rect x="8" y="14" width="8" height="1" fill="#E8A44A" />
            <rect x="14" y="15" width="2" height="4" fill="#23422E" />
          </g>
        );
      case 'reading-glasses':
        return (
          <g>
            <rect x="7" y="9" width="4" height="3" fill="#E8F1F8" fillOpacity="0.45" />
            <rect x="13" y="9" width="4" height="3" fill="#E8F1F8" fillOpacity="0.45" />
            <rect x="7" y="9" width="4" height="1" fill="#F4C47C" />
            <rect x="13" y="9" width="4" height="1" fill="#F4C47C" />
            <rect x="11" y="10" width="2" height="1" fill="#F4C47C" />
          </g>
        );
      case 'flower-crown':
        return (
          <g>
            <rect x="7" y="4" width="10" height="1" fill="#2D6A4F" />
            <rect x="8" y="3" width="2" height="2" fill="#F4C47C" />
            <rect x="11" y="3" width="2" height="2" fill="#FF8FA3" />
            <rect x="14" y="3" width="2" height="2" fill="#FFFFFF" />
          </g>
        );
      case 'star-charm':
        return (
          <g>
            <rect
              x={18}
              y={isBounce ? 3 : 4}
              width="3"
              height="3"
              fill="#F4C47C"
            />
            <rect
              x={19}
              y={isBounce ? 2 : 3}
              width="1"
              height="5"
              fill="#FFF3B0"
            />
          </g>
        );
      default:
        return null;
    }
  };

  const renderEyes = (
    leftX: number,
    rightX: number,
    y: number,
    eyeColor = '#1C110A'
  ) => {
    if (isSleeping) {
      return (
        <g>
          <rect x={leftX} y={y + 1} width="2" height="1" fill="#1C110A" />
          <rect x={rightX} y={y + 1} width="2" height="1" fill="#1C110A" />
        </g>
      );
    }
    return (
      <g>
        <rect x={leftX} y={y} width="2" height="2" fill={eyeColor} />
        <rect x={leftX} y={y} width="1" height="1" fill="#FFFFFF" />
        <rect x={rightX} y={y} width="2" height="2" fill={eyeColor} />
        <rect x={rightX} y={y} width="1" height="1" fill="#FFFFFF" />
      </g>
    );
  };

  const renderSpeciesPixels = () => {
    switch (speciesId) {
      case 'hello-kitty':
        return (
          <g>
            {/* Left & Right White Ears */}
            <rect x="6" y="4" width="3" height="3" fill="#FFFFFF" />
            <rect x="15" y="4" width="3" height="3" fill="#FFFFFF" />
            {/* Rounded White Head */}
            <rect x="5" y="7" width="14" height="8" fill="#FFFFFF" />
            <rect x="6" y="6" width="12" height="10" fill="#FFFFFF" />
            {/* Signature Red Bow on Right Ear */}
            <rect x="14" y="5" width="4" height="3" fill="#E63946" />
            <rect x="15" y="6" width="2" height="2" fill="#B81D2A" />
            {/* Whiskers */}
            <rect x="4" y="10" width="2" height="1" fill="#1C110A" />
            <rect x="4" y="12" width="2" height="1" fill="#1C110A" />
            <rect x="18" y="10" width="2" height="1" fill="#1C110A" />
            <rect x="18" y="12" width="2" height="1" fill="#1C110A" />
            {/* Oval Eyes & Yellow Oval Nose */}
            {renderEyes(8, 14, 10, '#1C110A')}
            <rect x="11" y="12" width="2" height="1" fill="#F4C47C" />
            {/* Blue Overalls & Red Shirt */}
            <rect x="7" y="15" width="10" height="5" fill="#3B82F6" />
            <rect x="8" y="15" width="8" height="2" fill="#E63946" />
            <rect x="7" y="20" width="3" height="2" fill="#FFFFFF" />
            <rect x="14" y="20" width="3" height="2" fill="#FFFFFF" />
          </g>
        );

      case 'pikachu':
        return (
          <g>
            {/* Tall Yellow Ears with Black Tips */}
            <rect x="6" y="2" width="2" height="5" fill="#FACC15" />
            <rect x="6" y="2" width="2" height="2" fill="#1C110A" />
            <rect x="16" y="2" width="2" height="5" fill="#FACC15" />
            <rect x="16" y="2" width="2" height="2" fill="#1C110A" />
            {/* Lightning Bolt Tail */}
            <rect x="18" y="12" width="3" height="2" fill="#FACC15" />
            <rect x="19" y="10" width="3" height="2" fill="#FDE047" />
            <rect x="17" y="14" width="2" height="2" fill="#854D0E" />
            {/* Head & Chubby Body */}
            <rect x="6" y="7" width="12" height="8" fill="#FACC15" />
            <rect x="7" y="14" width="10" height="6" fill="#EAB308" />
            {/* Red Electric Cheeks */}
            <rect x="6" y="12" width="2" height="2" fill="#EF4444" />
            <rect x="16" y="12" width="2" height="2" fill="#EF4444" />
            {renderEyes(8, 14, 9, '#1C110A')}
            <rect x="11" y="11" width="2" height="1" fill="#1C110A" />
            {/* Paws */}
            <rect x="7" y="20" width="3" height="2" fill="#CA8A04" />
            <rect x="14" y="20" width="3" height="2" fill="#CA8A04" />
          </g>
        );

      case 'charmander':
        return (
          <g>
            {/* Flame Tail */}
            <rect x="17" y="15" width="3" height="3" fill="#EA580C" />
            <rect
              x="19"
              y={isBounce ? 11 : 12}
              width="3"
              height="4"
              fill="#EF4444"
            />
            <rect
              x="20"
              y={isBounce ? 12 : 13}
              width="2"
              height="2"
              fill="#FACC15"
            />
            {/* Rounded Orange Head & Body */}
            <rect x="7" y="6" width="10" height="8" fill="#F97316" />
            <rect x="7" y="13" width="10" height="7" fill="#EA580C" />
            {/* Cream Belly */}
            <rect x="9" y="14" width="6" height="5" fill="#FEF08A" />
            {renderEyes(8, 14, 9, '#1E3A8A')}
            <rect x="7" y="20" width="3" height="2" fill="#EA580C" />
            <rect x="14" y="20" width="3" height="2" fill="#EA580C" />
          </g>
        );

      case 'squirtle':
        return (
          <g>
            {/* Curly Squirrel-Like Blue Tail */}
            <rect x="17" y="14" width="4" height="4" fill="#38BDF8" />
            <rect x="18" y="15" width="2" height="2" fill="#0284C7" />
            {/* Brown Shell Rim */}
            <rect x="6" y="13" width="12" height="7" fill="#9A3412" />
            {/* Light Blue Head & Body */}
            <rect x="7" y="6" width="10" height="8" fill="#38BDF8" />
            <rect x="8" y="14" width="8" height="6" fill="#FDE68A" />
            {renderEyes(8, 14, 9, '#7C2D12')}
            <rect x="7" y="20" width="3" height="2" fill="#38BDF8" />
            <rect x="14" y="20" width="3" height="2" fill="#38BDF8" />
          </g>
        );

      case 'bulbasaur':
        return (
          <g>
            {/*Lush Green Plant Bulb on Back */}
            <rect x="7" y="5" width="10" height="6" fill="#15803D" />
            <rect x="9" y="4" width="6" height="2" fill="#22C55E" />
            {/* Blue-Green Body & Ears */}
            <rect x="6" y="8" width="2" height="3" fill="#2DD4BF" />
            <rect x="16" y="8" width="2" height="3" fill="#2DD4BF" />
            <rect x="6" y="9" width="12" height="10" fill="#2DD4BF" />
            <rect x="8" y="11" width="2" height="2" fill="#0F766E" />
            <rect x="15" y="14" width="2" height="2" fill="#0F766E" />
            {renderEyes(8, 14, 12, '#DC2626')}
            <rect x="6" y="19" width="3" height="2" fill="#14B8A6" />
            <rect x="15" y="19" width="3" height="2" fill="#14B8A6" />
          </g>
        );

      case 'orange-cat':
      case 'black-cat':
      case 'white-cat':
      case 'british-shorthair':
      case 'persian-cat': {
        const coatMap: Record<
          string,
          { main: string; shade: string; stripe: string; eye: string }
        > = {
          'orange-cat': {
            main: '#E88D39',
            shade: '#C66B1D',
            stripe: '#8F430A',
            eye: '#15803D',
          },
          'black-cat': {
            main: '#1F2028',
            shade: '#121318',
            stripe: '#323544',
            eye: '#FACC15',
          },
          'white-cat': {
            main: '#FAF8F5',
            shade: '#E2DDD5',
            stripe: '#D6CFC4',
            eye: '#3B82F6',
          },
          'british-shorthair': {
            main: '#64748B',
            shade: '#475569',
            stripe: '#334155',
            eye: '#D97706',
          },
          'persian-cat': {
            main: '#F5EBE0',
            shade: '#E3D5CA',
            stripe: '#D5BDAF',
            eye: '#0284C7',
          },
        };
        const c = coatMap[speciesId] || coatMap['orange-cat'];
        const isFluffy = speciesId === 'persian-cat';
        return (
          <g>
            {/* Swishing Cat Tail */}
            <rect
              x="17"
              y={isBounce ? 11 : 12}
              width="3"
              height="6"
              fill={c.shade}
            />
            {/* Pointed Ears */}
            <rect x="6" y="5" width="3" height="3" fill={c.main} />
            <rect x="7" y="6" width="1" height="2" fill="#F497A9" />
            <rect x="15" y="5" width="3" height="3" fill={c.main} />
            <rect x="16" y="6" width="1" height="2" fill="#F497A9" />
            {/* Head & Fluffy Cheeks */}
            <rect
              x={isFluffy ? 5 : 6}
              y="7"
              width={isFluffy ? 14 : 12}
              height="8"
              fill={c.main}
            />
            <rect x="10" y="7" width="4" height="2" fill={c.stripe} />
            {/* Body */}
            <rect
              x={isFluffy ? 6 : 7}
              y="14"
              width={isFluffy ? 12 : 10}
              height="6"
              fill={c.shade}
            />
            {renderEyes(8, 14, 10, c.eye)}
            {/* Pink Nose */}
            <rect x="11" y="12" width="2" height="1" fill="#F472B6" />
            {/* Paws */}
            <rect x="7" y="20" width="3" height="2" fill={c.main} />
            <rect x="14" y="20" width="3" height="2" fill={c.main} />
          </g>
        );
      }

      case 'bunny':
        return (
          <g>
            {/* Tall Long Bunny Ears */}
            <rect x="7" y="2" width="3" height="6" fill="#F5EBE0" />
            <rect x="8" y="3" width="1" height="4" fill="#F497A9" />
            <rect x="14" y="2" width="3" height="6" fill="#F5EBE0" />
            <rect x="15" y="3" width="1" height="4" fill="#F497A9" />
            {/* Fluffy Puff Tail */}
            <rect x="17" y="16" width="3" height="3" fill="#FFFFFF" />
            {/* Round Head & Loaf Body */}
            <rect x="6" y="8" width="12" height="7" fill="#FAF8F5" />
            <rect x="6" y="14" width="12" height="6" fill="#EDE0D4" />
            {renderEyes(8, 14, 10, '#7F1D1D')}
            <rect x="11" y="12" width="2" height="1" fill="#F472B6" />
            <rect x="7" y="20" width="3" height="2" fill="#FAF8F5" />
            <rect x="14" y="20" width="3" height="2" fill="#FAF8F5" />
          </g>
        );

      case 'german-shepherd':
      case 'golden-retriever':
      case 'dobermann': {
        const dogPalette =
          speciesId === 'german-shepherd'
            ? { main: '#B45309', saddle: '#1C1917', muzzle: '#292524' }
            : speciesId === 'dobermann'
            ? { main: '#1C1917', saddle: '#0C0A09', muzzle: '#B45309' }
            : { main: '#F59E0B', saddle: '#D97706', muzzle: '#FDE68A' };
        const floppyEars = speciesId === 'golden-retriever';
        return (
          <g>
            {/* Wagging Tail */}
            <rect
              x="17"
              y={isBounce ? 12 : 14}
              width="4"
              height="3"
              fill={dogPalette.saddle}
            />
            {/* Ears */}
            {floppyEars ? (
              <g>
                <rect x="5" y="7" width="2" height="5" fill={dogPalette.saddle} />
                <rect x="17" y="7" width="2" height="5" fill={dogPalette.saddle} />
              </g>
            ) : (
              <g>
                <rect x="6" y="3" width="3" height="4" fill={dogPalette.saddle} />
                <rect x="15" y="3" width="3" height="4" fill={dogPalette.saddle} />
              </g>
            )}
            {/* Head & Muzzle */}
            <rect x="6" y="7" width="12" height="8" fill={dogPalette.main} />
            <rect x="9" y="11" width="6" height="4" fill={dogPalette.muzzle} />
            {/* Body */}
            <rect x="7" y="14" width="10" height="6" fill={dogPalette.saddle} />
            <rect x="9" y="15" width="6" height="5" fill={dogPalette.main} />
            {renderEyes(8, 14, 9, '#1C110A')}
            <rect x="11" y="11" width="2" height="2" fill="#1C110A" />
            <rect x="7" y="20" width="3" height="2" fill={dogPalette.main} />
            <rect x="14" y="20" width="3" height="2" fill={dogPalette.main} />
          </g>
        );
      }

      case 'snoopy':
        return (
          <g>
            {/* White Beagle Head with Long Snout */}
            <rect x="6" y="6" width="12" height="8" fill="#FFFFFF" />
            {/* Signature Droopy Black Beagle Ear & Back Spot */}
            <rect x="5" y="8" width="3" height="6" fill="#1C110A" />
            <rect x="17" y="11" width="2" height="2" fill="#1C110A" />
            {/* Black Button Nose */}
            <rect x="16" y="9" width="2" height="2" fill="#1C110A" />
            {/* Red Collar */}
            <rect x="8" y="14" width="8" height="1" fill="#DC2626" />
            {/* White Body & Black Back Patch */}
            <rect x="7" y="15" width="10" height="5" fill="#FFFFFF" />
            <rect x="7" y="16" width="3" height="3" fill="#1C110A" />
            {renderEyes(9, 13, 8, '#1C110A')}
            <rect x="8" y="20" width="3" height="2" fill="#FFFFFF" />
            <rect x="13" y="20" width="3" height="2" fill="#FFFFFF" />
          </g>
        );

      case 'baby-king-ghidorah':
        return (
          <g>
            {/* Golden Bat-Like Wings */}
            <rect x="2" y="10" width="5" height="6" fill="#CA8A04" />
            <rect x="17" y="10" width="5" height="6" fill="#CA8A04" />
            {/* Three Distinct Chibi Golden Dragon Heads */}
            {/* Left Head */}
            <rect x="3" y="5" width="5" height="5" fill="#FACC15" />
            <rect x="4" y="4" width="2" height="1" fill="#FEF08A" />
            <rect x="4" y="7" width="1" height="1" fill="#DC2626" />
            {/* Center Head */}
            <rect x="9" y="3" width="6" height="6" fill="#FDE047" />
            <rect x="10" y="2" width="1" height="2" fill="#CA8A04" />
            <rect x="13" y="2" width="1" height="2" fill="#CA8A04" />
            <rect x="10" y="5" width="1" height="1" fill="#DC2626" />
            <rect x="13" y="5" width="1" height="1" fill="#DC2626" />
            {/* Right Head */}
            <rect x="16" y="5" width="5" height="5" fill="#FACC15" />
            <rect x="18" y="4" width="2" height="1" fill="#FEF08A" />
            <rect x="19" y="7" width="1" height="1" fill="#DC2626" />
            {/* Golden Scaled Body & Twin Tails */}
            <rect x="7" y="10" width="10" height="10" fill="#EAB308" />
            <rect x="9" y="12" width="6" height="6" fill="#FEF08A" />
            <rect x="7" y="20" width="3" height="2" fill="#CA8A04" />
            <rect x="14" y="20" width="3" height="2" fill="#CA8A04" />
          </g>
        );

      case 'baby-godzilla':
        return (
          <g>
            {/* Glowing Neon-Blue Dorsal Fins */}
            <rect x="16" y="6" width="3" height="2" fill="#38BDF8" />
            <rect x="17" y="10" width="4" height="3" fill="#0284C7" />
            <rect x="18" y="11" width="2" height="1" fill="#E0F2FE" />
            <rect x="16" y="15" width="3" height="2" fill="#38BDF8" />
            {/* Charcoal-Slate Chibi Kaiju Head & Body */}
            <rect x="6" y="6" width="10" height="8" fill="#334155" />
            <rect x="6" y="13" width="11" height="7" fill="#1E293B" />
            <rect x="8" y="14" width="6" height="5" fill="#475569" />
            {renderEyes(7, 12, 9, '#F59E0B')}
            <rect x="7" y="20" width="4" height="2" fill="#1E293B" />
            <rect x="13" y="20" width="4" height="2" fill="#1E293B" />
          </g>
        );

      case 'baby-destroyah':
        return (
          <g>
            {/* Golden Center Horn Crest */}
            <rect x="11" y="2" width="2" height="4" fill="#FACC15" />
            <rect x="6" y="5" width="3" height="2" fill="#F87171" />
            <rect x="15" y="5" width="3" height="2" fill="#F87171" />
            {/* Crimson Wings */}
            <rect x="3" y="10" width="4" height="6" fill="#991B1B" />
            <rect x="17" y="10" width="4" height="6" fill="#991B1B" />
            {/* Dark Crimson Armor Head & Chest */}
            <rect x="7" y="6" width="10" height="8" fill="#7F1D1D" />
            <rect x="7" y="13" width="10" height="7" fill="#991B1B" />
            <rect x="10" y="14" width="4" height="3" fill="#FDE047" />
            {renderEyes(8, 14, 9, '#FEF08A')}
            <rect x="7" y="20" width="3" height="2" fill="#450A0A" />
            <rect x="14" y="20" width="3" height="2" fill="#450A0A" />
          </g>
        );

      case 'baby-shimo':
        return (
          <g>
            {/* Lavender-Ice Dorsal Spikes */}
            <rect x="9" y="3" width="2" height="3" fill="#A855F7" />
            <rect x="13" y="3" width="2" height="3" fill="#38BDF8" />
            <rect x="17" y="9" width="3" height="2" fill="#C084FC" />
            <rect x="17" y="13" width="3" height="2" fill="#38BDF8" />
            {/* Pearlescent White-Ice Head & Body */}
            <rect x="6" y="6" width="11" height="8" fill="#F0F9FF" />
            <rect x="6" y="13" width="11" height="7" fill="#E0F2FE" />
            <rect x="8" y="14" width="7" height="5" fill="#BAE6FD" />
            {renderEyes(7, 13, 9, '#0284C7')}
            <rect x="7" y="20" width="3" height="2" fill="#BAE6FD" />
            <rect x="13" y="20" width="3" height="2" fill="#BAE6FD" />
          </g>
        );

      case 'baby-spacegodzilla':
        return (
          <g>
            {/* Twin Tall Crystalline Shoulder Spires */}
            <rect x="3" y="4" width="3" height="8" fill="#F472B6" />
            <rect x="4" y="3" width="2" height="6" fill="#FBCFE8" />
            <rect x="18" y="4" width="3" height="8" fill="#F472B6" />
            <rect x="18" y="3" width="2" height="6" fill="#FBCFE8" />
            {/* Golden Crown Horn */}
            <rect x="11" y="3" width="2" height="3" fill="#FACC15" />
            {/* Cosmic Indigo Kaiju Head & Body */}
            <rect x="7" y="6" width="10" height="8" fill="#312E81" />
            <rect x="7" y="13" width="10" height="7" fill="#1E1B4B" />
            <rect x="9" y="14" width="6" height="5" fill="#A855F7" />
            {renderEyes(8, 14, 9, '#FACC15')}
            <rect x="7" y="20" width="3" height="2" fill="#312E81" />
            <rect x="14" y="20" width="3" height="2" fill="#312E81" />
          </g>
        );

      case 'rocky-hail-mary':
        return (
          <g>
            {/* Five-Legged Pentagonal Eridian Carapace & Engineer Tunic */}
            <rect x="7" y="6" width="10" height="8" fill="#78716C" />
            <rect x="9" y="5" width="6" height="2" fill="#A8A29E" />
            {/* Golden Matrix Engineer Vest */}
            <rect x="8" y="9" width="8" height="5" fill="#D97706" />
            <rect x="10" y="10" width="4" height="3" fill="#FDE047" />
            {/* Five Distinct Rocky Legs Around the Carapace */}
            <rect x="3" y="11" width="4" height="3" fill="#57534E" />
            <rect x="17" y="11" width="4" height="3" fill="#57534E" />
            <rect x="5" y="16" width="3" height="5" fill="#44403C" />
            <rect x="11" y="16" width="2" height="6" fill="#57534E" />
            <rect x="16" y="16" width="3" height="5" fill="#44403C" />
            {/* Musical Note Sparkle Above Carapace */}
            <rect
              x="18"
              y={isBounce ? 3 : 4}
              width="2"
              height="3"
              fill="#F4C47C"
            />
          </g>
        );

      case 'baby-king-kong':
        return (
          <g>
            {/* Fluffy Chocolate Ape Head & Ears */}
            <rect x="5" y="7" width="2" height="3" fill="#78350F" />
            <rect x="17" y="7" width="2" height="3" fill="#78350F" />
            <rect x="6" y="5" width="12" height="9" fill="#451A03" />
            <rect x="8" y="8" width="8" height="5" fill="#9A3412" />
            {/* Broad Chest & Muscular Chibi Arms */}
            <rect x="5" y="13" width="14" height="7" fill="#451A03" />
            <rect x="8" y="14" width="8" height="5" fill="#78350F" />
            {renderEyes(8, 14, 9, '#F59E0B')}
            <rect x="6" y="20" width="4" height="2" fill="#451A03" />
            <rect x="14" y="20" width="4" height="2" fill="#451A03" />
          </g>
        );

      case 'turtle':
        return (
          <g>
            {/* Dome Emerald & Amber Shell */}
            <rect x="5" y="10" width="12" height="8" fill="#15803D" />
            <rect x="7" y="9" width="8" height="2" fill="#166534" />
            <rect x="7" y="12" width="3" height="3" fill="#F4C47C" />
            <rect x="12" y="12" width="3" height="3" fill="#F4C47C" />
            <rect x="5" y="17" width="12" height="2" fill="#FEF08A" />
            {/* Gentle Green Turtle Head Extending Right */}
            <rect x="16" y="10" width="5" height="6" fill="#4ADE80" />
            {renderEyes(17, 19, 11, '#1C110A')}
            {/* Four Stubby Legs */}
            <rect x="6" y="19" width="3" height="2" fill="#22C55E" />
            <rect x="13" y="19" width="3" height="2" fill="#22C55E" />
          </g>
        );

      case 'baby-dragon':
      case 'fantasy-creature': {
        const isKitsune = speciesId === 'fantasy-creature';
        return (
          <g>
            {/* Twin Wings or Twin Starlight Tails */}
            <rect
              x="3"
              y="9"
              width="4"
              height="7"
              fill={isKitsune ? '#F4C47C' : '#10B981'}
            />
            <rect
              x="17"
              y="9"
              width="4"
              height="7"
              fill={isKitsune ? '#F4C47C' : '#10B981'}
            />
            {/* Horns / Ears */}
            <rect
              x="6"
              y="3"
              width="3"
              height="4"
              fill={isKitsune ? '#FFFBEB' : '#F59E0B'}
            />
            <rect
              x="15"
              y="3"
              width="3"
              height="4"
              fill={isKitsune ? '#FFFBEB' : '#F59E0B'}
            />
            {/* Head & Body */}
            <rect
              x="7"
              y="6"
              width="10"
              height="8"
              fill={isKitsune ? '#FEF3C7' : '#059669'}
            />
            <rect
              x="7"
              y="13"
              width="10"
              height="7"
              fill={isKitsune ? '#FDE68A' : '#047857'}
            />
            <rect x="9" y="14" width="6" height="5" fill="#FDE047" />
            {renderEyes(8, 14, 9, isKitsune ? '#7C3AED' : '#F59E0B')}
            <rect
              x="7"
              y="20"
              width="3"
              height="2"
              fill={isKitsune ? '#F59E0B' : '#065F46'}
            />
            <rect
              x="14"
              y="20"
              width="3"
              height="2"
              fill={isKitsune ? '#F59E0B' : '#065F46'}
            />
          </g>
        );
      }

      case 'baby-gundam':
        return (
          <g>
            {/* Iconic Yellow V-Fin Crest & Red Center Jewel */}
            <rect x="5" y="2" width="4" height="2" fill="#FACC15" />
            <rect x="15" y="2" width="4" height="2" fill="#FACC15" />
            <rect x="9" y="4" width="6" height="1" fill="#FACC15" />
            <rect x="11" y="3" width="2" height="2" fill="#DC2626" />
            {/* White Chibi Mobile Suit Helmet */}
            <rect x="6" y="5" width="12" height="9" fill="#F8FAFC" />
            <rect x="10" y="11" width="4" height="2" fill="#DC2626" />
            {/* Glowing Yellow Mecha Visor Eyes */}
            {renderEyes(8, 14, 8, '#FACC15')}
            {/* Classic Blue & Red Torso Armor with Yellow Vents */}
            <rect x="6" y="14" width="12" height="6" fill="#1D4ED8" />
            <rect x="8" y="15" width="3" height="2" fill="#FACC15" />
            <rect x="13" y="15" width="3" height="2" fill="#FACC15" />
            <rect x="9" y="18" width="6" height="2" fill="#DC2626" />
            <rect x="7" y="20" width="3" height="2" fill="#F8FAFC" />
            <rect x="14" y="20" width="3" height="2" fill="#F8FAFC" />
          </g>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        filter: variantMeta.filterStyle,
        transform: isSleeping
          ? 'translateY(1px)'
          : isHappyOrPlaying && isBounce
          ? 'translateY(-4px)'
          : isBounce
          ? 'translateY(-1.5px)'
          : 'translateY(0px)',
        transition: 'transform 160ms ease-out',
      }}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full pixel-art-crisp drop-shadow-[0_2px_0_#140B06]"
        shapeRendering="crispEdges"
      >
        {renderSpeciesPixels()}
        {renderAccessoryOverlay()}

        {/* Sleeping Zzz Pixel Bubbles */}
        {isSleeping && (
          <g>
            <rect
              x={18}
              y={tick % 2 === 0 ? 3 : 2}
              width="3"
              height="1"
              fill="#F4C47C"
            />
            <rect
              x={19}
              y={tick % 2 === 0 ? 4 : 3}
              width="1"
              height="1"
              fill="#F4C47C"
            />
            <rect
              x={18}
              y={tick % 2 === 0 ? 5 : 4}
              width="3"
              height="1"
              fill="#F4C47C"
            />
          </g>
        )}

        {/* Happy Floating Pixel Heart when Petted, Fed, or Playing */}
        {isHappyOrPlaying && (
          <g>
            <rect x="2" y={isBounce ? 2 : 3} width="2" height="2" fill="#E63946" />
            <rect x="5" y={isBounce ? 2 : 3} width="2" height="2" fill="#E63946" />
            <rect x="3" y={isBounce ? 3 : 4} width="3" height="2" fill="#E63946" />
            <rect x="4" y={isBounce ? 5 : 6} width="1" height="1" fill="#E63946" />
          </g>
        )}
      </svg>
    </div>
  );
};
