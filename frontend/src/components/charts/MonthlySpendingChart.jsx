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

export const MonthlySpendingChart = ({ data = [], currency = 'INR', label = 'Spending' }) => {
  const { isDark } = useTheme();

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No spending records for this timeframe
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label,
        data: data.map((d) => d.amount ?? d.expense ?? 0),
        backgroundColor: isDark ? '#397C78' : '#76647F',
        hoverBackgroundColor: isDark ? '#4B938A' : '#604D6A',
        borderRadius: 7,
        maxBarThickness: 36,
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
