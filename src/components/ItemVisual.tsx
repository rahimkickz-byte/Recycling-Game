import React from 'react';
import type { RecyclableItemTemplate } from '../types/recycling';

interface ItemVisualProps {
  kind: RecyclableItemTemplate['visualKind'];
  className?: string;
}

export const ItemVisual: React.FC<ItemVisualProps> = ({ kind, className = 'w-14 h-14' }) => {
  switch (kind) {
    case 'water_bottle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="27" y="6" width="10" height="6" rx="1.5" fill="#0284C7" />
          <path
            d="M25 12h14l4 8v28a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V20l4-8Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          <rect x="21.5" y="27" width="21" height="11" fill="#0D7A4D" opacity="0.88" />
          <path d="M25 32.5h14" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 19h12" stroke="#7DD3FC" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'soda_bottle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="27" y="5" width="10" height="6" rx="1.5" fill="#DC2626" />
          <path
            d="M26 11h12l5 10c1 2 1 5 0 7l-1 4c1 3 1 6 0 9v9a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4v-9c-1-3-1-6 0-9l-1-4c-1-2-1-5 0-7l5-10Z"
            fill="#DCFCE7"
            stroke="#0D7A4D"
            strokeWidth="2.5"
          />
          <rect x="22.5" y="25" width="19" height="10" fill="#DC2626" opacity="0.9" />
          <path d="M27 30h10" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'sports_bottle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="28" y="4" width="8" height="4" rx="1" fill="#F59E0B" />
          <rect x="25" y="8" width="14" height="5" rx="1.5" fill="#1E293B" />
          <path
            d="M24 13h16l3 9v26a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V22l3-9Z"
            fill="#ECFDF5"
            stroke="#059669"
            strokeWidth="2.5"
          />
          <rect x="21.5" y="24" width="21" height="12" fill="#0284C7" opacity="0.85" />
          <path d="M26 30h12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'milk_jug':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="24" y="6" width="10" height="5" rx="1.5" fill="#0284C7" />
          <path
            d="M22 11h14l11 10v29a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V23l8-12Z"
            fill="#F8FAFC"
            stroke="#0284C7"
            strokeWidth="2.5"
          />
          <rect x="33" y="22" width="8" height="14" rx="3" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <rect x="18" y="39" width="22" height="8" rx="1.5" fill="#0284C7" opacity="0.2" />
        </svg>
      );

    case 'detergent_jug':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="23" y="6" width="12" height="6" rx="2" fill="#F59E0B" />
          <path
            d="M20 12h18l10 11v27a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V22l7-10Z"
            fill="#FB923C"
            stroke="#C2410C"
            strokeWidth="2.5"
          />
          <rect x="35" y="22" width="7" height="13" rx="3" fill="#FFF7ED" stroke="#C2410C" strokeWidth="2" />
          <circle cx="24" cy="36" r="6" fill="#FFFFFF" opacity="0.9" />
          <path d="M21 36h6" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'shampoo_bottle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="26" y="7" width="12" height="7" rx="2" fill="#0F172A" />
          <rect x="20" y="14" width="24" height="42" rx="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="24" y="24" width="16" height="20" rx="2" fill="#FFFFFF" opacity="0.92" />
          <path d="M27 31h10M27 36h7" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'aluminum_can':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="14" rx="13" ry="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <path
            d="M19 14v35c0 2.5 5.8 4.5 13 4.5s13-2 13-4.5V14"
            fill="#E2E8F0"
            stroke="#475569"
            strokeWidth="2.5"
          />
          <rect x="20" y="23" width="24" height="16" fill="#D97706" opacity="0.88" />
          <path d="M25 31h14" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'glass_jar':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="21" y="9" width="22" height="7" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <rect x="17" y="16" width="30" height="39" rx="5" fill="#ECFEFF" stroke="#0E7490" strokeWidth="2.5" />
          <rect x="20" y="26" width="24" height="17" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          <path d="M24 34h16" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'tin_can':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="19" y="13" width="26" height="40" rx="3" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <path d="M19 21h26M19 29h26M19 37h26M19 45h26" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="21" y="23" width="22" height="18" fill="#15803D" opacity="0.88" />
          <circle cx="32" cy="32" r="4.5" fill="#FEF08A" />
        </svg>
      );

    case 'plastic_bag':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M21 12c0-3 3-4 4 0l2 9h10l2-9c1-4 4-3 4 0l2 12 4 27H15l4-27 2-12Z"
            fill="#E2E8F0"
            stroke="#475569"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M23 33l18 10M41 33L23 43" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'styrofoam_cup':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M17 15h30l-5 39H22l-5-39Z"
            fill="#FFFFFF"
            stroke="#64748B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="15" y="12" width="34" height="5" rx="2" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
          <path d="M26 30l12 12M38 30L26 42" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'chip_bag':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M18 12l28 0-3 7v26l3 7H18l3-7V19l-3-7Z"
            fill="#64748B"
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="22" y="23" width="20" height="16" rx="2" fill="#CBD5E1" />
          <path d="M26 27l12 8M38 27l-12 8" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
};
