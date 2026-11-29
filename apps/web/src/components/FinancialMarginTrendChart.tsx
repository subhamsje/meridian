"use client";

import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";

interface FinancialMarginTrendChartProps {
  ticker?: string;
  apiBaseUrl?: string;
  years?: string[];
  revenuesBillion?: number[];
  grossMarginsPct?: number[];
  fcfMarginsPct?: number[];
}

export default function FinancialMarginTrendChart({
  ticker,
  apiBaseUrl,
  years = ["FY2022", "FY2023", "FY2024", "FY2025", "FY2026E"],
  revenuesBillion = [26.97, 60.92, 115.60, 142.50, 185.00],
  grossMarginsPct = [56.9, 72.7, 75.0, 74.8, 76.2],
  fcfMarginsPct = [21.5, 44.5, 52.6, 54.0, 56.5]
}: FinancialMarginTrendChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = echarts.init(chartRef.current);

    const option: echarts.EChartsOption = {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross", crossStyle: { color: "#D6D0C3" } },
        backgroundColor: "#FFFFFF",
        borderColor: "#D6D0C3",
        borderWidth: 1,
        textStyle: { color: "#172B27", fontSize: 11, fontFamily: "var(--font-mono, monospace)" },
        extraCssText: "box-shadow: 0 4px 12px rgba(23, 43, 39, 0.08);"
      },
      legend: {
        data: ["Revenue ($B)", "Gross Margin %", "Free Cash Flow Margin %"],
        top: 0,
        textStyle: { color: "#303633", fontSize: 11, fontFamily: "var(--font-mono, monospace)" },
        itemWidth: 12,
        itemHeight: 12
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "6%",
        top: "16%",
        containLabel: true
      },
      xAxis: [
        {
          type: "category",
          data: years,
          axisPointer: { type: "shadow" },
          axisLine: { lineStyle: { color: "#D6D0C3" } },
          axisLabel: { color: "#79756C", fontSize: 10, fontFamily: "var(--font-mono, monospace)" }
        }
      ],
      yAxis: [
        {
          type: "value",
          name: "Revenue ($B)",
          nameTextStyle: { color: "#79756C", fontSize: 10, fontFamily: "var(--font-mono, monospace)" },
          axisLabel: {
            formatter: "${value}B",
            color: "#79756C",
            fontSize: 10,
            fontFamily: "var(--font-mono, monospace)"
          },
          splitLine: { lineStyle: { color: "#EAE5D9", type: "dashed" } }
        },
        {
          type: "value",
          name: "Margin %",
          min: 0,
          max: 100,
          nameTextStyle: { color: "#79756C", fontSize: 10, fontFamily: "var(--font-mono, monospace)" },
          axisLabel: {
            formatter: "{value}%",
            color: "#79756C",
            fontSize: 10,
            fontFamily: "var(--font-mono, monospace)"
          },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: "Revenue ($B)",
          type: "bar",
          barWidth: "36%",
          data: revenuesBillion,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#172B27" },
              { offset: 1, color: "#2E554C" }
            ]),
            borderRadius: [4, 4, 0, 0]
          }
        },
        {
          name: "Gross Margin %",
          type: "line",
          yAxisIndex: 1,
          data: grossMarginsPct,
          smooth: true,
          symbolSize: 7,
          lineStyle: { width: 2.5, color: "#A47B48" },
          itemStyle: { color: "#A47B48" }
        },
        {
          name: "Free Cash Flow Margin %",
          type: "line",
          yAxisIndex: 1,
          data: fcfMarginsPct,
          smooth: true,
          symbolSize: 7,
          lineStyle: { width: 2.5, color: "#264D3B", type: "dashed" },
          itemStyle: { color: "#264D3B" }
        }
      ]
    };

    chart.setOption(option);

    const handleResize = () => chart.resize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      chart.dispose();
    };
  }, [years, revenuesBillion, grossMarginsPct, fcfMarginsPct]);

  return (
    <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#D6D0C3] shadow-xs">
      <div className="flex items-center justify-between mb-3 border-b border-[#D6D0C3] pb-2.5">
        <div>
          <span className="text-[10px] font-mono uppercase text-[#A47B48] font-bold">
            Deterministic Financial Time-Series
          </span>
          <h3 className="text-sm font-serif font-bold text-[#172B27] mt-0.5">
            Multi-Year Revenue Velocity & Structural Margin Expansion
          </h3>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4F1E9] text-[#264D3B] border border-[#D6D0C3] font-semibold">
          GAAP DUAL-AXIS TREND
        </span>
      </div>
      <div ref={chartRef} className="w-full h-64 sm:h-72" />
    </div>
  );
}
