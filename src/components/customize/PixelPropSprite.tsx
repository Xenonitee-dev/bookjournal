import React from 'react';
import {
  BookshelfDecorationId,
  FurnitureStyleId,
  ReadingChairStyleId,
  RoomPropTypeId,
} from '../../types/readingWorld';
import {
  FURNITURE_STYLES,
  READING_CHAIR_STYLES,
} from '../../data/worldCustomizationCatalog';

interface PixelPropSpriteProps {
  typeId: RoomPropTypeId;
  size?: number;
  isLit?: boolean;
  flipped?: boolean;
  furnitureStyle?: FurnitureStyleId;
  className?: string;
}

export const PixelPropSprite: React.FC<PixelPropSpriteProps> = ({
  typeId,
  size = 56,
  isLit = true,
  flipped = false,
  furnitureStyle = 'classic-walnut-study',
  className = '',
}) => {
  const styleMeta =
    FURNITURE_STYLES.find((s) => s.id === furnitureStyle) ||
    FURNITURE_STYLES[0];
  const deskWood = styleMeta.deskColor;
  const trimGold = styleMeta.trimColor;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: flipped ? 'scaleX(-1)' : undefined,
      }}
    >
      {/* Warm light halo when lit */}
      {isLit &&
        (typeId.startsWith('lamp-') ||
          typeId === 'furniture-hearth-fireplace') && (
          <div
            className="absolute inset-0 rounded-full pointer-events-none animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(244, 196, 124, 0.45) 0%, rgba(232, 164, 74, 0.15) 55%, transparent 75%)',
            }}
          />
        )}

      <svg
        viewBox="0 0 24 24"
        className="w-full h-full overflow-visible"
        style={{ imageRendering: 'pixelated' }}
      >
        {/* Ground shadow for floor/middle items */}
        {!typeId.startsWith('painting-') &&
          typeId !== 'plant-hanging-ivy' &&
          typeId !== 'lamp-candelabra' && (
            <rect
              x="4"
              y="21"
              width="16"
              height="2"
              fill="rgba(28, 17, 10, 0.35)"
            />
          )}

        {/* ==================== PLANTS ==================== */}
        {typeId === 'plant-monstera' && (
          <g>
            {/* Terracotta pot */}
            <rect x="7" y="15" width="10" height="6" fill="#B45309" />
            <rect x="6" y="14" width="12" height="2" fill="#D97706" />
            <rect x="8" y="16" width="8" height="4" fill="#92400E" />
            {/* Stems */}
            <rect x="11" y="9" width="2" height="5" fill="#1E3828" />
            <rect x="8" y="11" width="2" height="3" fill="#1E3828" />
            <rect x="14" y="10" width="2" height="4" fill="#1E3828" />
            {/* Monstera leaves */}
            <rect x="4" y="6" width="6" height="5" fill="#2D6A4F" />
            <rect x="5" y="7" width="2" height="1" fill="#1B4332" />
            <rect x="9" y="3" width="6" height="6" fill="#40916C" />
            <rect x="11" y="5" width="2" height="1" fill="#1B4332" />
            <rect x="14" y="6" width="6" height="5" fill="#2D6A4F" />
            <rect x="16" y="8" width="2" height="1" fill="#1B4332" />
          </g>
        )}

        {typeId === 'plant-hanging-ivy' && (
          <g>
            {/* Ceiling hook & macrame cords */}
            <rect x="11" y="0" width="2" height="2" fill="#E8A44A" />
            <rect x="9" y="2" width="1" height="5" fill="#DCCBA8" />
            <rect x="14" y="2" width="1" height="5" fill="#DCCBA8" />
            {/* Hanging basket */}
            <rect x="7" y="7" width="10" height="5" fill="#8C5E3C" />
            <rect x="6" y="7" width="12" height="2" fill="#A47148" />
            {/* Trailing ivy vines */}
            <rect x="6" y="9" width="3" height="8" fill="#2D6A4F" />
            <rect x="5" y="14" width="2" height="6" fill="#40916C" />
            <rect x="10" y="10" width="4" height="9" fill="#40916C" />
            <rect x="11" y="17" width="2" height="5" fill="#52B788" />
            <rect x="15" y="9" width="3" height="10" fill="#2D6A4F" />
            <rect x="16" y="16" width="2" height="6" fill="#52B788" />
          </g>
        )}

        {typeId === 'plant-bonsai' && (
          <g>
            {/* Glazed ceramic bonsai tray */}
            <rect x="6" y="17" width="12" height="4" fill="#1E3A8A" />
            <rect x="5" y="16" width="14" height="2" fill="#3B82F6" />
            <rect x="7" y="20" width="2" height="2" fill="#172554" />
            <rect x="15" y="20" width="2" height="2" fill="#172554" />
            {/* Sculpted twisted trunk */}
            <rect x="11" y="11" width="3" height="5" fill="#593A2B" />
            <rect x="9" y="10" width="3" height="3" fill="#754E3B" />
            <rect x="13" y="9" width="3" height="3" fill="#754E3B" />
            {/* Pine needle clouds */}
            <rect x="4" y="7" width="7" height="4" fill="#23422E" />
            <rect x="5" y="6" width="5" height="2" fill="#3D734F" />
            <rect x="12" y="5" width="8" height="4" fill="#23422E" />
            <rect x="13" y="4" width="6" height="2" fill="#3D734F" />
            <rect x="8" y="3" width="7" height="3" fill="#40916C" />
          </g>
        )}

        {typeId === 'plant-fern-stand' && (
          <g>
            {/* Carved walnut pedestal stand */}
            <rect x="9" y="13" width="6" height="2" fill={deskWood} />
            <rect x="11" y="15" width="2" height="5" fill={deskWood} />
            <rect x="8" y="19" width="8" height="2" fill={deskWood} />
            {/* Brass pot */}
            <rect x="8" y="9" width="8" height="4" fill={trimGold} />
            {/* Lush fern fronds */}
            <rect x="3" y="6" width="6" height="4" fill="#2D6A4F" />
            <rect x="15" y="6" width="6" height="4" fill="#2D6A4F" />
            <rect x="7" y="3" width="10" height="6" fill="#40916C" />
            <rect x="9" y="2" width="6" height="3" fill="#52B788" />
          </g>
        )}

        {/* ==================== LAMPS ==================== */}
        {typeId === 'lamp-brass-banker' && (
          <g>
            {/* Weighted brass base & stem */}
            <rect x="7" y="18" width="10" height="3" fill="#D98A2B" />
            <rect x="8" y="17" width="8" height="1" fill="#F4C47C" />
            <rect x="11" y="9" width="2" height="8" fill="#D98A2B" />
            {/* Pull chain */}
            <rect x="14" y="10" width="1" height="4" fill="#F4C47C" />
            {/* Emerald glass shade */}
            <rect x="5" y="5" width="14" height="5" fill="#1B4332" />
            <rect
              x="6"
              y="6"
              width="12"
              height="3"
              fill={isLit ? '#40916C' : '#23422E'}
            />
            {isLit && (
              <>
                <rect x="7" y="10" width="10" height="2" fill="#FEF08A" />
                <rect
                  x="6"
                  y="12"
                  width="12"
                  height="5"
                  fill="rgba(254, 240, 138, 0.28)"
                />
              </>
            )}
          </g>
        )}

        {typeId === 'lamp-stained-glass' && (
          <g>
            {/* Bronze base */}
            <rect x="8" y="18" width="8" height="3" fill="#3E271C" />
            <rect x="11" y="11" width="2" height="7" fill="#593A2B" />
            {/* Stained glass dome */}
            <rect x="5" y="6" width="14" height="6" fill="#1C110A" />
            <rect
              x="6"
              y="7"
              width="4"
              height="4"
              fill={isLit ? '#F59E0B' : '#78350F'}
            />
            <rect
              x="10"
              y="6"
              width="4"
              height="5"
              fill={isLit ? '#EF4444' : '#7F1D1D'}
            />
            <rect
              x="14"
              y="7"
              width="4"
              height="4"
              fill={isLit ? '#FBBF24' : '#78350F'}
            />
            <rect x="9" y="4" width="6" height="2" fill="#D98A2B" />
          </g>
        )}

        {typeId === 'lamp-tall-lantern' && (
          <g>
            {/* Wrought iron post */}
            <rect x="8" y="19" width="8" height="2" fill="#1F2937" />
            <rect x="11" y="8" width="2" height="11" fill="#1F2937" />
            <rect x="10" y="13" width="4" height="1" fill="#D98A2B" />
            {/* Lantern housing */}
            <rect x="7" y="3" width="10" height="6" fill="#1F2937" />
            <rect
              x="8"
              y="4"
              width="8"
              height="4"
              fill={isLit ? '#FDE047' : '#475569'}
            />
            {isLit && <rect x="10" y="5" width="4" height="2" fill="#FFFFFF" />}
            <rect x="9" y="1" width="6" height="2" fill="#D98A2B" />
          </g>
        )}

        {typeId === 'lamp-candelabra' && (
          <g>
            {/* Three-branch brass holder */}
            <rect x="8" y="18" width="8" height="3" fill="#D98A2B" />
            <rect x="11" y="10" width="2" height="8" fill="#D98A2B" />
            <rect x="6" y="12" width="12" height="2" fill="#E8A44A" />
            {/* Three beeswax candles */}
            <rect x="6" y="7" width="2" height="5" fill="#FEF3C7" />
            <rect x="11" y="5" width="2" height="6" fill="#FEF3C7" />
            <rect x="16" y="7" width="2" height="5" fill="#FEF3C7" />
            {/* Flames */}
            {isLit && (
              <>
                <rect x="6" y="4" width="2" height="3" fill="#F59E0B" />
                <rect x="6" y="5" width="1" height="1" fill="#FEF08A" />
                <rect x="11" y="2" width="2" height="3" fill="#F59E0B" />
                <rect x="11" y="3" width="1" height="1" fill="#FEF08A" />
                <rect x="16" y="4" width="2" height="3" fill="#F59E0B" />
                <rect x="16" y="5" width="1" height="1" fill="#FEF08A" />
              </>
            )}
          </g>
        )}

        {/* ==================== PAINTINGS ==================== */}
        {typeId === 'painting-starry-mountain' && (
          <g>
            {/* Gilded frame */}
            <rect x="2" y="3" width="20" height="16" fill="#D98A2B" />
            <rect x="3" y="4" width="18" height="14" fill="#1C110A" />
            {/* Night sky canvas */}
            <rect x="4" y="5" width="16" height="12" fill="#17153B" />
            {/* Crescent moon & stars */}
            <rect x="6" y="6" width="3" height="3" fill="#FDE047" />
            <rect x="15" y="7" width="1" height="1" fill="#FEF08A" />
            <rect x="12" y="6" width="1" height="1" fill="#FEF08A" />
            {/* Alpine peaks */}
            <rect x="10" y="10" width="6" height="7" fill="#334155" />
            <rect x="12" y="9" width="2" height="2" fill="#F8FAFC" />
            <rect x="5" y="12" width="7" height="5" fill="#1E293B" />
            <rect x="4" y="15" width="16" height="2" fill="#1E3828" />
          </g>
        )}

        {typeId === 'painting-botanical-chart' && (
          <g>
            {/* Hanging cord & oak dowels */}
            <rect x="10" y="1" width="4" height="2" fill="#A47148" />
            <rect x="4" y="3" width="16" height="2" fill="#3E271C" />
            <rect x="4" y="18" width="16" height="2" fill="#3E271C" />
            {/* Parchment scroll */}
            <rect x="5" y="5" width="14" height="13" fill="#F6EFE0" />
            {/* Fern specimens */}
            <rect x="11" y="7" width="2" height="9" fill="#23422E" />
            <rect x="8" y="8" width="3" height="2" fill="#40916C" />
            <rect x="13" y="9" width="3" height="2" fill="#40916C" />
            <rect x="7" y="11" width="4" height="2" fill="#2D6A4F" />
            <rect x="13" y="12" width="4" height="2" fill="#2D6A4F" />
          </g>
        )}

        {typeId === 'painting-rainy-cafe' && (
          <g>
            {/* Walnut frame */}
            <rect x="2" y="3" width="20" height="16" fill="#3E271C" />
            <rect x="4" y="5" width="16" height="12" fill="#1E293B" />
            {/* Warm bookshop storefront */}
            <rect x="6" y="8" width="12" height="7" fill="#5E2129" />
            <rect x="8" y="10" width="8" height="4" fill="#F59E0B" />
            {/* Golden reflection on wet street */}
            <rect x="4" y="15" width="16" height="2" fill="#334155" />
            <rect x="9" y="15" width="6" height="2" fill="#FBBF24" />
          </g>
        )}

        {typeId === 'painting-great-wave' && (
          <g>
            {/* Dark frame */}
            <rect x="2" y="3" width="20" height="16" fill="#2A1A12" />
            <rect x="4" y="5" width="16" height="12" fill="#FEF3C7" />
            {/* Indigo wave */}
            <rect x="4" y="11" width="16" height="6" fill="#1E3A8A" />
            <rect x="5" y="8" width="8" height="4" fill="#1D4ED8" />
            <rect x="7" y="7" width="6" height="2" fill="#F8FAFC" />
            <rect x="14" y="12" width="4" height="2" fill="#F8FAFC" />
          </g>
        )}

        {/* ==================== ADDITIONAL FURNITURE ==================== */}
        {typeId === 'furniture-hearth-fireplace' && (
          <g>
            {/* Mantlepiece & hearth pillars */}
            <rect x="2" y="5" width="20" height="3" fill={deskWood} />
            <rect x="1" y="4" width="22" height="2" fill={trimGold} />
            <rect x="3" y="8" width="18" height="13" fill="#7C2D12" />
            <rect x="4" y="9" width="16" height="12" fill="#9A3412" />
            {/* Dark firebox */}
            <rect x="6" y="11" width="12" height="10" fill="#1C110A" />
            {/* Logs & roaring fire */}
            <rect x="7" y="18" width="10" height="2" fill="#593A2B" />
            {isLit && (
              <>
                <rect x="8" y="13" width="8" height="5" fill="#EA580C" />
                <rect x="9" y="14" width="6" height="4" fill="#F59E0B" />
                <rect x="10" y="15" width="4" height="3" fill="#FEF08A" />
              </>
            )}
          </g>
        )}

        {typeId === 'furniture-oak-desk' && (
          <g>
            {/* Study writing desk */}
            <rect x="2" y="11" width="20" height="3" fill={deskWood} />
            <rect x="2" y="10" width="20" height="1" fill={trimGold} />
            <rect x="4" y="14" width="3" height="7" fill={deskWood} />
            <rect x="17" y="14" width="3" height="7" fill={deskWood} />
            <rect x="7" y="14" width="10" height="3" fill="#2A1A12" />
            {/* Open book & teacup on top */}
            <rect x="5" y="8" width="7" height="2" fill="#F6EFE0" />
            <rect x="5" y="9" width="7" height="1" fill="#5E2129" />
            <rect x="15" y="7" width="4" height="3" fill="#E8A44A" />
            <rect x="16" y="5" width="1" height="2" fill="#FFFFFF" opacity="0.7" />
          </g>
        )}

        {typeId === 'furniture-tea-trolley' && (
          <g>
            {/* Rolling cart frame */}
            <rect x="4" y="10" width="16" height="2" fill={deskWood} />
            <rect x="4" y="16" width="16" height="2" fill={deskWood} />
            <rect x="5" y="10" width="2" height="9" fill={trimGold} />
            <rect x="17" y="10" width="2" height="9" fill={trimGold} />
            {/* Brass wheels */}
            <rect x="5" y="19" width="3" height="3" fill="#D98A2B" />
            <rect x="16" y="19" width="3" height="3" fill="#D98A2B" />
            {/* Copper teapot & pastry plate */}
            <rect x="6" y="6" width="5" height="4" fill="#B45309" />
            <rect x="13" y="7" width="5" height="3" fill="#F6EFE0" />
            <rect x="14" y="6" width="3" height="2" fill="#D97706" />
          </g>
        )}

        {typeId === 'furniture-Victorian-globe' && (
          <g>
            {/* Wooden tripod stand */}
            <rect x="11" y="15" width="2" height="6" fill={deskWood} />
            <rect x="7" y="19" width="10" height="2" fill={deskWood} />
            {/* Brass meridian ring */}
            <rect x="6" y="4" width="12" height="12" fill={trimGold} />
            {/* Parchment globe */}
            <rect x="7" y="5" width="10" height="10" fill="#D97706" />
            <rect x="8" y="6" width="8" height="8" fill="#FDE68A" />
            {/* Continents */}
            <rect x="9" y="7" width="3" height="4" fill="#2D6A4F" />
            <rect x="13" y="9" width="2" height="3" fill="#2D6A4F" />
          </g>
        )}
      </svg>
    </div>
  );
};

