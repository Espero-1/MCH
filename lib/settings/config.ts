import { z } from 'zod';

export const colorVarSchema = z.string().regex(/^#([0-9a-fA-F]{6})$/, 'Use a 6-digit hex color like #16231a.');

export const themeColorsSchema = z.object({
  bgPrimary: colorVarSchema,
  bgSecondary: colorVarSchema,
  card: colorVarSchema,
  cardElevated: colorVarSchema,
  primary: colorVarSchema,
  primaryLight: colorVarSchema,
  textPrimary: colorVarSchema,
  textSecondary: colorVarSchema,
  border: colorVarSchema,
});
export type ThemeColors = z.infer<typeof themeColorsSchema>;

export const customThemeSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(40),
  colors: themeColorsSchema,
});
export type CustomTheme = z.infer<typeof customThemeSchema>;

export const importThemeSchema = z.object({
  name: z.string().min(1).max(40),
  colors: themeColorsSchema,
});
export type ImportableTheme = z.infer<typeof importThemeSchema>;

export interface PresetTheme {
  id: string;
  name: string;
  colors: ThemeColors;
}

export const PRESET_THEMES: PresetTheme[] = [
  {
    id: 'mch-default',
    name: 'MCH Default',
    colors: {
      bgPrimary: '#09110d',
      bgSecondary: '#101b14',
      card: '#16231a',
      cardElevated: '#1b2b20',
      primary: '#35b96f',
      primaryLight: '#63d98b',
      textPrimary: '#f0f5f1',
      textSecondary: '#91a397',
      border: '#26392c',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    colors: {
      bgPrimary: '#071710',
      bgSecondary: '#0c2418',
      card: '#10301f',
      cardElevated: '#143c27',
      primary: '#10b981',
      primaryLight: '#4ade80',
      textPrimary: '#ecfdf5',
      textSecondary: '#8bbfa5',
      border: '#1d4d34',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    colors: {
      bgPrimary: '#0d1207',
      bgSecondary: '#161f0e',
      card: '#1d2a13',
      cardElevated: '#24341a',
      primary: '#6aa84f',
      primaryLight: '#93cf76',
      textPrimary: '#f1f5eb',
      textSecondary: '#9aa88d',
      border: '#33452a',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    colors: {
      bgPrimary: '#081018',
      bgSecondary: '#0d1a28',
      card: '#122435',
      cardElevated: '#172e44',
      primary: '#38a8d8',
      primaryLight: '#6ec5ee',
      textPrimary: '#eff6fb',
      textSecondary: '#8ba2b5',
      border: '#24405c',
    },
  },
  {
    id: 'crimson',
    name: 'Crimson',
    colors: {
      bgPrimary: '#140a0b',
      bgSecondary: '#201013',
      card: '#2b1518',
      cardElevated: '#361b1f',
      primary: '#d84a4a',
      primaryLight: '#f07777',
      textPrimary: '#fbf0f0',
      textSecondary: '#b58e8e',
      border: '#4d282c',
    },
  },
  {
    id: 'purple-void',
    name: 'Purple Void',
    colors: {
      bgPrimary: '#0e0a14',
      bgSecondary: '#161022',
      card: '#1e1630',
      cardElevated: '#271d3e',
      primary: '#9d6ade',
      primaryLight: '#bd93f2',
      textPrimary: '#f3effb',
      textSecondary: '#a494b8',
      border: '#3a2b58',
    },
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    colors: {
      bgPrimary: '#0a0a0a',
      bgSecondary: '#121212',
      card: '#1a1a1a',
      cardElevated: '#232323',
      primary: '#8f8f8f',
      primaryLight: '#c4c4c4',
      textPrimary: '#f5f5f5',
      textSecondary: '#9a9a9a',
      border: '#333333',
    },
  },
  {
    id: 'nether',
    name: 'Nether',
    colors: {
      bgPrimary: '#150a06',
      bgSecondary: '#24120a',
      card: '#321a0e',
      cardElevated: '#3f2214',
      primary: '#e8722a',
      primaryLight: '#f79a55',
      textPrimary: '#fdf3ea',
      textSecondary: '#b99781',
      border: '#59341d',
    },
  },
  {
    id: 'end',
    name: 'End',
    colors: {
      bgPrimary: '#0b0912',
      bgSecondary: '#141021',
      card: '#1c1730',
      cardElevated: '#251e40',
      primary: '#a78bfa',
      primaryLight: '#c9b5fb',
      textPrimary: '#f2eefb',
      textSecondary: '#a394c2',
      border: '#3d3260',
    },
  },
];

export interface InterfacePrefs {
  density: 'comfortable' | 'compact';
  sidebarCollapsed: boolean;
  animations: boolean;
  hoverEffects: boolean;
  fontSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
}

export interface MinecraftPrefs {
  defaultVersion: '1.21.4' | '1.20.5' | '1.20.4';
  defaultItemAmount: number;
  defaultTarget: string;
}

export interface AiPrefs {
  responseStyle: 'short' | 'balanced' | 'detailed';
  saveHistory: boolean;
  autoCommandExplanations: boolean;
}

export type LanguageCode = 'en' | 'uk' | 'ru' | 'de' | 'pl' | 'es' | 'fr';

export interface SettingsState {
  themeId: string;
  customThemes: CustomTheme[];
  customColors: ThemeColors | null;
  interface: InterfacePrefs;
  minecraft: MinecraftPrefs;
  ai: AiPrefs;
  language: LanguageCode;
}

export const LANGUAGES: { code: LanguageCode; label: string; complete: boolean }[] = [
  { code: 'en', label: 'English', complete: true },
  { code: 'uk', label: 'Ukrainian', complete: false },
  { code: 'ru', label: 'Russian', complete: false },
  { code: 'de', label: 'German', complete: false },
  { code: 'pl', label: 'Polish', complete: false },
  { code: 'es', label: 'Spanish', complete: false },
  { code: 'fr', label: 'French', complete: false },
];

export const DEFAULT_SETTINGS: SettingsState = {
  themeId: 'mch-default',
  customThemes: [],
  customColors: null,
  interface: {
    density: 'comfortable',
    sidebarCollapsed: false,
    animations: true,
    hoverEffects: true,
    fontSize: 'medium',
    reducedMotion: false,
  },
  minecraft: {
    defaultVersion: '1.21.4',
    defaultItemAmount: 1,
    defaultTarget: '@s',
  },
  ai: {
    responseStyle: 'balanced',
    saveHistory: true,
    autoCommandExplanations: true,
  },
  language: 'en',
};

export const SETTINGS_KEY = 'mch.settings.v1';

export function resolveThemeColors(settings: SettingsState): ThemeColors {
  if (settings.themeId === 'custom' && settings.customColors) return settings.customColors;
  const preset = PRESET_THEMES.find((t) => t.id === settings.themeId) ?? PRESET_THEMES[0];
  return preset.colors;
}

/** Validate JSON from an imported theme file or share code. */
export function parseImportedTheme(raw: string): ImportableTheme {
  const parsed: unknown = JSON.parse(raw);
  return importThemeSchema.parse(parsed);
}
