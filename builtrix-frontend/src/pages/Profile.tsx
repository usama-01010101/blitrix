import Avatar from '../components/ui/Avatar'
import { useAuth } from '../auth/useAuth'
import { FIRST_NAME, LAST_NAME, getDisplayName } from '../data/profile'

export default function Profile() {
  const { user } = useAuth()

  const firstName = FIRST_NAME
  const lastName = LAST_NAME
  const email = user?.email || 'demo@builtrix.com'
  const displayName = getDisplayName()

  return (
    <div className="pr-4 pl-4 pt-2 md:pr-6 md:pl-6 md:pt-4">
      <div className="flex items-center mb-8">
        <h1 className="text-xl font-semibold text-primary">User Profile</h1>
      </div>

      <div className="grid md:grid-cols-[200px_1fr] gap-8">
        <div className="flex items-start justify-center md:justify-start">
          <Avatar name={displayName} size={96} />
        </div>
        <div className="space-y-6">
          <div>
            <label className="form-label">First Name</label>
            <div className="input-base">{firstName}</div>
          </div>
          <div>
            <label className="form-label">Last Name</label>
            <div className="input-base">{lastName}</div>
          </div>
          <div>
            <label className="form-label">Email</label>
            <div className="input-base">{email}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