interface PixelReadingChairSpriteProps {
  chairStyle: ReadingChairStyleId;
  size?: number;
  className?: string;
}

export const PixelReadingChairSprite: React.FC<PixelReadingChairSpriteProps> = ({
  chairStyle,
  size = 64,
  className = '',
}) => {
  const chair =
    READING_CHAIR_STYLES.find((c) => c.id === chairStyle) ||
    READING_CHAIR_STYLES[0];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      >
        {/* Floor shadow */}
        <rect
          x="4"
          y="21"
          width="16"
          height="2"
          fill="rgba(28, 17, 10, 0.38)"
        />
        {/* Chair legs / rocker rails */}
        {chairStyle === 'carved-walnut-rocker' ? (
          <>
            <rect x="4" y="19" width="16" height="2" fill={chair.woodHex} />
            <rect x="6" y="16" width="2" height="3" fill={chair.woodHex} />
            <rect x="16" y="16" width="2" height="3" fill={chair.woodHex} />
          </>
        ) : (
          <>
            <rect x="5" y="17" width="2" height="4" fill={chair.woodHex} />
            <rect x="17" y="17" width="2" height="4" fill={chair.woodHex} />
          </>
        )}
        {/* High wingback / chair backrest */}
        <rect
          x={chairStyle === 'golden-cushion-daybed' ? '3' : '6'}
          y={chairStyle === 'golden-cushion-daybed' ? '10' : '4'}
          width={chairStyle === 'golden-cushion-daybed' ? '18' : '12'}
          height={chairStyle === 'golden-cushion-daybed' ? '7' : '12'}
          fill={chair.primaryHex}
        />
        {/* Tufted inner cushion */}
        <rect
          x="7"
          y={chairStyle === 'golden-cushion-daybed' ? '11' : '6'}
          width="10"
          height={chairStyle === 'golden-cushion-daybed' ? '4' : '8'}
          fill={chair.accentHex}
        />
        {/* Armrests */}
        <rect x="4" y="11" width="3" height="6" fill={chair.primaryHex} />
        <rect x="17" y="11" width="3" height="6" fill={chair.primaryHex} />
        {/* Seat base */}
        <rect x="5" y="14" width="14" height="4" fill={chair.primaryHex} />
        {/* Brass studs */}
        <rect x="5" y="12" width="1" height="1" fill="#F4C47C" />
        <rect x="18" y="12" width="1" height="1" fill="#F4C47C" />
      </svg>
    </div>
  );
};

