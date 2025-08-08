import { useEffect, useMemo, useRef, useState } from 'react'
import { loadECharts } from '../../lib/echarts'
import { useTheme } from '../../theme/ThemeContext'
import { useFilters } from '../../store/filters'
import { useLazyChartData, useApi } from '../../hooks/useApi'
import { apiService, type ConsumptionData } from '../../services/api'

interface MonthData {
  key: string
  data: Array<{ date: string; value: number }>
}

export default function DailyHeatmap() {
  const ref = useRef<HTMLDivElement | null>(null)
  const { theme } = useTheme()
  const { selectedYear, selectedBuilding } = useFilters()
  const [monthsData, setMonthsData] = useState<MonthData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Generate months to display (last 3 months)
  const targetMonths = useMemo(() => {
    const base = new Date()
    const currentYear = selectedYear ? parseInt(selectedYear) : base.getFullYear()
    return [
      new Date(currentYear, base.getMonth() - 2, 1),
      new Date(currentYear, base.getMonth() - 1, 1),
      new Date(currentYear, base.getMonth(), 1),
    ]
  }, [selectedYear])

  // Fetch data for multiple months
  useEffect(() => {
    const fetchMonthsData = async () => {
      setLoading(true)
      setError(null)
      
      try {
        const monthsPromises = targetMonths.map(async (monthDate) => {
          const year = monthDate.getFullYear().toString()
          const month = (monthDate.getMonth() + 1).toString()
          const monthKey = `${year}-${month.padStart(2, '0')}`
          
          const response = await apiService.getDailyConsumption({
            year,
            month,
            building: selectedBuilding || undefined,
            limit: 1000, // Get all days in month
          })
          
          if (!response.success || !response.data) {
            return {
              key: monthKey,
              data: []
            }
          }
          
          // Group data by date and sum energy values
          const dateMap = new Map<string, number>()
          response.data.data.forEach((item: ConsumptionData) => {
            if (item.day) {
              const date = `${year}-${month.padStart(2, '0')}-${item.day.toString().padStart(2, '0')}`
              const existing = dateMap.get(date) || 0
              dateMap.set(date, existing + item.totalEnergy)
            }
          })
          
          // Convert to array format
          const data = Array.from(dateMap.entries()).map(([date, value]) => ({
            date,
            value: Math.round(value)
          }))
          
          return {
            key: monthKey,
            data
          }
        })
        
        const results = await Promise.all(monthsPromises)
        setMonthsData(results)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch heatmap data')
      } finally {
        setLoading(false)
      }
    }
    
    fetchMonthsData()
  }, [targetMonths, selectedBuilding])

  // Create lazy loading observer
  const { observerRef } = useLazyChartData(
    () => Promise.resolve({ success: true, data: null }),
    [],
  )

  useEffect(() => {
    if (!ref.current || monthsData.length === 0) return

    const render = async () => {
      const echarts = await loadECharts()
      const chart = echarts.init(ref.current!)
      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      const surface = styles.getPropertyValue('--app-surface') || '#fff'

      // Calculate min/max values for proper scaling
      const allValues = monthsData.flatMap(m => m.data.map(d => d.value))
      const minValue = allValues.length > 0 ? Math.min(...allValues) : 0
      const maxValue = allValues.length > 0 ? Math.max(...allValues) : 100

      chart.setOption({
        title: {
          text: 'Daily Energy Consumption Heatmap',
          left: 'center',
          top: 10,
          textStyle: { color: textColor, fontWeight: 600, fontSize: 16 }
        },
        tooltip: {
          position: 'top',
          backgroundColor: surface,
          borderColor,
          textStyle: { color: textColor },
          formatter: (params: any) => {
            const data = params.data
            return `${data[0]}<br/>Energy: ${data[1]} kWh`
          },
        },
        visualMap: {
          min: minValue,
          max: maxValue,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: 10,
          inRange: { 
            color: ['#e8f5e8', '#a8d8a8', '#68b968', '#28a745', '#1e7a3a']
          },
          textStyle: { color: textColor },
          formatter: (value: number) => `${Math.round(value)} kWh`
        },
        calendar: monthsData.map((m, idx) => ({
          top: 60 + idx * 240,
          left: 70,
          right: 20,
          cellSize: ['auto', 20],
          range: m.key,
          splitLine: { lineStyle: { color: borderColor } },
          dayLabel: { 
            show: true, 
            color: textColor, 
            nameMap: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], 
            margin: 8 
          },
          monthLabel: { color: textColor },
          yearLabel: { show: false },
          itemStyle: { borderColor, borderWidth: 1 },
        })),
        series: monthsData.map((m, idx) => ({
          type: 'heatmap',
          coordinateSystem: 'calendar',
          calendarIndex: idx,
          data: m.data.map((d) => [d.date, d.value]),
        })),
      })
      
      const onResize = () => chart.resize()
      window.addEventListener('resize', onResize)
      return () => {
        window.removeEventListener('resize', onResize)
        chart.dispose()
      }
    }
    
    let disposed = false
    render().then((cleanup) => {
      if (disposed && typeof cleanup === 'function') cleanup()
    })
    return () => { disposed = true }
  }, [monthsData, theme])

  const hasData = monthsData.some(m => m.data.length > 0)

  return (
    <div className="rounded-2xl border border-app surface p-4" ref={observerRef}>
      {loading && (
        <div className="flex items-center justify-center h-[760px] text-muted">
          <div className="text-center">
            <div className="text-sm mb-2">Loading daily heatmap data...</div>
            <div className="animate-pulse bg-muted rounded h-4 w-48 mx-auto"></div>
          </div>
        </div>
      )}
      {error && (
        <div className="flex items-center justify-center h-[760px] text-red-500">
          <div className="text-center">
            <div className="text-sm">Error loading heatmap:</div>
            <div className="text-xs mt-1">{error}</div>
          </div>
        </div>
      )}
      {!loading && !error && !hasData && (
        <div className="flex items-center justify-center h-[760px] text-muted">
          <div className="text-center">
            <div className="text-sm">No daily consumption data available</div>
            <div className="text-xs mt-1">Try selecting a different time period</div>
          </div>
        </div>
      )}
      {!loading && !error && hasData && (
        <div ref={ref} style={{ height: 760 }} />
      )}
    </div>
  )
}
