import { loadFont as loadSyne } from '@remotion/google-fonts/Syne';
import { loadFont as loadInstrumentSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadDMSans } from '@remotion/google-fonts/DMSans';

const syne = loadSyne('normal', {
  weights: ['700', '800'],
  subsets: ['latin'],
});

const instrumentSerif = loadInstrumentSerif('italic', {
  weights: ['400'],
  subsets: ['latin'],
});

const dmSans = loadDMSans('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
});

export const FONTS = {
  display: syne.fontFamily,
  editorial: instrumentSerif.fontFamily,
  body: dmSans.fontFamily,
};

export const PALETTE = {
  bgBase: '#F5F1E8',
  bgWarm: '#ECE6D8',
  gridLine: 'rgba(20, 24, 31, 0.065)',
  ink: '#14181F',
  inkMuted: '#4A515C',
  emerald: '#0F5C45',
  emeraldLight: '#1E8263',
  coral: '#D93829',
  gold: '#C89B3C',
  glassTint: '#E4EFEA',
};
