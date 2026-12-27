export type PixelIconKind =
  | 'flame'
  | 'star'
  | 'book'
  | 'check'
  | 'shield'
  | 'lock'
  | 'pickaxe'
  | 'diamond'
  | 'emerald'
  | 'trophy'
  | 'potion'
  | 'torch'
  | 'compass'
  | 'clock'

export default function PixelIcon({
  kind,
  size = 32,
  muted = false,
}: {
  kind: PixelIconKind
  size?: number
  muted?: boolean
}) {
  const style = { imageRendering: 'pixelated' as const, opacity: muted ? 0.42 : 1 }

  if (kind === 'pickaxe') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="4" y="2" width="7" height="2" fill="#9CA3AF" />
        <rect x="3" y="4" width="2" height="2" fill="#6B7280" />
        <rect x="10" y="3" width="3" height="2" fill="#E5E7EB" />
        <rect x="11" y="5" width="2" height="4" fill="#9CA3AF" />
        <rect x="9" y="5" width="2" height="2" fill="#6B7280" />
        <rect x="8" y="6" width="2" height="2" fill="#78350F" />
        <rect x="6" y="8" width="2" height="2" fill="#92400E" />
        <rect x="4" y="10" width="2" height="2" fill="#78350F" />
        <rect x="2" y="12" width="2" height="2" fill="#92400E" />
      </svg>
    )
  }
  if (kind === 'torch') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="6" y="2" width="4" height="3" fill="#FDE047" />
        <rect x="7" y="1" width="2" height="2" fill="#FFFFFF" />
        <rect x="6" y="5" width="4" height="2" fill="#F97316" />
        <rect x="7" y="7" width="2" height="7" fill="#92400E" />
        <rect x="7" y="7" width="1" height="6" fill="#B45309" />
      </svg>
    )
  }
  if (kind === 'diamond') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="5" y="2" width="6" height="2" fill="#67E8F9" />
        <rect x="3" y="4" width="10" height="3" fill="#22D3EE" />
        <rect x="4" y="7" width="8" height="3" fill="#06B6D4" />
        <rect x="5" y="10" width="6" height="2" fill="#0891B2" />
        <rect x="6" y="12" width="4" height="2" fill="#0E7490" />
        <rect x="5" y="4" width="3" height="2" fill="#ECFEFF" />
      </svg>
    )
  }
  if (kind === 'emerald') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="5" y="2" width="6" height="2" fill="#6EE7B7" />
        <rect x="3" y="4" width="10" height="7" fill="#10B981" />
        <rect x="5" y="11" width="6" height="3" fill="#047857" />
        <rect x="5" y="4" width="3" height="4" fill="#D1FAE5" />
      </svg>
    )
  }
  if (kind === 'trophy') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="4" y="2" width="8" height="6" fill="#FACC15" />
        <rect x="2" y="3" width="2" height="3" fill="#EAB308" />
        <rect x="12" y="3" width="2" height="3" fill="#EAB308" />
        <rect x="5" y="8" width="6" height="2" fill="#D97706" />
        <rect x="7" y="10" width="2" height="2" fill="#B45309" />
        <rect x="4" y="12" width="8" height="2" fill="#78350F" />
        <rect x="5" y="3" width="2" height="3" fill="#FEF9C3" />
      </svg>
    )
  }
  if (kind === 'potion') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="6" y="1" width="4" height="2" fill="#92400E" />
        <rect x="6" y="3" width="4" height="2" fill="#E2E8F0" />
        <rect x="4" y="5" width="8" height="8" fill="#E2E8F0" />
        <rect x="5" y="7" width="6" height="5" fill="#EC4899" />
        <rect x="6" y="8" width="2" height="3" fill="#FBCFE8" />
        <rect x="5" y="13" width="6" height="1" fill="#94A3B8" />
      </svg>
    )
  }
  if (kind === 'compass') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="4" y="2" width="8" height="12" fill="#64748B" />
        <rect x="2" y="4" width="12" height="8" fill="#64748B" />
        <rect x="4" y="4" width="8" height="8" fill="#F1F5F9" />
        <rect x="7" y="5" width="2" height="3" fill="#DC2626" />
        <rect x="7" y="8" width="2" height="3" fill="#1E293B" />
      </svg>
    )
  }
  if (kind === 'clock') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="4" y="2" width="8" height="12" fill="#EAB308" />
        <rect x="2" y="4" width="12" height="8" fill="#EAB308" />
        <rect x="4" y="4" width="8" height="8" fill="#1E3A8A" />
        <rect x="4" y="8" width="8" height="4" fill="#0F172A" />
        <rect x="7" y="4" width="2" height="3" fill="#FDE047" />
      </svg>
    )
  }
  if (kind === 'flame') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="7" y="1" width="2" height="2" fill="#FACC15" />
        <rect x="6" y="3" width="4" height="2" fill="#FB923C" />
        <rect x="4" y="5" width="8" height="3" fill="#F97316" />
        <rect x="3" y="8" width="10" height="4" fill="#DC2626" />
        <rect x="4" y="12" width="8" height="2" fill="#991B1B" />
        <rect x="5" y="7" width="6" height="5" fill="#FACC15" />
        <rect x="6" y="9" width="4" height="3" fill="#FFFBEB" />
      </svg>
    )
  }
  if (kind === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="7" y="1" width="2" height="3" fill="#FEF08A" />
        <rect x="5" y="4" width="6" height="2" fill="#FACC15" />
        <rect x="2" y="6" width="12" height="3" fill="#F59E0B" />
        <rect x="4" y="9" width="8" height="3" fill="#FACC15" />
        <rect x="3" y="12" width="3" height="3" fill="#D97706" />
        <rect x="10" y="12" width="3" height="3" fill="#D97706" />
        <rect x="6" y="6" width="4" height="3" fill="#FFFBEB" />
      </svg>
    )
  }
  if (kind === 'book') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#0044E5" />
        <rect x="3" y="3" width="10" height="10" fill="#2563EB" />
        <rect x="4" y="3" width="2" height="10" fill="#1E3A8A" />
        <rect x="7" y="5" width="5" height="1" fill="#DBEAFE" />
        <rect x="7" y="7" width="4" height="1" fill="#DBEAFE" />
        <rect x="7" y="9" width="5" height="1" fill="#DBEAFE" />
      </svg>
    )
  }
  if (kind === 'check') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#16A34A" />
        <rect x="3" y="3" width="10" height="10" fill="#22C55E" />
        <rect x="4" y="8" width="2" height="2" fill="#FFFFFF" />
        <rect x="6" y="10" width="2" height="2" fill="#FFFFFF" />
        <rect x="8" y="8" width="2" height="2" fill="#FFFFFF" />
        <rect x="10" y="6" width="2" height="2" fill="#FFFFFF" />
      </svg>
    )
  }
  if (kind === 'shield') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
        <rect x="3" y="2" width="10" height="8" fill="#6366F1" />
        <rect x="4" y="10" width="8" height="2" fill="#4F46E5" />
        <rect x="6" y="12" width="4" height="2" fill="#3730A3" />
        <rect x="5" y="4" width="6" height="4" fill="#A5B4FC" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" style={style} aria-hidden="true">
      <rect x="5" y="2" width="6" height="2" fill="#737373" />
      <rect x="4" y="4" width="2" height="3" fill="#737373" />
      <rect x="10" y="4" width="2" height="3" fill="#737373" />
      <rect x="3" y="7" width="10" height="7" fill="#525252" />
      <rect x="4" y="8" width="8" height="5" fill="#A3A3A3" />
      <rect x="7" y="9" width="2" height="3" fill="#262626" />
    </svg>
  )
}
