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

export const IncomeVsExpenseChart = ({ data = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No income vs. expense history available yet
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Income',
        data: data.map((d) => d.income ?? 0),
        borderColor: isDark ? '#78AFA3' : '#3D7A68',
        backgroundColor: isDark ? 'rgba(120, 175, 163, 0.16)' : 'rgba(61, 122, 104, 0.14)',
        pointBackgroundColor: isDark ? '#78AFA3' : '#3D7A68',
        pointRadius: 3,
        pointHoverRadius: 5,
        borderWidth: 2.5,
        tension: 0.36,
        fill: true,
      },
      {
        label: 'Expenses',
        data: data.map((d) => d.expense ?? 0),
        borderColor: isDark ? '#C5A477' : '#76647F',
        backgroundColor: isDark ? 'rgba(197, 164, 119, 0.12)' : 'rgba(118, 100, 127, 0.12)',
        pointBackgroundColor: isDark ? '#C5A477' : '#76647F',
        pointRadius: 3,
        pointHoverRadius: 5,
        borderWidth: 2,
        borderDash: [5, 4],
        tension: 0.36,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: getChartAnimationOptions(),
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: getChartTextColor(isDark), usePointStyle: true, boxWidth: 8, padding: 14 },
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
