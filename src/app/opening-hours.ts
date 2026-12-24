const OPEN_HOUR = 10;
const CLOSE_HOUR = 20;
const CLOSED_DAY = 'Tuesday';

export const OPENING_HOURS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
].map((day) => ({ day, hours: day === CLOSED_DAY ? 'Closed' : '10 am – 8 pm' }));

/** Current day and open/closed state in Kolkata, wherever the visitor is. */
export function openingStatus(now = new Date()): { today: string; isOpen: boolean } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const today = parts.find((p) => p.type === 'weekday')!.value;
  const hour = Number(parts.find((p) => p.type === 'hour')!.value);
  return { today, isOpen: today !== CLOSED_DAY && hour >= OPEN_HOUR && hour < CLOSE_HOUR };
}
