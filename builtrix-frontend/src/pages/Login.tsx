import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useAuth } from '../auth/useAuth'
import AuthShell from '../components/layout/AuthShell'
import InputField from '../components/ui/InputField'
import Button from '../components/ui/Button'

type LocationState = { from?: { pathname?: string } }

const loginSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Email is required'),
  password: Yup.string()
    .min(8, 'Must be at least 8 characters')
    .required('Password is required'),
  remember: Yup.boolean().optional(),
})

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState) || {}
  const [submitError, setSubmitError] = useState<string | null>(null)

  return (
    <AuthShell>
      <div className="w-full max-w-lg mx-auto bg-[#1f232a] border border-slate-700/40 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-center mb-6">
          <h2 className="text-3xl font-semibold text-white text-center">Sign in</h2>
        </div>
        <Formik
          initialValues={{ email: '', password: '', remember: true }}
          validationSchema={loginSchema}
          onSubmit={async (values, { setSubmitting }) => {
            setSubmitError(null)
            try {
              await login(values.email, values.password)
              const redirectTo = state.from?.pathname || '/'
              navigate(redirectTo, { replace: true })
            } catch (err) {
              const message = err instanceof Error ? err.message : 'Login failed'
              setSubmitError(message)
            } finally {
              setSubmitting(false)
            }
          }}
        >
          {({ isSubmitting, values, setFieldValue }) => (
            <Form className="space-y-6">
              <InputField label="Company Email *" name="email" type="email" placeholder="Your company email" />
              <InputField label="Password" name="password" type="password" placeholder="Password123!" />

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={values.remember}
                    onChange={(e) => setFieldValue('remember', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-transparent"
                  />
                  Remember me
                </label>
                <span className="text-xs text-slate-400">Use demo@builtrix.com / Password123!</span>
              </div>

              {submitError && (
                <div className="text-sm text-red-400">{submitError}</div>
              )}

              <Button type="submit" isLoading={isSubmitting}>Sign in</Button>
            </Form>
          )}
        </Formik>
      </div>
    </AuthShell>
  )
}

