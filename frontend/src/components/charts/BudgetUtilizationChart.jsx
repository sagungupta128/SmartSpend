import { Bar } from 'react-chartjs-2';
import '../../utils/chartConfig.js';
import {
  getChartAnimationOptions,
  getChartGridColor,
  getChartTextColor,
  getChartTooltipOptions,
} from '../../utils/chartConfig.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';

export const BudgetUtilizationChart = ({ budgets = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!budgets.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No active budgets to visualize for this period
      </div>
    );
  }

  const items = budgets.slice(0, 8);

  const chartData = {
    labels: items.map((b) => (b.category === 'OVERALL' ? 'Overall Monthly' : b.category)),
    datasets: [
      {
        label: 'Used (%)',
        data: items.map((b) => Number(b.percentageUsed ?? 0)),
        backgroundColor: items.map((b) => {
          if (b.alertStatus === 'EXCEEDED_100') return isDark ? '#D97C84' : '#B85462';
          if (b.alertStatus === 'WARNING_80') return isDark ? '#C5A477' : '#B58443';
          return isDark ? '#397C78' : '#76647F';
        }),
        borderRadius: 6,
        barThickness: 16,
      },
    ],
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    animation: getChartAnimationOptions(),
    plugins: {
      legend: { display: false },
      tooltip: {
        ...getChartTooltipOptions(isDark),
        callbacks: {
          label: (ctx) => {
            const b = items[ctx.dataIndex];
            return `${b.percentageUsed}% used (${formatCurrency(b.spentAmount, currency)} / ${formatCurrency(b.limitAmount, currency)})`;
          },
        },
      },
    },
    scales: {
      x: {
        min: 0,
        suggestedMax: 100,
        grid: { color: getChartGridColor(isDark) },
        ticks: {
          color: getChartTextColor(isDark),
          callback: (val) => `${val}%`,
        },
      },
      y: {
        grid: { display: false },
        ticks: { color: getChartTextColor(isDark) },
      },
    },
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
};
