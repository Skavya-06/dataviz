import { createTheme } from '@grafana/data';
import { type VizLegendOptions } from '@grafana/schema';
import { getCartesianGrid, getTimeCartesianGrid } from './grid';

const theme = createTheme();
const rightLegend = { placement: 'right' } as VizLegendOptions;

afterEach(() => {
  document.body.style.width = '';
});

describe('legend grid padding', () => {
  it('reserves room on the right for a right legend on a wide page', () => {
    document.body.style.width = '1400px';

    expect(getCartesianGrid(rightLegend, undefined, theme)).toMatchObject({ right: 12, bottom: 0 });
  });

  it('moves the room to the bottom when a right legend draws below the plot on a narrow page', () => {
    document.body.style.width = '784px';

    expect(getCartesianGrid(rightLegend, undefined, theme)).toMatchObject({ right: 0, bottom: 12 });
  });

  it('keeps the extra right spacing without the legend padding on a narrow page', () => {
    document.body.style.width = '784px';

    expect(getTimeCartesianGrid(rightLegend, 0, theme)).toMatchObject({ right: 8, bottom: 12 });
  });

  it('adds no legend padding without a legend', () => {
    document.body.style.width = '784px';

    expect(getCartesianGrid(undefined, undefined, theme)).toMatchObject({ right: 0, bottom: 0 });
  });
});
