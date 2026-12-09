import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, Settings, X } from 'lucide-react';
import type { BusinessContactConfig } from '../config/businessConfig';
import { buildWhatsAppUrl, sanitizeWhatsAppDigits } from '../utils/enquiryLogic';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BusinessContactConfig;
  onSaveConfig: (nextWhatsappNumber: string) => void;
  initialMessage: string;
}

export function WhatsAppModal({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  initialMessage,
}: WhatsAppModalProps) {
  const [messageText, setMessageText] = useState(initialMessage);
  const [showNumberConfig, setShowNumberConfig] = useState(false);
  const [numberDraft, setNumberDraft] = useState(config.whatsappNumber);
  const [numberError, setNumberError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMessageText(initialMessage);
  }, [initialMessage]);

  useEffect(() => {
    setNumberDraft(config.whatsappNumber);
  }, [config.whatsappNumber]);

  if (!isOpen) return null;

  const waUrl = buildWhatsAppUrl(config.whatsappNumber, messageText);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSaveNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = numberDraft.trim();
    if (!trimmed) {
      onSaveConfig('');
      setNumberError('');
      setShowNumberConfig(false);
      return;
    }
    const clean = sanitizeWhatsAppDigits(trimmed);
    if (!clean) {
      setNumberError('Enter a valid 10-digit Indian mobile number or international digits (e.g., 91XXXXXXXXXX).');
      return;
    }
    onSaveConfig(clean);
    setNumberError('');
    setShowNumberConfig(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1218]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E8DCD8] bg-[#FFFDFB] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#E8DCD8] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#8C4563]">
              ASH EVENTS · Direct WhatsApp Enquiry
            </p>
            <h3 id="whatsapp-modal-title" className="mt-1 font-display text-2xl font-semibold text-[#2D1E26]">
              Send Your Requirements on WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp enquiry dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8DCD8] text-[#4A1C33] hover:bg-[#FBF1EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="whatsapp-message-preview"
              className="block text-sm font-medium text-[#3D2833]"
            >
              Prepared Enquiry Message
            </label>
            <textarea
              id="whatsapp-message-preview"
              rows={8}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#D8C4C0] bg-[#FAF7F4] p-3 text-sm leading-relaxed text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-[#E8DCD8] bg-[#FBF3F0] p-4">
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#4A1C33]">
                  Business WhatsApp Destination
                </p>
                <p className="mt-0.5 text-sm text-[#523B46] tabular-nums">
                  {config.whatsappNumber
                    ? `Configured: +${config.whatsappNumber}`
                    : 'Not configured yet (no default placeholder number used)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNumberConfig((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 py-1.5 text-xs font-medium text-[#4A1C33] hover:bg-[#FAF7F4] whitespace-nowrap shrink-0"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showNumberConfig ? 'Hide Settings' : 'Configure Number'}</span>
              </button>
            </div>

            {showNumberConfig && (
              <form onSubmit={handleSaveNumber} className="mt-4 border-t border-[#E5D3CE] pt-4">
                <label htmlFor="owner-whatsapp-input" className="block text-xs font-medium text-[#3D2833]">
                  Owner WhatsApp Number (10 digits or with country code 91)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="owner-whatsapp-input"
                    type="tel"
                    placeholder="e.g. 91XXXXXXXXXX"
                    value={numberDraft}
                    onChange={(e) => setNumberDraft(e.target.value)}
                    className="min-h-[40px] flex-1 rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-3 text-sm text-[#2D1E26] focus:border-[#6B2748] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-md bg-[#6B2748] px-4 text-xs font-semibold text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap"
                  >
                    Save
                  </button>
                </div>
                {numberError && (
                  <p className="mt-1.5 text-xs text-[#9E2A3B]">{numberError}</p>
                )}
              </form>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#D8C4C0] bg-[#FFFDFB] px-4 py-2 text-sm font-medium text-[#4A1C33] hover:bg-[#FBF1EE] whitespace-nowrap"
            >
              {copied ? <Check className="h-4 w-4 text-[#2E6F40]" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Message Copied' : 'Copy Message'}</span>
            </button>

            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#2E6F40] px-5 py-2 text-sm font-semibold text-[#FFFDFB] hover:bg-[#245932] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Continue to WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setShowNumberConfig(true)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#6B2748] px-5 py-2 text-sm font-semibold text-[#FFFDFB] hover:bg-[#531C37] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Set WhatsApp Number to Launch</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
