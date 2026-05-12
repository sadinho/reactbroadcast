import { useEffect, useState } from 'react'
import { Box, CssBaseline, AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, ListItemButton, ListItemText } from '@mui/material'
import { signOut } from 'firebase/auth'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import Auth from './components/Auth'
import Connections from './components/Connections'
import Contacts from './components/Contacts'
import Messages from './components/Messages'

export default function App() {
  const [userUid, setUserUid] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<'connections' | 'contacts' | 'messages'>('connections')
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUserUid(u ? u.uid : null)
    })
    return () => unsub()
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    setUserUid(null)
  }

  if (!userUid) return <Auth />

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6">Broadcast</Typography>
      </Box>
      <List>
        <ListItem disablePadding>
          <ListItemButton
            selected={activeSection === 'connections'}
            onClick={() => {
              setActiveSection('connections')
              setDrawerOpen(false)
            }}>
            <ListItemText primary="Conexões" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton
            selected={activeSection === 'contacts'}
            onClick={() => {
              setActiveSection('contacts')
              setDrawerOpen(false)
            }}>
            <ListItemText primary="Contatos" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton
            selected={activeSection === 'messages'}
            onClick={() => {
              setActiveSection('messages')
              setDrawerOpen(false)
            }}>
            <ListItemText primary="Mensagens" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding sx={{ mt: 4 }}>
          <ListItemButton onClick={handleLogout} sx={{ transition: 'all 0.2s ease', '&:hover': { bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f' } }}>
            <ListItemText primary="Sair" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  )

  return (
    <>
      <CssBaseline />
      <AppBar position="sticky" sx={{ transition: 'all 0.3s ease' }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: '0.5px' }}>React Broadcast</Typography>
          <Button color="inherit" onClick={handleLogout} sx={{ transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.05)', opacity: 0.8 } }}>Sair</Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {drawer}
        </Drawer>

        <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%' }}>
          <Button onClick={() => setDrawerOpen(true)} sx={{ m: 2 }}>☰ Menu</Button>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          {drawer}
        </Box>

        <Box sx={{ flexGrow: 1, p: 3, bgcolor: '#f5f5f5', overflowY: 'auto' }}>
          {activeSection === 'connections' && <Connections userUid={userUid} />}
          {activeSection === 'contacts' && <Contacts userUid={userUid} />}
          {activeSection === 'messages' && <Messages userUid={userUid} />}
        </Box>
      </Box>
    </>
  )
}
