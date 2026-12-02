import { parse } from 'date-fns';

export function local(text: string): Date {
  return parse(text, 'yyyy-MM-dd HH:mm:ss', new Date(0));
}
