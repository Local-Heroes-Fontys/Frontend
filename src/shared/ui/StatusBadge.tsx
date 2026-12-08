import type { ReactNode } from 'react';

import { useBrandLook } from '../hooks/useBrandLook';
import { APPROVAL_STATUS_LABELS, INTEREST_STATUS_LABELS } from '../lib/labels';

// Statuses as small labels. The weight of the badge says how much it asks for attention (solid =
// done or new, dashed = action needed): in greys on the skeleton pages, in the brand colours on the
// brand pages (see `useBrandLook`).

type Tone = 'solid' | 'light' | 'attention' | 'muted';

const SKELETON_TONES: Record<Tone, string> = {
  solid: 'border-gray-800 bg-gray-800 text-white',
  light: 'border-gray-400 bg-gray-100 text-gray-800',
  attention: 'border-dashed border-gray-800 bg-white font-semibold text-gray-900',
  muted: 'border-gray-300 bg-white text-gray-500 line-through',
};

const BRAND_TONES: Record<Tone, string> = {
  solid: 'border-brand bg-brand text-white',
  light: 'border-muted bg-white text-brand',
  attention: 'border-accent bg-accent text-brand-dark font-semibold',
  muted: 'border-muted bg-white text-body/70 line-through',
};

export function Badge({ tone = 'light', children }: { tone?: Tone; children: ReactNode }) {
  const brand = useBrandLook();
  const toneClass = brand ? BRAND_TONES[tone] : SKELETON_TONES[tone];
  const size = brand ? 'px-3 py-1 text-label font-semibold' : 'px-2.5 py-0.5 text-xs';
  return (
    <span className={`inline-block rounded-full border whitespace-nowrap ${size} ${toneClass}`}>
      {children}
    </span>
  );
}

const APPROVAL_TONES: Record<keyof typeof APPROVAL_STATUS_LABELS, Tone> = {
  APPROVED: 'solid',
  PENDING: 'light',
  NEEDS_CHANGES: 'attention',
  REJECTED: 'muted',
};

export function ApprovalBadge({ status }: { status: keyof typeof APPROVAL_STATUS_LABELS }) {
  return <Badge tone={APPROVAL_TONES[status]}>{APPROVAL_STATUS_LABELS[status]}</Badge>;
}

const INTEREST_TONES: Record<keyof typeof INTEREST_STATUS_LABELS, Tone> = {
  NEW: 'attention',
  CONTACTED: 'light',
  TRIAL_ARRANGED: 'solid',
  NOT_A_MATCH: 'muted',
};

export function InterestBadge({ status }: { status: keyof typeof INTEREST_STATUS_LABELS }) {
  return <Badge tone={INTEREST_TONES[status]}>{INTEREST_STATUS_LABELS[status]}</Badge>;
}

export function BlockedBadge({ blocked }: { blocked: boolean }) {
  return blocked ? <Badge tone="attention">Geblokkeerd</Badge> : <Badge>Actief</Badge>;
}
