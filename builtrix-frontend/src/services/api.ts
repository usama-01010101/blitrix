// API Service Layer for Backend Integration
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface Building {
  cpe: string
  lat: number
  lon: number
  name: string
  address: string
  area: number | null
  annualConsumption: number
}

export interface ConsumptionData {
  year: number
  month: number
  monthName?: string
  day?: number
  totalEnergy: number
  buildingCount: number
  cpe?: string
}

export interface FifteenMinuteData {
  timestamp: string
  hour: number
  minute: number
  totalEnergy: number
  buildingCount: number
  cpe?: string
}

export interface EnergySourceBreakdown {
  renewable: number
  nonrenewable: number
  hydropumpedstorage: number
  unknown: number
  breakdown: {
    renewable_biomass: number
    renewable_hydro: number
    renewable_solar: number
    renewable_wind: number
    renewable_geothermal: number
    renewable_otherrenewable: number
    nonrenewable_coal: number
    nonrenewable_gas: number
    nonrenewable_nuclear: number
    nonrenewable_oil: number
  }
}

export interface DashboardSummary {
  totalBuildings: number
  totalEnergyConsumption: number
  currentMonthConsumption: number
  averageDailyConsumption: number
}

export interface AuthResponse {
  success: boolean
  user?: {
    id: string
    email: string
  }
  token?: string
  error?: string
}

class ApiService {
  private baseUrl: string
  private token: string | null = null

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
    this.token = localStorage.getItem('auth_token')
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      }

      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      })

      if (!response.ok) {
        if (response.status === 401) {
          this.logout()
          throw new Error('Authentication required')
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  setToken(token: string) {
    this.token = token
    localStorage.setItem('auth_token', token)
  }

  logout() {
    this.token = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  // Authentication
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (response.success && response.data?.token) {
      this.setToken(response.data.token)
    }

    return response.data || response
  }

  // Buildings
  async getBuildings(params?: {
    page?: number
    limit?: number
    search?: string
  }): Promise<ApiResponse<{ buildings: Building[]; pagination: PaginationMeta }>> {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/buildings${queryString ? `?${queryString}` : ''}`
    
    return this.request<{ buildings: Building[]; pagination: PaginationMeta }>(endpoint)
  }

  // Years for filtering
  async getAvailableYears(): Promise<ApiResponse<{ years: number[] }>> {
    return this.request<{ years: number[] }>('/dashboard/years')
  }

  // Monthly consumption
  async getMonthlyConsumption(params?: {
    page?: number
    limit?: number
    year?: string
    building?: string
  }): Promise<ApiResponse<{ data: ConsumptionData[]; pagination: PaginationMeta }>> {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', params.page.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.year) searchParams.set('year', params.year)
    if (params?.building) searchParams.set('building', params.building)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/consumption/monthly${queryString ? `?${queryString}` : ''}`
    
    return this.request<{ data: ConsumptionData[]; pagination: PaginationMeta }>(endpoint)
  }

  // Daily consumption
  async getDailyConsumption(params: {
    year: string
    month: string
    page?: number
    limit?: number
    building?: string
  }): Promise<ApiResponse<{ data: ConsumptionData[]; pagination: PaginationMeta }>> {
    const searchParams = new URLSearchParams()
    searchParams.set('year', params.year)
    searchParams.set('month', params.month)
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())
    if (params.building) searchParams.set('building', params.building)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/consumption/daily?${queryString}`
    
    return this.request<{ data: ConsumptionData[]; pagination: PaginationMeta }>(endpoint)
  }

  // 15-minute consumption
  async getFifteenMinuteConsumption(params: {
    year: string
    month: string
    day: string
    limit?: number
    building?: string
    cursor?: string
  }): Promise<ApiResponse<{ data: FifteenMinuteData[]; hasMore: boolean; nextCursor?: string }>> {
    const searchParams = new URLSearchParams()
    searchParams.set('year', params.year)
    searchParams.set('month', params.month)
    searchParams.set('day', params.day)
    if (params.limit) searchParams.set('limit', params.limit.toString())
    if (params.building) searchParams.set('building', params.building)
    if (params.cursor) searchParams.set('cursor', params.cursor)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/consumption/fifteen-minute?${queryString}`
    
    return this.request<{ data: FifteenMinuteData[]; hasMore: boolean; nextCursor?: string }>(endpoint)
  }

  // Energy sources
  async getEnergySources(params?: {
    year?: string
    month?: string
    day?: string
  }): Promise<ApiResponse<{ data: EnergySourceBreakdown }>> {
    const searchParams = new URLSearchParams()
    if (params?.year) searchParams.set('year', params.year)
    if (params?.month) searchParams.set('month', params.month)
    if (params?.day) searchParams.set('day', params.day)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/energy-sources${queryString ? `?${queryString}` : ''}`
    
    return this.request<{ data: EnergySourceBreakdown }>(endpoint)
  }

  // Dashboard summary
  async getDashboardSummary(building?: string): Promise<ApiResponse<{ summary: DashboardSummary }>> {
    const searchParams = new URLSearchParams()
    if (building) searchParams.set('building', building)

    const queryString = searchParams.toString()
    const endpoint = `/dashboard/summary${queryString ? `?${queryString}` : ''}`
    
    return this.request<{ summary: DashboardSummary }>(endpoint)
  }
}

export const apiService = new ApiService()
