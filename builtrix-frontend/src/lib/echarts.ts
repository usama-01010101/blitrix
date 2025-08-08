export type ECharts = any

export async function loadECharts(): Promise<ECharts> {
  const w = window as unknown as { echarts?: ECharts }
  if (!w.echarts) {
    if (!document.getElementById('echarts-js')) {
      const script = document.createElement('script')
      script.id = 'echarts-js'
      script.src = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js'
      script.async = true
      document.body.appendChild(script)
    }
    // Poll until available (max ~5s)
    let attempts = 0
    await new Promise<void>((resolve, reject) => {
      const timer = setInterval(() => {
        attempts += 1
        if ((window as any).echarts) {
          clearInterval(timer)
          resolve()
        } else if (attempts > 100) {
          clearInterval(timer)
          reject(new Error('ECharts failed to load'))
        }
      }, 50)
    })
  }
  return (window as unknown as { echarts: ECharts }).echarts
}

