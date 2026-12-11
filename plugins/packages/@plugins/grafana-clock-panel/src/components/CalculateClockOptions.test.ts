import { LoadingState, PanelData } from '@grafana/data';
import moment from 'moment-timezone';
import {
  ClockMode,
  ClockOptions,
  ClockRefresh,
  ClockSource,
  ClockType,
  CountdownQueryCalculation,
  CountupQueryCalculation,
  DescriptionSource,
  FontWeight,
  ZoneFormat,
} from '../types';
import { CalculateClockOptions } from './CalculateClockOptions';

const zone = 'Europe/Berlin';

function clockOptions(endCountdownTime: string): ClockOptions {
  return {
    mode: ClockMode.countdown,
    refresh: ClockRefresh.dashboard,
    clockType: ClockType.H24,
    timezone: zone,
    countdownSettings: {
      source: ClockSource.input,
      endCountdownTime,
      queryCalculation: CountdownQueryCalculation.lastNotNull,
      queryField: '',
      endText: '00:00:00',
      noValueText: 'no value found',
      invalidValueText: 'invalid value',
    },
    countupSettings: {
      source: ClockSource.input,
      beginCountupTime: undefined,
      queryCalculation: CountupQueryCalculation.lastNotNull,
      queryField: '',
      beginText: '00:00:00',
      noValueText: 'no value found',
      invalidValueText: 'invalid value',
    },
    descriptionSettings: {
      source: DescriptionSource.input,
      descriptionText: '',
      queryField: '',
      noValueText: '',
      fontSize: '20px',
      fontWeight: FontWeight.normal,
    },
    dateSettings: {
      showDate: false,
      dateFormat: 'YYYY-MM-DD',
      locale: 'en-US',
      fontSize: '20px',
      fontWeight: FontWeight.normal,
    },
    timeSettings: { fontSize: '20px', fontWeight: FontWeight.normal },
    timezoneSettings: {
      showTimezone: false,
      zoneFormat: ZoneFormat.name,
      fontSize: '20px',
      fontWeight: FontWeight.normal,
    },
  };
}

const data = { state: LoadingState.Done, series: [] } as unknown as PanelData;

describe('CalculateClockOptions', () => {
  // The target has a different UTC offset than today, because of the daylight saving change on 2026-10-25.
  it('parses a typed date with the offset of its own date', () => {
    const now = moment.tz('2026-07-01T00:00:00', zone);
    const [target] = CalculateClockOptions({
      options: clockOptions('2026-12-25T00:00:00'),
      timezone: zone,
      data,
      replaceVariables: (value: string) => value,
      now,
    });

    expect(target.utc().format()).toBe('2026-12-24T23:00:00Z');
  });
});
