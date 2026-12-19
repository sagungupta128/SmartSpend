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

export const CashFlowChart = ({ data = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No monthly cash flow records available yet
      </div>
    );
  }

  const netValues = data.map((d) => Number(d.income ?? 0) - Number(d.expense ?? 0));

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Net Cash Flow',
        data: netValues,
        backgroundColor: netValues.map((val) =>
          val >= 0
            ? isDark
              ? 'rgba(120, 175, 163, 0.85)'
              : 'rgba(61, 122, 104, 0.82)'
            : isDark
            ? 'rgba(217, 124, 132, 0.82)'
            : 'rgba(184, 84, 98, 0.82)'
        ),
        borderRadius: 6,
        maxBarThickness: 34,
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
          label: (ctx) => {
            const val = Number(ctx.raw || 0);
            const prefix = val >= 0 ? '+' : '';
            return `Net Cash Flow: ${prefix}${formatCompactCurrency(val, currency)}`;
          },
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
