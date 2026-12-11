import { Moment } from 'moment-timezone';

export interface CalendarDuration {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * The difference from `from` to `to` in calendar units.
 *
 * `moment.duration(milliseconds)` splits with an average month, so January 1 to March 1 is "1 month, 28 days".
 * Each unit is counted and removed here before the next one, so the months follow the calendar and the days
 * follow the length of each month.
 */
export function getCalendarDuration(from: Moment, to: Moment): CalendarDuration {
  const cursor = from.clone();
  const years = to.diff(cursor, 'years');
  cursor.add(years, 'years');
  const months = to.diff(cursor, 'months');
  cursor.add(months, 'months');
  const days = to.diff(cursor, 'days');
  cursor.add(days, 'days');
  const hours = to.diff(cursor, 'hours');
  cursor.add(hours, 'hours');
  const minutes = to.diff(cursor, 'minutes');
  cursor.add(minutes, 'minutes');
  const seconds = to.diff(cursor, 'seconds');
  return { years, months, days, hours, minutes, seconds };
}
