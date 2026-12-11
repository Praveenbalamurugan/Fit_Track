import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { useFinance } from '../../context/FinanceContext';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';

export default function ChartCanvas({
  type = 'bar',
  data,
  options = {},
  heightClass = 'chart-box',
  currencyFormat = true,
  ariaLabel = 'Financial chart'
}) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const { state } = useFinance();
  const isDark = state.settings.theme === 'dark';
  const currency = state.settings.currency;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const tickColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.18)';
    const legendColor = isDark ? '#CBD5E1' : '#334155';
    const tooltipBg = isDark ? '#172742' : '#0B1528';

    const isRadial = type === 'doughnut' || type === 'pie' || type === 'polarArea';

    const defaultOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 450
      },
      interaction: {
        mode: isRadial ? 'nearest' : 'index',
        intersect: isRadial
      },
      plugins: {
        legend: {
          position: isRadial ? 'bottom' : 'top',
          labels: {
            color: legendColor,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: {
              family: "'Plus Jakarta Sans', system-ui, sans-serif",
              size: 12,
              weight: '600'
            }
          }
        },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          borderColor: 'rgba(16, 185, 129, 0.35)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: currencyFormat
            ? {
                label(ctx) {
                  const label = ctx.dataset?.label || ctx.label || '';
                  const rawValue =
                    typeof ctx.parsed === 'object' && ctx.parsed !== null
                      ? ctx.parsed.y ?? ctx.parsed.x ?? 0
                      : ctx.parsed ?? 0;
                  return `${label}: ${formatCurrency(rawValue, currency)}`;
                }
              }
            : undefined
        }
      },
      scales: isRadial
        ? undefined
        : {
            x: {
              grid: {
                display: false
              },
              ticks: {
                color: tickColor,
                font: {
                  family: "'Plus Jakarta Sans', system-ui, sans-serif",
                  size: 11,
                  weight: '500'
                }
              }
            },
            y: {
              beginAtZero: true,
              border: {
                display: false
              },
              grid: {
                color: gridColor
              },
              ticks: {
                color: tickColor,
                font: {
                  family: "'JetBrains Mono', 'Plus Jakarta Sans', monospace",
                  size: 11
                },
                callback(value) {
                  return currencyFormat ? formatCompactCurrency(value, currency) : value;
                }
              }
            }
          }
    };

    const mergedOptions = {
      ...defaultOptions,
      ...options,
      plugins: {
        ...defaultOptions.plugins,
        ...(options.plugins || {}),
        legend: {
          ...defaultOptions.plugins.legend,
          ...(options.plugins?.legend || {})
        },
        tooltip: {
          ...defaultOptions.plugins.tooltip,
          ...(options.plugins?.tooltip || {})
        }
      }
    };

    if (!isRadial && options.scales) {
      mergedOptions.scales = {
        x: { ...defaultOptions.scales.x, ...(options.scales.x || {}) },
        y: { ...defaultOptions.scales.y, ...(options.scales.y || {}) }
      };
    }

    chartInstanceRef.current = new Chart(canvas, {
      type,
      data,
      options: mergedOptions
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [type, data, options, isDark, currency, currencyFormat]);

  return (
    <div className={heightClass}>
      <canvas ref={canvasRef} aria-label={ariaLabel} role="img" />
    </div>
  );
}
