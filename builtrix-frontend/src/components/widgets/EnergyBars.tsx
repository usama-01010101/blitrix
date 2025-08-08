import { useEffect, useRef } from 'react'
import { useFilters } from '../../store/filters'
import { loadECharts } from '../../lib/echarts'
import { useTheme } from '../../theme/ThemeContext'
import { useLazyChartData, useApi } from '../../hooks/useApi'
import { apiService, type ConsumptionData } from '../../services/api'

const COLOR_PALETTE = [
  '#7b6cff', // violet
  '#ff9f40', // orange
  '#4cc9f0', // light blue
  '#00c49f', // teal
  '#ff6384', // pink/red
  '#36a2eb', // blue
  '#ffd166', // yellow
  '#06d6a0', // green
]

function MonthlyChart() {
  const { theme } = useTheme()
  const { selectedYear, selectedBuilding, setSelectedMonth } = useFilters()
  const chartRef = useRef<HTMLDivElement | null>(null)

  // Fetch monthly data with lazy loading
  const { data: monthlyResponse, loading, error, observerRef } = useLazyChartData(
    () => apiService.getMonthlyConsumption({
      year: selectedYear || undefined,
      building: selectedBuilding || undefined,
      limit: 100
    }),
    [selectedYear, selectedBuilding]
  )

  const monthlyData = monthlyResponse?.data || []

  useEffect(() => {
    if (!monthlyData.length || !chartRef.current) return

    const render = async () => {
      const echarts = await loadECharts()
      const chart = echarts.init(chartRef.current!)
      
      // Group data by CPE if building-specific, otherwise aggregate
      const categories = Array.from(
        new Set(monthlyData.map(d => d.monthName || `${d.year}-${String(d.month).padStart(2, '0')}`))
      ).sort()

      const series = selectedBuilding 
        ? [{
            name: selectedBuilding,
            type: 'bar',
            itemStyle: { color: COLOR_PALETTE[0] },
            data: categories.map(cat => {
              const item = monthlyData.find(d => 
                (d.monthName || `${d.year}-${String(d.month).padStart(2, '0')}`) === cat
              )
              return item ? item.totalEnergy : 0
            }),
          }]
        : [{
            name: 'Total Energy',
            type: 'bar',
            itemStyle: { color: COLOR_PALETTE[0] },
            data: categories.map(cat => {
              const items = monthlyData.filter(d => 
                (d.monthName || `${d.year}-${String(d.month).padStart(2, '0')}`) === cat
              )
              return items.reduce((sum, item) => sum + item.totalEnergy, 0)
            }),
          }]

      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      const surface = styles.getPropertyValue('--app-surface') || '#fff'

      const option = {
        title: { 
          text: 'Monthly Energy Consumption (kWh)', 
          left: 'center', 
          top: 6, 
          textStyle: { color: textColor, fontWeight: 600 }
        },
        grid: { left: 50, right: 16, top: 50, bottom: 40 },
        tooltip: { 
          trigger: 'axis', 
          backgroundColor: surface, 
          borderColor, 
          textStyle: { color: textColor },
          formatter: (params: any[]) => {
            const param = params[0]
            return `${param.name}<br/>${param.seriesName}: ${param.value.toFixed(2)} kWh`
          }
        },
        xAxis: { 
          type: 'category', 
          data: categories, 
          axisLabel: { color: textColor, rotate: 45 }, 
          axisLine: { lineStyle: { color: borderColor } } 
        },
        yAxis: { 
          type: 'value', 
          axisLabel: { color: textColor }, 
          axisLine: { lineStyle: { color: borderColor } }, 
          splitLine: { lineStyle: { color: borderColor } }
        },
        series
      }
      
      chart.setOption(option)
      
      // Handle click to drill down
      chart.off('click')
      chart.on('click', (params: any) => {
        if (params.componentType === 'series') {
          setSelectedMonth(params.name)
        }
      })

      const onResize = () => chart.resize()
      window.addEventListener('resize', onResize)
      return () => {
        window.removeEventListener('resize', onResize)
        chart.dispose()
      }
    }

    render()
  }, [monthlyData, theme, selectedBuilding, setSelectedMonth])

  return (
    <div className="rounded-2xl border border-app surface p-3" ref={observerRef}>
      {loading && <div className="text-xs text-muted mb-2">Loading monthly data...</div>}
      {error && <div className="text-xs text-red-500 mb-2">Error: {error}</div>}
      <div ref={chartRef} style={{ height: 280 }} />
    </div>
  )
}

