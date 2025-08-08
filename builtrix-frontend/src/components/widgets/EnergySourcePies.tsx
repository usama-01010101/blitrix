import { useEffect, useRef } from 'react'
import { loadECharts } from '../../lib/echarts'
import { useFilters } from '../../store/filters'
import { useTheme } from '../../theme/ThemeContext'
import { useLazyChartData } from '../../hooks/useApi'
import { apiService, type EnergySourceBreakdown } from '../../services/api'

export default function EnergySourcePies() {
  const { selectedYear, selectedMonth, selectedDay } = useFilters()
  const wrapRef = useRef<HTMLDivElement | null>(null)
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
    if (!energySourceData || !wrapRef.current) return

    const render = async () => {
      const echarts = await loadECharts()
      const wrap = wrapRef.current!
      wrap.innerHTML = ''
      
      const pie1 = document.createElement('div')
      const pie2 = document.createElement('div')
      const pie3 = document.createElement('div')
      pie1.style.height = '260px'
      pie2.style.height = '260px'
      pie3.style.height = '260px'
      pie1.style.width = '100%'
      pie2.style.width = '100%'
      pie3.style.width = '100%'
      wrap.append(pie1, pie2, pie3)

      const styles = getComputedStyle(document.documentElement)
      const textColor = styles.getPropertyValue('--text-primary')
      const surface = styles.getPropertyValue('--app-surface') || '#fff'
      const borderColor = styles.getPropertyValue('--app-border') || 'rgba(148,163,184,0.25)'
      
      const donut = (title: string, data: { name: string; value: number }[]) => ({
        tooltip: { 
          trigger: 'item', 
          formatter: '{b}: {d}%<br/>Value: {c}', 
          backgroundColor: surface, 
          borderColor,
          textStyle: { color: textColor } 
        },
        graphic: [
          {
            type: 'text',
            left: 'center',
            top: '50%',
            z: 100,
            style: { 
              text: title, 
              fill: textColor, 
              fontSize: 16, 
              fontWeight: 600, 
              textAlign: 'center' 
            },
          },
        ],
        series: [
          {
            type: 'pie',
            radius: ['55%', '75%'],
            center: ['50%', '58%'],
            avoidLabelOverlap: true,
            label: { 
              formatter: '{b}\n{d}%', 
              color: textColor,
              fontSize: 11
            },
            labelLine: { length: 12, length2: 8 },
            minShowLabelAngle: 5,
            labelLayout: { hideOverlap: true },
            data: data.filter(d => d.value > 0), // Only show non-zero values
          },
        ],
      })

      // Create renewable energy breakdown
      const renewableData = [
        { name: 'Biomass', value: energySourceData.breakdown.renewable_biomass || 0 },
        { name: 'Hydro', value: energySourceData.breakdown.renewable_hydro || 0 },
        { name: 'Solar', value: energySourceData.breakdown.renewable_solar || 0 },
        { name: 'Wind', value: energySourceData.breakdown.renewable_wind || 0 },
        { name: 'Geothermal', value: energySourceData.breakdown.renewable_geothermal || 0 },
        { name: 'Other', value: energySourceData.breakdown.renewable_otherrenewable || 0 },
      ].filter(d => d.value > 0)

      // Create non-renewable energy breakdown
      const nonRenewableData = [
        { name: 'Coal', value: energySourceData.breakdown.nonrenewable_coal || 0 },
        { name: 'Gas', value: energySourceData.breakdown.nonrenewable_gas || 0 },
        { name: 'Nuclear', value: energySourceData.breakdown.nonrenewable_nuclear || 0 },
        { name: 'Oil', value: energySourceData.breakdown.nonrenewable_oil || 0 },
      ].filter(d => d.value > 0)

      // Create overall energy mix
      const overallData = [
        { name: 'Renewable', value: energySourceData.renewable || 0 },
        { name: 'Non-renewable', value: energySourceData.nonrenewable || 0 },
        { name: 'Hydro Pumped Storage', value: energySourceData.hydropumpedstorage || 0 },
        { name: 'Unknown', value: energySourceData.unknown || 0 },
      ].filter(d => d.value > 0)

      // Initialize charts
      if (renewableData.length > 0) {
        echarts.init(pie1).setOption(donut('Renewable Energy', renewableData))
      } else {
        pie1.innerHTML = '<div class="flex items-center justify-center h-full text-muted">No renewable data</div>'
      }

      if (nonRenewableData.length > 0) {
        echarts.init(pie2).setOption(donut('Non-renewable Energy', nonRenewableData))
      } else {
        pie2.innerHTML = '<div class="flex items-center justify-center h-full text-muted">No non-renewable data</div>'
      }

      if (overallData.length > 0) {
        echarts.init(pie3).setOption(donut('Energy Mix', overallData))
      } else {
        pie3.innerHTML = '<div class="flex items-center justify-center h-full text-muted">No energy mix data</div>'
      }
    }

    render()
  }, [energySourceData, theme])

  return (
    <div className="rounded-2xl border border-app surface p-4" ref={observerRef}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-primary font-semibold">Energy Source Breakdown</h3>
        {loading && <div className="text-sm text-muted">Loading energy sources...</div>}
        {error && <div className="text-sm text-red-500">Error: {error}</div>}
      </div>
      <div className="grid md:grid-cols-3 gap-4" ref={wrapRef} />
    </div>
  )
}
