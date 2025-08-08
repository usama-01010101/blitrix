import { useEffect, useRef } from 'react'
import { loadECharts } from '../../lib/echarts'
import { useFilters } from '../../store/filters'
import { useTheme } from '../../theme/ThemeContext'
import { useLazyChartData } from '../../hooks/useApi'
import { apiService, type EnergySourceBreakdown } from '../../services/api'

export default function EnergySourceBars() {
  const { selectedYear, selectedMonth, selectedDay } = useFilters()
  const ref = useRef<HTMLDivElement | null>(null)
  const { theme } = useTheme()

  // Fetch energy source data with lazy loading
  const { data: energySourceResponse, loading, error, observerRef } = useLazyChartData(
    () => apiService.getEnergySources({
      year: selectedYear || undefined,
      month: selectedMonth || undefined,
      day: selectedDay || undefined,
    }),
    [selectedYear, selectedMonth, selectedDay]
  )

  const energySourceData = energySourceResponse?.data

  useEffect(() => {
    if (!energySourceData || !ref.current) return

    const render = async () => {
      const echarts = await loadECharts()
      const chart = echarts.init(ref.current!)
      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      const surface = styles.getPropertyValue('--app-surface') || '#fff'
      
      // Convert to percentage values
      const total = energySourceData.renewable + energySourceData.nonrenewable + 
                   energySourceData.hydropumpedstorage + energySourceData.unknown
      
      const data = [
        { 
          name: 'Renewable', 
          value: total > 0 ? +((energySourceData.renewable / total) * 100).toFixed(2) : 0, 
          color: '#28a745' 
        },
        { 
          name: 'Non-renewable', 
          value: total > 0 ? +((energySourceData.nonrenewable / total) * 100).toFixed(2) : 0, 
          color: '#ff9f40' 
        },
        { 
          name: 'Hydro Pumped', 
          value: total > 0 ? +((energySourceData.hydropumpedstorage / total) * 100).toFixed(2) : 0, 
          color: '#b7e24b' 
        },
        { 
          name: 'Unknown', 
          value: total > 0 ? +((energySourceData.unknown / total) * 100).toFixed(2) : 0, 
          color: '#6c757d' 
        },
      ].filter(d => d.value > 0) // Only show non-zero values

      if (data.length === 0) {
        if (ref.current) {
          ref.current.innerHTML = '<div class="flex items-center justify-center h-full text-muted">No energy source data available</div>'
        }
        return
      }

      chart.setOption({
        title: {
          text: 'Energy Source Distribution (%)',
          left: 'center',
          top: 8,
          textStyle: { color: textColor, fontWeight: 600, fontSize: 16 }
        },
        grid: { left: 60, right: 16, top: 50, bottom: 40 },
        xAxis: { 
          type: 'category', 
          data: data.map((d) => d.name), 
          axisLabel: { color: textColor, rotate: 0 }, 
          axisLine: { lineStyle: { color: borderColor } } 
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: Math.max(100, Math.max(...data.map(d => d.value)) + 10),
          axisLabel: { formatter: '{value}%', color: textColor },
          axisLine: { lineStyle: { color: borderColor } },
          splitLine: { lineStyle: { color: borderColor } },
        },
        tooltip: { 
          trigger: 'item', 
          formatter: (params: any) => {
            const dataPoint = params.data || params
            return `${dataPoint.name}: ${dataPoint.value}%`
          }, 
          backgroundColor: surface, 
          borderColor, 
          textStyle: { color: textColor } 
        },
        series: [
          {
            type: 'bar',
            data: data.map((d) => ({ 
              value: d.value, 
              name: d.name, 
              itemStyle: { 
                color: d.color, 
                shadowBlur: 6, 
                shadowColor: 'rgba(0,0,0,0.15)', 
                shadowOffsetY: 2 
              } 
            })),
            label: { 
              show: true, 
              position: 'top', 
              formatter: '{c}%', 
              color: textColor, 
              fontWeight: 600 
            },
            barWidth: data.length <= 3 ? '40%' : '28%',
          },
        ],
      })
      
      const onResize = () => chart.resize()
      window.addEventListener('resize', onResize)
      return () => {
        window.removeEventListener('resize', onResize)
        chart.dispose()
      }
    }

    render()
  }, [energySourceData, theme])

  return (
    <div className="rounded-2xl border border-app surface p-4" ref={observerRef}>
      {loading && (
        <div className="flex items-center justify-center h-[300px] text-muted">
          <div className="text-center">
            <div className="text-sm mb-2">Loading energy source data...</div>
            <div className="animate-pulse bg-muted rounded h-4 w-32 mx-auto"></div>
          </div>
        </div>
      )}
      {error && (
        <div className="flex items-center justify-center h-[300px] text-red-500">
          <div className="text-center">
            <div className="text-sm">Error loading data:</div>
            <div className="text-xs mt-1">{error}</div>
          </div>
        </div>
      )}
      {!loading && !error && (
        <div ref={ref} style={{ height: 300 }} />
      )}
    </div>
  )
}
