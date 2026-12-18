export interface Finding { key: string; level: 'error' | 'warn'; code: string; msg: string }
export interface Row { key: string; group: string; where: string; ko: string; en: string; text: string; expected?: string }
export function runRules<T extends string>(items: Record<T, Row[]>, src: {
  STORIES: { id: string; pages: { w?: string[] }[] }[];
}): Record<T, Finding[]>;
