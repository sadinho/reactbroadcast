import { useState } from 'react'
import { auth } from '../firebase'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { Box, Button, TextField, Paper, Typography, Container, CssBaseline, AppBar, Toolbar } from '@mui/material'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setLoading(true)
    setError('')
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">React Broadcast</Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <Paper sx={{ p: 4, width: '100%', borderRadius: 2, boxShadow: 3 }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, textAlign: 'center', color: '#1976d2', letterSpacing: '0.3px' }}>
              {isRegister ? 'Criar Conta' : 'Entrar'}
            </Typography>

            <Box display="flex" flexDirection="column" gap={2}>
              <TextField 
                fullWidth 
                label="Email" 
                type="email"
                placeholder="seu@email.com"
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                variant="outlined"
              />
              
              <TextField 
                fullWidth 
                label="Senha" 
                type="password"
                placeholder="••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                variant="outlined"
              />

              {error && (
                <Typography sx={{ color: '#d32f2f', bgcolor: '#ffebee', p: 1.5, borderRadius: 1 }}>
                  ⚠️ {error}
                </Typography>
              )}

              <Button 
                variant="contained" 
                size="large"
                onClick={submit}
                disabled={loading || !email || !password}
                sx={{ py: 1.5, fontWeight: 600, transition: 'all 0.3s ease', '&:hover:not(:disabled)': { transform: 'translateY(-2px)', boxShadow: 3 }, '&:active': { transform: 'translateY(0px)' } }}>
                {loading ? 'Aguardando...' : (isRegister ? 'Registrar' : 'Entrar')}
              </Button>

              <Button 
                variant="text" 
                onClick={() => {
                  setIsRegister((s) => !s)
                  setError('')
                }}
                sx={{ color: '#1976d2', fontWeight: 500, transition: 'all 0.2s ease', '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.1)', transform: 'scale(1.02)' } }}>
                {isRegister ? 'Já tem conta? Faça login' : 'Não tem conta? Registre-se'}
              </Button>
            </Box>

            <Typography variant="caption" sx={{ display: 'block', mt: 3, textAlign: 'center', color: '#999' }}>
               Use qualquer email e senha para criar sua conta
            </Typography>
          </Paper>
        </Box>
      </Container>
    </>
  )
}
