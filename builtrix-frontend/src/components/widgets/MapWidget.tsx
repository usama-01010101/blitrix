import { useEffect, useRef } from 'react'
import { useFilters } from '../../store/filters'
import { useApi } from '../../hooks/useApi'
import { apiService, type Building } from '../../services/api'

function getCircleRadius(area: number | null): number {
  if (!area) return 8
  const min = 300
  const max = 1600
  const minRadius = 6
  const maxRadius = 22
  const clamped = Math.max(min, Math.min(max, area))
  const t = (clamped - min) / (max - min)
  return minRadius + t * (maxRadius - minRadius)
}

function averageCenter(buildings: Building[]): [number, number] {
  if (buildings.length === 0) return [40.7128, -74.0060] // Default to NYC
  const lat = buildings.reduce((s, b) => s + b.lat, 0) / buildings.length
  const lon = buildings.reduce((s, b) => s + b.lon, 0) / buildings.length
  return [lat, lon]
}

type LeafletMap = { 
  setView: (center: [number, number], zoom: number) => LeafletMap
  remove: () => void 
}
type LeafletLayer = { 
  addTo: (map: LeafletMap) => LeafletLayer
  remove: () => void 
}
type TooltipOptions = { 
  permanent?: boolean
  sticky?: boolean 
}
type LeafletCircle = LeafletLayer & { 
  bindTooltip: (html: string, options?: TooltipOptions) => void
  on: (event: string, handler: () => void) => void
}
type LeafletTileLayer = LeafletLayer
type LeafletExports = {
  map: (el: HTMLElement) => LeafletMap
  tileLayer: (url: string, opts?: Record<string, unknown>) => LeafletTileLayer
  circleMarker: (latlng: [number, number], opts?: Record<string, unknown>) => LeafletCircle
}

async function loadLeaflet(): Promise<LeafletExports> {
  // Inject CSS once
  if (!document.getElementById('leaflet-css')) {
    const link = document.createElement('link')
    link.id = 'leaflet-css'
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)
  }
  // Load script if needed
  const w = window as unknown as { L?: LeafletExports }
  if (!w.L) {
    await new Promise<void>((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.async = true
      script.onload = () => resolve()
      document.body.appendChild(script)
    })
  }
  return (window as unknown as { L: LeafletExports }).L
}

export default function MapWidget() {
  const ref = useRef<HTMLDivElement | null>(null)
  const { selectedBuilding, setSelectedBuilding } = useFilters()
  
  // Fetch buildings data from API
  const { data: buildingsResponse, loading, error } = useApi(
    () => apiService.getBuildings({ limit: 1000 }), // Large limit to get most buildings
    { immediate: true }
  )

  const buildings = buildingsResponse?.buildings || []

  useEffect(() => {
    if (!buildings || buildings.length === 0) return

    let map: LeafletMap | null = null
    let markers: LeafletCircle[] = []
    let tile: LeafletTileLayer | null = null
    let cancelled = false

    loadLeaflet().then((leaflet) => {
      if (cancelled || !ref.current) return
      
      const L = leaflet
      const center = averageCenter(buildings)
      map = L.map(ref.current!).setView(center, 10)
      
      tile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map!)

      markers = buildings.map((building: Building) => {
        const isSelected = selectedBuilding === building.cpe
        const r = getCircleRadius(building.area)
        
        const circle = L.circleMarker([building.lat, building.lon], {
          radius: r,
          color: isSelected ? '#ff6b35' : '#184c74',
          fillColor: isSelected ? '#ff6b35' : '#184c74',
          fillOpacity: isSelected ? 0.8 : 0.6,
          weight: isSelected ? 3 : 2,
        }) as LeafletCircle
        
        circle.addTo(map!)
        circle.on('click', () => {
          // Toggle building selection - if already selected, deselect; otherwise select
          setSelectedBuilding(selectedBuilding === building.cpe ? null : building.cpe)
        })
        
        circle.bindTooltip(
          `<div class="text-xs">
            <div class="font-semibold">${building.name}</div>
            <div class="text-gray-600">${building.cpe}</div>
            <div>${building.area?.toLocaleString() || 'N/A'} m²</div>
            <div>Annual: ${building.annualConsumption.toFixed(2)} kWh</div>
            <div class="text-gray-500 text-xs">${building.address}</div>
            <div class="text-blue-600 text-xs mt-1">Click to ${isSelected ? 'deselect' : 'select'}</div>
          </div>`,
          { permanent: false, sticky: true }
        )
        return circle
      })
    })

    return () => {
      cancelled = true
      markers.forEach((m) => m.remove())
      if (tile) tile.remove()
      if (map) map.remove()
    }
  }, [buildings, selectedBuilding, setSelectedBuilding])

  return (
    <div className="rounded-2xl border border-app surface">
      <div className="flex items-center justify-between px-4 py-3 border-b border-app">
        <h3 className="text-primary font-semibold">Buildings Map</h3>
        {loading && (
          <div className="text-sm text-muted">Loading buildings...</div>
        )}
        {error && (
          <div className="text-sm text-red-500">Error: {error}</div>
        )}
      </div>
      <div ref={ref} className="h-[420px] rounded-b-2xl" />
    </div>
  )
}
