import { Doughnut } from 'react-chartjs-2';
import '../../utils/chartConfig.js';
import {
  getChartAnimationOptions,
  getChartTextColor,
  getChartTooltipOptions,
} from '../../utils/chartConfig.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { CATEGORY_COLORS } from '../../constants/categories.js';

export const CategoryExpenseChart = ({ data = [], currency = 'INR' }) => {
  const { isDark } = useTheme();

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#766E79] dark:text-[#A9B8B6]">
        No category expense data yet
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.category),
    datasets: [
      {
        data: data.map((d) => d.totalAmount),
        backgroundColor: data.map((d) => CATEGORY_COLORS[d.category] || (isDark ? '#397C78' : '#76647F')),
        borderColor: isDark ? '#1C2B30' : '#FFFFFF',
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: getChartAnimationOptions(),
    cutout: '66%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: getChartTextColor(isDark),
          usePointStyle: true,
          boxWidth: 9,
          padding: 12,
        },
      },
      tooltip: {
        ...getChartTooltipOptions(isDark),
        callbacks: {
          label: (ctx) => {
            const item = data[ctx.dataIndex];
            return `${item.category}: ${formatCurrency(item.totalAmount, currency)} (${item.percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="h-64">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};
