import type { Tree } from '../domain/types';

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export function greeting(now: Date): string {
  const hour = now.getHours();

  if (hour >= 5 && hour < 11) {
    return '早安 ☀️';
  }

  return hour >= 11 && hour < 17 ? '午安 🌤️' : '晚安 🌙';
}

export function dateLabel(now: Date): string {
  return `${now.getMonth() + 1} 月 ${now.getDate()} 日 週${WEEKDAY_LABELS[now.getDay()]}`;
}

export function treeName(tree: Tree): string {
  return `小蘋果 #${tree.number}`;
}
