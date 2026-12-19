import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig.js';
import {
  getChartAnimationOptions,
  getChartGridColor,
  getChartTextColor,
  getChartTooltipOptions,
} from '../../utils/chartConfig.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatCompactCurrency } from '../../utils/formatCurrency.js';

export const GoalComparisonChart = ({ goals = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!goals.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        Create a savings goal to compare saved vs. target amounts
      </div>
    );
  }

  const items = goals.slice(0, 6);

  const chartData = {
    labels: items.map((g) => g.title),
    datasets: [
      {
        label: 'Saved Amount',
        data: items.map((g) => Number(g.savedAmount ?? 0)),
        backgroundColor: isDark ? '#78AFA3' : '#76647F',
        borderRadius: 6,
        maxBarThickness: 28,
      },
      {
        label: 'Target Amount',
        data: items.map((g) => Number(g.targetAmount ?? 0)),
        backgroundColor: isDark ? 'rgba(197, 164, 119, 0.45)' : 'rgba(226, 217, 232, 0.95)',
        borderColor: isDark ? '#C5A477' : '#B3A3BC',
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 28,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: getChartAnimationOptions(),
    plugins: {
      legend: {
        labels: { color: getChartTextColor(isDark), usePointStyle: true, boxWidth: 8 },
      },
      tooltip: {
        ...getChartTooltipOptions(isDark),
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${formatCompactCurrency(ctx.raw, currency)}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: getChartTextColor(isDark) } },
      y: {
        grid: { color: getChartGridColor(isDark) },
        ticks: {
          color: getChartTextColor(isDark),
          callback: (val) => formatCompactCurrency(val, currency),
        },
      },
    },
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
};
