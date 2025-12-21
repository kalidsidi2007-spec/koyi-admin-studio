// Import all avatar images
import avatarTuaregMan from '@/assets/avatars/avatar-tuareg-man.png';
import avatarSaharaMan from '@/assets/avatars/avatar-sahara-man.png';
import avatarBoyBrown from '@/assets/avatars/avatar-boy-brown.png';
import avatarBoyBlue from '@/assets/avatars/avatar-boy-blue.png';
import avatarManBlueCap from '@/assets/avatars/avatar-man-blue-cap.png';
import avatarFulaniMan from '@/assets/avatars/avatar-fulani-man.png';
import avatarWomanBlueHijab from '@/assets/avatars/avatar-woman-blue-hijab.png';
import avatarWomanColorful from '@/assets/avatars/avatar-woman-colorful.png';
import avatarGirlBraids from '@/assets/avatars/avatar-girl-braids.png';
import avatarWomanElegant from '@/assets/avatars/avatar-woman-elegant.png';
import avatarWomanBeige from '@/assets/avatars/avatar-woman-beige.png';
import avatarManBoubou from '@/assets/avatars/avatar-man-boubou.png';

// Character avatars mapping
export const CHARACTER_AVATARS: Record<string, { src: string; bgColor: string }> = {
  'tuareg-man': { src: avatarTuaregMan, bgColor: 'from-blue-900 to-blue-700' },
  'sahara-man': { src: avatarSaharaMan, bgColor: 'from-amber-200 to-amber-100' },
  'boy-brown': { src: avatarBoyBrown, bgColor: 'from-orange-200 to-amber-100' },
  'boy-blue': { src: avatarBoyBlue, bgColor: 'from-sky-200 to-blue-100' },
  'man-blue-cap': { src: avatarManBlueCap, bgColor: 'from-blue-500 to-blue-400' },
  'fulani-man': { src: avatarFulaniMan, bgColor: 'from-red-400 to-orange-300' },
  'woman-blue-hijab': { src: avatarWomanBlueHijab, bgColor: 'from-indigo-500 to-purple-400' },
  'woman-colorful': { src: avatarWomanColorful, bgColor: 'from-yellow-400 to-green-400' },
  'girl-braids': { src: avatarGirlBraids, bgColor: 'from-teal-400 to-cyan-300' },
  'woman-elegant': { src: avatarWomanElegant, bgColor: 'from-blue-800 to-indigo-700' },
  'woman-beige': { src: avatarWomanBeige, bgColor: 'from-orange-100 to-amber-50' },
  'man-boubou': { src: avatarManBoubou, bgColor: 'from-blue-500 to-cyan-400' },
};

export function getAvatarSrc(avatarId: string | null | undefined): string | null {
  if (!avatarId) return null;
  return CHARACTER_AVATARS[avatarId]?.src || null;
}

export function getAvatarBgColor(avatarId: string | null | undefined): string {
  if (!avatarId) return 'from-primary to-emerald-400';
  return CHARACTER_AVATARS[avatarId]?.bgColor || 'from-primary to-emerald-400';
}

export function isCharacterAvatar(avatarId: string | null | undefined): boolean {
  if (!avatarId) return false;
  return avatarId in CHARACTER_AVATARS;
}
