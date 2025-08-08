import { useFilters } from '../../store/filters'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'

export default function GlobalFilters() {
  const { selectedYear, setSelectedYear, selectedBuilding, setSelectedBuilding } = useFilters()
  
  // Fetch available years from API
  const { data: yearsResponse, loading: yearsLoading } = useApi(
    () => apiService.getAvailableYears(),
    { immediate: true }
  )

  // Fetch available buildings from API
  const { data: buildingsResponse, loading: buildingsLoading } = useApi(
    () => apiService.getBuildings({ limit: 1000 }),
    { immediate: true }
  )

  const yearOptions = yearsResponse?.years || []
  const buildingOptions = buildingsResponse?.buildings || []

  return (
    <div className="rounded-2xl border border-app surface p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-primary font-semibold">Global Filters</h3>
        {(yearsLoading || buildingsLoading) && (
          <div className="text-xs text-muted">Loading filters...</div>
        )}
      </div>
      
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[120px]">
          <label className="block text-sm font-medium text-primary mb-1">Year</label>
          <select 
            className="w-full px-3 py-2 border border-app rounded-lg bg-surface text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={selectedYear ?? ''} 
            onChange={(e) => setSelectedYear(e.target.value || null)}
            disabled={yearsLoading}
          >
            <option value="">All Years</option>
            {yearOptions.map((year) => (
              <option key={year} value={year.toString()}>{year}</option>
            ))}
          </select>
        </div>

        <div className="min-w-[160px]">
          <label className="block text-sm font-medium text-primary mb-1">Building</label>
          <select 
            className="w-full px-3 py-2 border border-app rounded-lg bg-surface text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={selectedBuilding ?? ''} 
            onChange={(e) => setSelectedBuilding(e.target.value || null)}
            disabled={buildingsLoading}
          >
            <option value="">All Buildings</option>
            {buildingOptions.map((building) => (
              <option key={building.cpe} value={building.cpe}>
                {building.name} ({building.cpe})
              </option>
            ))}
          </select>
        </div>

        {(selectedYear || selectedBuilding) && (
          <div>
            <button
              onClick={() => {
                setSelectedYear(null)
                setSelectedBuilding(null)
              }}
              className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {(selectedYear || selectedBuilding) && (
        <div className="mt-3 pt-3 border-t border-app">
          <div className="text-xs text-muted">
            Active filters: {selectedYear && `Year: ${selectedYear}`}
            {selectedYear && selectedBuilding && ', '}
            {selectedBuilding && `Building: ${buildingOptions.find(b => b.cpe === selectedBuilding)?.name || selectedBuilding}`}
          </div>
        </div>
      )}
    </div>
  )
}
