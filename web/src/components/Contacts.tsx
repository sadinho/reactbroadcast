import { useEffect, useState } from 'react'
import { collection, addDoc, query, where, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { Box, Button, Card, CardContent, TextField, IconButton, Typography, Paper } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import PhoneIcon from '@mui/icons-material/Phone'

type Contact = { id: string; name: string; phone: string }

export default function Contacts({ userUid }: { userUid: string }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [editing, setEditing] = useState<string | null>(null)

  useEffect(() => {
    const q = query(collection(db, 'contacts'), where('clientId', '==', userUid))
    const unsub = onSnapshot(q, (snap) => {
      setContacts(snap.docs.map((d) => ({ id: d.id, name: d.data().name, phone: d.data().phone })))
    })
    return () => unsub()
  }, [userUid])

  const add = async () => {
    if (!name || !phone) return
    if (editing) {
      await updateDoc(doc(db, 'contacts', editing), { name, phone })
      setEditing(null)
    } else {
      await addDoc(collection(db, 'contacts'), { name, phone, clientId: userUid })
    }
    setName('')
    setPhone('')
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'contacts', id))
  }

  const startEdit = (c: Contact) => {
    setEditing(c.id)
    setName(c.name)
    setPhone(c.phone)
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, color: '#333', letterSpacing: '0.3px', transition: 'all 0.3s ease' }}>Contatos</Typography>

      <Card sx={{ mb: 3, transition: 'all 0.3s ease', '&:hover': { boxShadow: 3 } }}>
        <CardContent>
          <Box display="flex" gap={2} flexDirection={{ xs: 'column', md: 'row' }}>
            <TextField 
              fullWidth 
              label="Nome" 
              placeholder="Ex: João Silva"
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              variant="outlined"
              size="small"
            />
            <TextField 
              fullWidth 
              label="Telefone" 
              placeholder="Ex: (11) 98765-4321"
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              variant="outlined"
              size="small"
            />
            <Button 
              variant="contained" 
              onClick={add}
              sx={{ height: '40px', minWidth: '120px', transition: 'all 0.3s ease', '&:hover': { transform: 'translateY(-2px)', boxShadow: 2 }, '&:active': { transform: 'translateY(0px)' } }}>
              {editing ? 'Salvar' : 'Adicionar'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {contacts.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Typography color="textSecondary">Nenhum contato criado ainda</Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 2 }}>
          {contacts.map((c) => (
            <Card key={c.id} sx={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1, color: '#1976d2' }}>{c.name}</Typography>
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 2, color: '#666' }}>
                  <PhoneIcon fontSize="small" />
                  <Typography variant="body2">{c.phone}</Typography>
                </Box>
                <Box display="flex" gap={1} justifyContent="flex-end">
                  <IconButton size="small" onClick={() => startEdit(c)} color="primary" sx={{ transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: 'rgba(25, 118, 210, 0.1)' } }}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => remove(c.id)} color="error" sx={{ transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: 'rgba(211, 47, 47, 0.1)' } }}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  )
}