interface PixelBookshelfDecorStripProps {
  decorations: BookshelfDecorationId[];
}

export const PixelBookshelfDecorStrip: React.FC<
  PixelBookshelfDecorStripProps
> = ({ decorations }) => {
  if (!decorations || decorations.length === 0) return null;

  return (
    <div className="pointer-events-none select-none">
      {/* Fairy lights across the top cornice */}
      {decorations.includes('fairy-lantern-lights') && (
        <div className="flex items-center justify-around px-3 py-0.5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <span
              key={idx}
              className="w-2 h-2 rounded-none bg-[#FDE047] border border-[#D97706] shadow-[0_0_8px_#FDE047] animate-pulse"
              style={{ animationDelay: `${idx * 180}ms` }}
            />
          ))}
        </div>
      )}

      {/* Trailing English ivy garlands */}
      {decorations.includes('ivy-garland') && (
        <div className="flex items-start justify-between px-4 -mt-0.5">
          <div className="flex gap-1">
            <span className="w-2 h-4 bg-[#2D6A4F] border border-[#1B4332]" />
            <span className="w-2 h-6 bg-[#40916C] border border-[#1B4332]" />
            <span className="w-2 h-3 bg-[#52B788] border border-[#1B4332]" />
          </div>
          <div className="flex gap-1">
            <span className="w-2 h-3 bg-[#52B788] border border-[#1B4332]" />
            <span className="w-2 h-5 bg-[#40916C] border border-[#1B4332]" />
            <span className="w-2 h-4 bg-[#2D6A4F] border border-[#1B4332]" />
          </div>
        </div>
      )}
    </div>
  );
};