function DailyChart() {
  const { theme } = useTheme()
  const { selectedYear, selectedMonth, selectedBuilding, setSelectedDay } = useFilters()
  const chartRef = useRef<HTMLDivElement | null>(null)

  // Only fetch if month is selected
  const shouldFetch = Boolean(selectedYear && selectedMonth)
  
  const { data: dailyResponse, loading, error, observerRef } = useLazyChartData(
    () => {
      if (!shouldFetch || !selectedMonth) return Promise.resolve({ success: false, error: 'Month not selected' })
      
      const [year, month] = selectedMonth.split('-')
      return apiService.getDailyConsumption({
        year,
        month,
        building: selectedBuilding || undefined,
        limit: 100
      })
    },
    [selectedYear, selectedMonth, selectedBuilding, shouldFetch]
  )

  const dailyData = dailyResponse?.data || []

  useEffect(() => {
    if (!dailyData.length || !chartRef.current || !shouldFetch) return

    const render = async () => {
      const echarts = await loadECharts()
      const chart = echarts.init(chartRef.current!)
      
      const categories = Array.from(
        new Set(dailyData.map(d => d.day?.toString() || new Date(d.year, d.month - 1, 1).getDate().toString()))
      ).sort((a, b) => Number(a) - Number(b))

      const series = [{
        name: selectedBuilding || 'Total Energy',
        type: 'bar',
        itemStyle: { color: COLOR_PALETTE[1] },
        data: categories.map(day => {
          const items = dailyData.filter(d => 
            (d.day?.toString() || new Date(d.year, d.month - 1, 1).getDate().toString()) === day
          )
          return items.reduce((sum, item) => sum + item.totalEnergy, 0)
        }),
      }]

      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      const surface = styles.getPropertyValue('--app-surface') || '#fff'

      const option = {
        title: { 
          text: `Daily Energy Consumption (kWh) - ${selectedMonth}`, 
          left: 'center', 
          top: 6, 
          textStyle: { color: textColor, fontWeight: 600 }
        },
        grid: { left: 50, right: 16, top: 50, bottom: 40 },
        tooltip: { 
          trigger: 'axis', 
          backgroundColor: surface, 
          borderColor, 
          textStyle: { color: textColor }
        },
        xAxis: { 
          type: 'category', 
          data: categories, 
          axisLabel: { color: textColor }, 
          axisLine: { lineStyle: { color: borderColor } } 
        },
        yAxis: { 
          type: 'value', 
          axisLabel: { color: textColor }, 
          axisLine: { lineStyle: { color: borderColor } }, 
          splitLine: { lineStyle: { color: borderColor } }
        },
        series
      }
      
      chart.setOption(option)
      
      chart.off('click')
      chart.on('click', (params: any) => {
        if (params.componentType === 'series') {
          setSelectedDay(params.name)
        }
      })

      const onResize = () => chart.resize()
      window.addEventListener('resize', onResize)
      return () => {
        window.removeEventListener('resize', onResize)
        chart.dispose()
      }
    }

    render()
  }, [dailyData, theme, selectedBuilding, selectedMonth, setSelectedDay, shouldFetch])

  if (!shouldFetch) {
    return (
      <div className="rounded-2xl border border-app surface p-3" ref={observerRef}>
        <div className="text-center text-muted py-8">
          Select a month from the chart above to view daily data
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-app surface p-3" ref={observerRef}>
      {loading && <div className="text-xs text-muted mb-2">Loading daily data...</div>}
      {error && <div className="text-xs text-red-500 mb-2">Error: {error}</div>}
      <div ref={chartRef} style={{ height: 260 }} />
    </div>
  )
}

function HourlyChart() {
  const { theme } = useTheme()
  const { selectedMonth, selectedDay, selectedBuilding } = useFilters()
  const chartRef = useRef<HTMLDivElement | null>(null)

  // Only fetch if day is selected
  const shouldFetch = Boolean(selectedMonth && selectedDay)
  
  const { data: hourlyResponse, loading, error, observerRef } = useLazyChartData(
    () => {
      if (!shouldFetch || !selectedMonth || !selectedDay) return Promise.resolve({ success: false, error: 'Day not selected' })
      
      const [year, month] = selectedMonth.split('-')
      return apiService.getFifteenMinuteConsumption({
        year,
        month,
        day: selectedDay,
        building: selectedBuilding || undefined,
        limit: 1000
      })
    },
    [selectedMonth, selectedDay, selectedBuilding, shouldFetch]
  )

  const hourlyData = hourlyResponse?.data || []

  useEffect(() => {
    if (!hourlyData.length || !chartRef.current || !shouldFetch) return

    const render = async () => {
      const echarts = await loadECharts()
      const chart = echarts.init(chartRef.current!)
      
      // Group by hour
      const hourlyMap = new Map<number, number>()
      hourlyData.forEach(d => {
        const existing = hourlyMap.get(d.hour) || 0
        hourlyMap.set(d.hour, existing + d.totalEnergy)
      })

      const categories = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
      const data = categories.map(hour => hourlyMap.get(Number(hour)) || 0)

      const series = [{
        name: 'Hourly Energy',
        type: 'line',
        smooth: true,
        itemStyle: { color: COLOR_PALETTE[2] },
        lineStyle: { color: COLOR_PALETTE[2] },
        data,
      }]

      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      const surface = styles.getPropertyValue('--app-surface') || '#fff'

      const option = {
        title: { 
          text: `Hourly Energy Consumption (kWh) - ${selectedMonth}-${selectedDay}`, 
          left: 'center', 
          top: 6, 
          textStyle: { color: textColor, fontWeight: 600 }
        },
        grid: { left: 50, right: 16, top: 50, bottom: 40 },
        tooltip: { 
          trigger: 'axis', 
          backgroundColor: surface, 
          borderColor, 
          textStyle: { color: textColor }
        },
        xAxis: { 
          type: 'category', 
          data: categories, 
          axisLabel: { color: textColor }, 
          axisLine: { lineStyle: { color: borderColor } } 
        },
        yAxis: { 
          type: 'value', 
          axisLabel: { color: textColor }, 
          axisLine: { lineStyle: { color: borderColor } }, 
          splitLine: { lineStyle: { color: borderColor } }
        },
        series
      }
      
      chart.setOption(option)

      const onResize = () => chart.resize()
      window.addEventListener('resize', onResize)
      return () => {
        window.removeEventListener('resize', onResize)
        chart.dispose()
      }
    }

    render()
  }, [hourlyData, theme, selectedMonth, selectedDay, shouldFetch])

  if (!shouldFetch) {
    return (
      <div className="rounded-2xl border border-app surface p-3" ref={observerRef}>
        <div className="text-center text-muted py-8">
          Select a day from the chart above to view hourly data
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-app surface p-3" ref={observerRef}>
      {loading && <div className="text-xs text-muted mb-2">Loading hourly data...</div>}
      {error && <div className="text-xs text-red-500 mb-2">Error: {error}</div>}
      <div ref={chartRef} style={{ height: 240 }} />
    </div>
  )
}

export default function EnergyBars() {
  return (
    <div className="space-y-6">
      <MonthlyChart />
      <DailyChart />
      <HourlyChart />
    </div>
  )
}
