import {
  BarChart3,
  Bot,
  Code,
  Compass,
  Flame,
  Gamepad2,
  Layers,
  Server,
  Sparkles,
  Trophy,
  User,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const CAREER_ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  layers: Layers,
  code: Code,
  'bar-chart': BarChart3,
  gamepad: Gamepad2,
  server: Server,
};

export const ACHIEVEMENT_ICONS: Record<string, LucideIcon> = {
  user: User,
  code: Code,
  sparkles: Sparkles,
  layers: Layers,
  zap: Zap,
  trophy: Trophy,
  flame: Flame,
  compass: Compass,
};

export function careerIcon(key: string): LucideIcon {
  return CAREER_ICONS[key] ?? Code;
}

export function achievementIcon(key: string): LucideIcon {
  return ACHIEVEMENT_ICONS[key] ?? Trophy;
}
