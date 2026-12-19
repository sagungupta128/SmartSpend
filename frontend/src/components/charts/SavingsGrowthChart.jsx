import { Line } from 'react-chartjs-2';
import '../../utils/chartConfig.js';
import {
  getChartAnimationOptions,
  getChartGridColor,
  getChartTextColor,
  getChartTooltipOptions,
} from '../../utils/chartConfig.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatCompactCurrency } from '../../utils/formatCurrency.js';

export const SavingsGrowthChart = ({ monthlyData = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!monthlyData.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No monthly income/expense history to compute savings growth
      </div>
    );
  }

  let runningBalance = 0;
  const cumulative = monthlyData.map((point) => {
    runningBalance += Number(point.income ?? 0) - Number(point.expense ?? 0);
    return Number(runningBalance.toFixed(2));
  });

  const chartData = {
    labels: monthlyData.map((d) => d.label),
    datasets: [
      {
        label: 'Cumulative Net Savings',
        data: cumulative,
        borderColor: isDark ? '#C5A477' : '#76647F',
        backgroundColor: isDark ? 'rgba(197, 164, 119, 0.16)' : 'rgba(179, 163, 188, 0.24)',
        pointBackgroundColor: isDark ? '#C5A477' : '#604D6A',
        pointRadius: 3.5,
        pointHoverRadius: 5,
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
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
      <Line data={chartData} options={options} />
    </div>
  );
};
