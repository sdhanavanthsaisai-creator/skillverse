import type { AvatarId } from '@skillverse/shared';

export interface AvatarStyle {
  id: AvatarId;
  label: string;
  color: string;
  shadow: string;
}

export const AVATAR_STYLES: Record<AvatarId, AvatarStyle> = {
  nova: { id: 'nova', label: 'Nova', color: '#7057FF', shadow: '#3B2CB8' },
  byte: { id: 'byte', label: 'Byte', color: '#00D6C9', shadow: '#078D86' },
  orbit: { id: 'orbit', label: 'Orbit', color: '#FFB547', shadow: '#B27720' },
  pixel: { id: 'pixel', label: 'Pixel', color: '#37D67A', shadow: '#1E8B4C' },
  spark: { id: 'spark', label: 'Spark', color: '#E879F9', shadow: '#9C3FAE' },
  flux: { id: 'flux', label: 'Flux', color: '#5B8DEF', shadow: '#3159A8' },
};

export function avatarStyle(avatarId: string | undefined): AvatarStyle {
  if (avatarId && avatarId in AVATAR_STYLES) {
    return AVATAR_STYLES[avatarId as AvatarId];
  }
  return AVATAR_STYLES.nova;
}
