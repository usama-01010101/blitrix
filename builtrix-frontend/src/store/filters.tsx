import { createContext, useContext, useMemo, useState } from 'react'

type FiltersValue = {
  selectedYear: string | null
  setSelectedYear: (y: string | null) => void
  selectedBuilding: string | null
  setSelectedBuilding: (cpe: string | null) => void
  selectedMonth: string | null
  setSelectedMonth: (m: string | null) => void
  selectedDay: string | null
  setSelectedDay: (d: string | null) => void
}

const FiltersContext = createContext<FiltersValue | undefined>(undefined)

export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const value = useMemo(
    () => ({ selectedYear, setSelectedYear, selectedBuilding, setSelectedBuilding, selectedMonth, setSelectedMonth, selectedDay, setSelectedDay }),
    [selectedYear, selectedBuilding, selectedMonth, selectedDay]
  )
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>
}

export function useFilters(): FiltersValue {
  const ctx = useContext(FiltersContext)
  if (!ctx) throw new Error('useFilters must be used within FiltersProvider')
  return ctx
}

