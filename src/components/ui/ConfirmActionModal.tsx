import React from 'react';
import { AlertTriangle, Trash2, RotateCcw, X } from 'lucide-react';

export interface ConfirmActionConfig {
  title: string;
  itemLabel?: string;
  description: string;
  confirmButtonText: string;
  cancelButtonText?: string;
  variant?: 'danger' | 'restore';
  onConfirm: () => void;
}

interface ConfirmActionModalProps {
  config: ConfirmActionConfig | null;
  onClose: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  config,
  onClose,
}) => {
  if (!config) return null;

  const isRestore = config.variant === 'restore';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-action-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C110A]/80 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="pixel-frame-gold bg-[#FDF8EE] text-[#2A1A12] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-[8px_8px_0_#1C110A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#DCCBA8] pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 border-2 border-[#1C110A] flex items-center justify-center shrink-0 ${
                isRestore
                  ? 'bg-[#23422E] text-[#F4C47C]'
                  : 'bg-[#7A2E38] text-[#FDF8EE]'
              }`}
            >
              {isRestore ? (
                <RotateCcw className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#F4C47C]" />
              )}
            </div>
            <div>
              <span className="font-pixel text-[9px] text-[#7A2E38] uppercase tracking-wider block">
                {isRestore
                  ? 'SANCTUARY RESTORE CONFIRMATION'
                  : 'PROTECT IMPORTANT INFORMATION'}
              </span>
              <h3
                id="confirm-action-title"
                className="font-serif text-lg sm:text-xl font-bold text-[#2A1A12]"
              >
                {config.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel and close confirmation dialog"
            className="p-1 text-[#593A2B] hover:text-[#2A1A12] border border-transparent hover:border-[#3E271C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item Callout */}
        {config.itemLabel && (
          <div className="p-3 bg-[#F6EFE0] border-2 border-[#3E271C] text-xs">
            <span className="font-pixel text-[9px] text-[#754E3B] uppercase block mb-0.5">
              SELECTED ENTRY
            </span>
            <p className="font-serif text-sm font-bold text-[#2A1A12]">
              “{config.itemLabel}”
            </p>
          </div>
        )}

        {/* Description */}
        <p className="text-xs sm:text-sm text-[#3E271C] leading-relaxed">
          {config.description}
        </p>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-[#EBE0C9] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-4 py-2 text-xs font-semibold"
          >
            {config.cancelButtonText || 'Keep Safe (Cancel)'}
          </button>

          <button
            type="button"
            onClick={() => {
              config.onConfirm();
              onClose();
            }}
            className={`pixel-button px-4 py-2 text-xs font-bold flex items-center gap-1.5 ${
              isRestore
                ? 'bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A]'
                : 'bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] border-[#1C110A]'
            }`}
          >
            {isRestore ? (
              <RotateCcw className="w-3.5 h-3.5 text-[#F4C47C]" />
            ) : (
              <Trash2 className="w-3.5 h-3.5 text-[#F4C47C]" />
            )}
            <span>{config.confirmButtonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
