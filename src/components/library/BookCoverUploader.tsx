import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Crop,
  Trash2,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Check,
  X,
  Maximize2,
} from 'lucide-react';
import { BookSpineColor } from '../../types/readingWorld';
import { PixelImage } from '../ui/PixelImage';

interface BookCoverUploaderProps {
  currentCover?: string;
  bookTitle: string;
  spineColor: BookSpineColor;
  onChangeCover: (newCoverDataUrl: string | undefined) => void;
}

const TARGET_WIDTH = 450;
const TARGET_HEIGHT = 600; // Exact 3:4 book cover ratio

export const BookCoverUploader: React.FC<BookCoverUploaderProps> = ({
  currentCover,
  bookTitle,
  spineColor,
  onChangeCover,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Raw uploaded image before/during cropping
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [loadedImgElement, setLoadedImgElement] = useState<HTMLImageElement | null>(null);
  const [isCropping, setIsCropping] = useState<boolean>(false);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmRemoveCover, setConfirmRemoveCover] = useState<boolean>(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const extValid = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!validTypes.includes(file.type) && !extValid) {
      setErrorMsg('Please select a JPG, JPEG, PNG, or WEBP image file.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const img = new Image();
      img.onload = () => {
        setLoadedImgElement(img);
        setRawImageSrc(resultStr);
        setZoom(1);
        setPanX(0);
        setPanY(0);
        setFitMode('cover');
        setIsCropping(true);
      };
      img.onerror = () => {
        setErrorMsg('Could not read the selected image file.');
      };
      img.src = resultStr;
    };
    reader.readAsDataURL(file);
    // Reset input value so picking the same file again still triggers onChange
    e.target.value = '';
  };

  // Start cropping an already uploaded cover
  const handleReCropExisting = () => {
    const source = rawImageSrc || currentCover;
    if (!source) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setLoadedImgElement(img);
      setRawImageSrc(source);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setIsCropping(true);
    };
    img.src = source;
  };

  // Render the live crop canvas without stretching (strictly preserving aspect ratio)
  const renderCropCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImgElement) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

    // Warm dark walnut backdrop for 'contain' mode margins
    ctx.fillStyle = '#2A1A12';
    ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

    const imgW = loadedImgElement.naturalWidth || loadedImgElement.width;
    const imgH = loadedImgElement.naturalHeight || loadedImgElement.height;

    // Compute base scale that preserves original aspect ratio without stretching
    const baseScale =
      fitMode === 'cover'
        ? Math.max(TARGET_WIDTH / imgW, TARGET_HEIGHT / imgH)
        : Math.min(TARGET_WIDTH / imgW, TARGET_HEIGHT / imgH);

    const finalScale = baseScale * zoom;
    const drawW = imgW * finalScale;
    const drawH = imgH * finalScale;

    const centerX = (TARGET_WIDTH - drawW) / 2 + panX;
    const centerY = (TARGET_HEIGHT - drawH) / 2 + panY;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loadedImgElement, centerX, centerY, drawW, drawH);
  }, [loadedImgElement, fitMode, zoom, panX, panY]);

  useEffect(() => {
    if (isCropping) {
      renderCropCanvas();
    }
  }, [isCropping, renderCropCanvas]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    setPanX(e.clientX - dragStart.x);
    setPanY(e.clientY - dragStart.y);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setIsDragging(false);
    }
  };

  const handleConfirmCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Export persistent WebP/JPEG data URL at high quality
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onChangeCover(dataUrl);
    setIsCropping(false);
  };

  const handleRemoveCover = () => {
    setRawImageSrc(null);
    setLoadedImgElement(null);
    setIsCropping(false);
    setConfirmRemoveCover(false);
    onChangeCover(undefined);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {errorMsg && (
        <div className="p-2.5 bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] text-xs">
          {errorMsg}
        </div>
      )}

      {isCropping ? (
        /* Interactive 3:4 Cropping & Fitting Studio */
        <div className="p-3.5 bg-[#2A1A12] text-[#FDF8EE] border-2 border-[#E8A44A] space-y-3">
          <div className="flex items-center justify-between border-b border-[#593A2B] pb-2">
            <span className="font-pixel text-[10px] text-[#F4C47C] uppercase">
              CROP & FIT BOOK COVER (3:4)
            </span>
            <span className="text-[11px] text-[#DCCBA8]">
              Drag image to reposition
            </span>
          </div>

          <div className="relative mx-auto w-44 sm:w-52 aspect-[3/4] border-2 border-[#E8A44A] shadow-[3px_3px_0px_#1C110A] overflow-hidden bg-[#1C110A]">
            <canvas
              ref={canvasRef}
              width={TARGET_WIDTH}
              height={TARGET_HEIGHT}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-full cursor-move touch-none"
            />
            {/* Rule-of-thirds Alignment Grid Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
            >
              <div className="border-r border-b border-[#F4C47C]/25" />
              <div className="border-r border-b border-[#F4C47C]/25" />
              <div className="border-b border-[#F4C47C]/25" />
              <div className="border-r border-b border-[#F4C47C]/25" />
              <div className="border-r border-b border-[#F4C47C]/25" />
              <div className="border-b border-[#F4C47C]/25" />
            </div>
          </div>

          {/* Aspect-Ratio Safe Fit Mode & Zoom Slider */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#DCCBA8]">Fitting Mode:</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('cover');
                    setPanX(0);
                    setPanY(0);
                  }}
                  className={`px-2 py-1 text-[11px] font-semibold border ${
                    fitMode === 'cover'
                      ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                      : 'bg-[#3E271C] text-[#DCCBA8] border-[#593A2B]'
                  }`}
                >
                  Fill Frame (3:4)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('contain');
                    setPanX(0);
                    setPanY(0);
                  }}
                  className={`px-2 py-1 text-[11px] font-semibold border ${
                    fitMode === 'contain'
                      ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                      : 'bg-[#3E271C] text-[#DCCBA8] border-[#593A2B]'
                  }`}
                >
                  Fit Entire Image
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ZoomOut className="w-3.5 h-3.5 text-[#F4C47C] shrink-0" />
              <input
                type="range"
                min={0.8}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-[#E8A44A]"
              />
              <ZoomIn className="w-3.5 h-3.5 text-[#F4C47C] shrink-0" />
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPanX(0);
                  setPanY(0);
                }}
                className="text-[10px] text-[#F4C47C] underline ml-1"
              >
                Center
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#593A2B]">
            <button
              type="button"
              onClick={() => setIsCropping(false)}
              className="px-3 py-1.5 text-xs font-medium bg-[#3E271C] text-[#DCCBA8] border border-[#754E3B] flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleConfirmCrop}
              className="pixel-button bg-[#23422E] text-[#FDF8EE] border-[#E8A44A] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>Apply Cropped Cover</span>
            </button>
          </div>
        </div>
      ) : (
        /* Standard Book Cover Preview & Upload / Crop / Replace / Remove Controls */
        <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#754E3B] space-y-3">
          <div className="flex items-start gap-4">
            {/* 3:4 Non-Stretched Cover Preview Box */}
            <div className="w-28 sm:w-32 shrink-0 border-2 border-[#2A1A12] shadow-[2px_2px_0px_#2A1A12] bg-[#2A1A12]">
              <PixelImage
                src={currentCover}
                alt={bookTitle || 'Book cover preview'}
                fallbackTitle={bookTitle || 'New Volume'}
                spineColor={spineColor}
                aspectClass="aspect-[3/4]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex-1 space-y-2">
              <div>
                <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                  BOOK COVER IMAGE
                </span>
                <p className="text-xs text-[#593A2B] mt-0.5">
                  Upload your own cover from your phone gallery or computer (JPG,
                  JPEG, PNG, WEBP).
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                >
                  {currentCover ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 text-[#F4C47C]" />
                      <span>Replace Cover</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-[#F4C47C]" />
                      <span>Upload Cover Photo</span>
                    </>
                  )}
                </button>

                {currentCover && (
                  <>
                    <button
                      type="button"
                      onClick={handleReCropExisting}
                      className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Crop className="w-3.5 h-3.5 text-[#F4C47C]" />
                      <span>Crop / Adjust Fit</span>
                    </button>

                    {!confirmRemoveCover ? (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveCover(true)}
                        className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#F4C47C]" />
                        <span>Remove Cover</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-[#7A2E38] text-[#FDF8EE] px-3 py-1.5 border-2 border-[#1C110A]">
                        <span className="text-xs font-semibold">
                          Remove uploaded cover?
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveCover}
                          className="px-2 py-0.5 bg-[#1C110A] text-[#F4C47C] text-xs font-bold"
                        >
                          Yes, Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveCover(false)}
                          className="text-xs underline"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="text-[11px] text-[#754E3B] flex items-center gap-1.5 pt-1">
                <Maximize2 className="w-3 h-3 shrink-0" />
                <span>
                  {currentCover
                    ? 'Custom cover saved persistently in your library.'
                    : 'No cover uploaded yet — showing handcrafted Ex Libris cover.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
