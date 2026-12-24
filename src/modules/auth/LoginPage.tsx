import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import loginImage from '../../assets/login-illustration.svg'
import { Button, Form, Input } from '../../components'
import { useAuthStore } from '../../store/auth.store'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [isForgot, setIsForgot] = useState(false)
  const [resetRequested, setResetRequested] = useState(false)

  function handleLogin() {
    setLoginError('')
    login(email, password)
      .then(() => navigate('/dashboard'))
      .catch((err: Error) => setLoginError(err.message))
  }

  function backToLogin() {
    setIsForgot(false)
    setResetRequested(false)
  }

  function handleForgotPassword() {
    // TODO: call the password reset API here once the backend has one
    setResetRequested(true)
  }

  return (
    // Two columns on large screens, only the form on phones.
    // Both columns are transparent, so one background shows behind the whole page.
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        background: 'linear-gradient(135deg, #dbeafe, #ffffff 70%)',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          p: 4,
        }}
      >
        <Box component="img" src={loginImage} alt="" sx={{ width: '100%', maxWidth: 480 }} />
        <Typography variant="h4" color="primary" sx={{ mt: 2, mb: 1 }}>
          Cognodia Billing
        </Typography>
        <Typography color="text.secondary">
          Manage your institutions and billing in one simple place.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
        {/* Glass card around the login fields */}
        <Paper
          sx={{
            width: '100%',
            maxWidth: 420,
            p: { xs: 3, sm: 5 },
            bgcolor: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 20px 50px rgba(37, 99, 235, 0.15)',
          }}
        >
          <Typography variant="h4" component="h1" sx={{ mb: 1 }}>
            {isForgot ? 'Forgot password' : 'Welcome back'}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            {isForgot ? 'Enter your email to reset your password' : 'Sign in to your account to continue'}
          </Typography>

          {isForgot ? (
            <>
              {resetRequested && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  Password reset is not available yet. Please contact your administrator.
                </Alert>
              )}

              <Form onSubmit={handleForgotPassword} submitLabel="Reset password" fullWidthButton>
                <Input
                  label="Email"
                  type="email"
                  size="medium"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form>
            </>
          ) : (
            <>
              {loginError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {loginError}
                </Alert>
              )}

              <Form onSubmit={handleLogin} submitLabel="Sign in" fullWidthButton>
                <Input
                  label="Email"
                  type="email"
                  size="medium"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  size="medium"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Form>
            </>
          )}

          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Button variant="text" onClick={isForgot ? backToLogin : () => setIsForgot(true)}>
              {isForgot ? 'Back to sign in' : 'Forgot password?'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  )
}

export default LoginPage
