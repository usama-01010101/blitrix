import { useAuth } from '../auth/useAuth'
import MapWidget from '../components/widgets/MapWidget'
import EnergyBars from '../components/widgets/EnergyBars'
import EnergySourcePies from '../components/widgets/EnergySourcePies'
import EnergySourceBars from '../components/widgets/EnergySourceBars'
import DailyHeatmap from '../components/widgets/DailyHeatmap'
import GlobalFilters from '../components/controls/GlobalFilters'

export default function Dashboard() {
  useAuth()
  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-primary">Dashboard</h1>
      </div>

      <GlobalFilters />

      <MapWidget />

      <EnergyBars />

      <EnergySourcePies />

      <EnergySourceBars />

      <DailyHeatmap />
    </div>
  )
}

