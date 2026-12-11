import moment from 'moment-timezone';
import { getCalendarDuration } from './calendarDuration';

const utc = (iso: string) => moment.utc(iso);

describe('getCalendarDuration', () => {
  // A duration of milliseconds gives "1 month, 28 days" for this range, because it uses an average month.
  it('counts January 1 to March 1 as two months', () => {
    expect(getCalendarDuration(utc('2026-01-01T00:00:00Z'), utc('2026-03-01T00:00:00Z'))).toEqual({
      years: 0,
      months: 2,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  it('counts 31 days from January 1 as one month', () => {
    expect(getCalendarDuration(utc('2026-01-01T00:00:00Z'), utc('2026-02-01T00:00:00Z'))).toEqual({
      years: 0,
      months: 1,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  it('keeps the smaller units after a calendar month', () => {
    expect(getCalendarDuration(utc('2026-01-01T00:00:00Z'), utc('2026-03-01T02:30:05Z'))).toEqual({
      years: 0,
      months: 2,
      days: 0,
      hours: 2,
      minutes: 30,
      seconds: 5,
    });
  });
});
