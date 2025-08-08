import type { ReactNode } from 'react'

type AuthShellProps = {
  children: ReactNode
}

export default function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-app">
      <div className="w-full h-full grid grid-cols-1 md:grid-cols-2">
        <div className="hidden md:flex h-full flex-col justify-center gap-6 px-12 md:px-16 border-r border-slate-700/40 bg-app/60">
          <div className="flex items-center justify-center">
            <img src="/src/assets/logo.png" alt="Builtrix logo" className="h-16 w-auto" />
          </div>
          <h2 className="text-3xl font-semibold text-white">Welcome back</h2>
          <p className="text-slate-300 text-sm leading-6">
            Sign in to access your dashboard. Use the provided company credentials.
          </p>
        </div>
        <div className="flex h-full items-center justify-end pl-6 pr-6 md:pl-12 md:pr-16">
          {children}
        </div>
      </div>
    </div>
  )
}