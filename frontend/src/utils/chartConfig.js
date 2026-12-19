import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const getChartTextColor = (isDark) => (isDark ? '#A9B8B6' : '#332B39');
export const getChartSecondaryTextColor = (isDark) => (isDark ? '#A9B8B6' : '#766E79');
export const getChartGridColor = (isDark) =>
  isDark ? 'rgba(169, 184, 182, 0.12)' : 'rgba(118, 100, 127, 0.10)';

export const getChartTooltipOptions = (isDark) => ({
  backgroundColor: isDark ? 'rgba(28, 43, 48, 0.96)' : 'rgba(51, 43, 57, 0.94)',
  titleColor: '#F2EDE4',
  bodyColor: isDark ? '#F2EDE4' : '#FFFFFF',
  borderColor: isDark ? '#304248' : '#76647F',
  borderWidth: 1,
  padding: 10,
  cornerRadius: 10,
  displayColors: true,
});

export const getChartAnimationOptions = () => {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return prefersReduced
    ? { duration: 0 }
    : { duration: 650, easing: 'easeOutQuart' };
};
