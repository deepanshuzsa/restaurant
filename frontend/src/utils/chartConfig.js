export function getChartOptions(theme = 'light', overrides = {}) {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#9CA3AF' : '#6B7280';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(17, 24, 39, 0.06)';
  const tooltipBg = isDark ? '#18181B' : '#111827';

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    animation: {
      duration: 650,
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          padding: 16,
          font: {
            family: "'Inter', sans-serif",
            size: 12,
            weight: '500',
          },
        },
      },
      tooltip: {
        backgroundColor: tooltipBg,
        titleColor: '#FAF8F3',
        bodyColor: '#E5E7EB',
        borderColor: 'rgba(198, 161, 91, 0.35)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        displayColors: true,
        boxPadding: 5,
        titleFont: {
          family: "'Plus Jakarta Sans', sans-serif",
          size: 13,
          weight: '700',
        },
        bodyFont: {
          family: "'Inter', sans-serif",
          size: 12,
        },
      },
      ...(overrides.plugins || {}),
    },
    scales: overrides.noScales
      ? undefined
      : {
          x: {
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
            ticks: {
              color: textColor,
              font: { family: "'Inter', sans-serif", size: 11 },
            },
            ...(overrides.scales?.x || {}),
          },
          y: {
            grid: {
              color: gridColor,
              drawBorder: false,
            },
            border: {
              display: false,
              dash: [4, 4],
            },
            ticks: {
              color: textColor,
              font: { family: "'Inter', sans-serif", size: 11 },
            },
            ...(overrides.scales?.y || {}),
          },
        },
    ...overrides,
  };
}

export function getDoughnutOptions(theme = 'light', overrides = {}) {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#B4BAC6' : '#4B5563';
  const tooltipBg = isDark ? '#18181B' : '#111827';

  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    animation: {
      animateRotate: true,
      duration: 700,
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          padding: 14,
          font: {
            family: "'Inter', sans-serif",
            size: 11.5,
            weight: '500',
          },
        },
      },
      tooltip: {
        backgroundColor: tooltipBg,
        titleColor: '#FAF8F3',
        bodyColor: '#E5E7EB',
        borderColor: 'rgba(198, 161, 91, 0.35)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
      },
      ...(overrides.plugins || {}),
    },
    ...overrides,
  };
}
