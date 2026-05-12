import { useEffect, useMemo, useState } from 'react'
import { collection, addDoc, query, where, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { Box, Button, Card, CardContent, TextField, IconButton, Typography, Paper, Chip, ToggleButton, ToggleButtonGroup, Checkbox, FormControlLabel } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import ScheduleIcon from '@mui/icons-material/Schedule'
import {
  countMessagesByStatus,
  filterMessagesByStatus,
  getTimestampValue,
  normalizeStatus,
  sortMessagesByCreatedAtDesc,
  type MessageFilter,
} from '../utils/messageFilters'

type Message = { id: string; text: string; to: string[]; scheduledAt?: any; status: string; createdAt?: any }
type Contact = { id: string; name: string; phone: string }

export default function Messages({ userUid }: { userUid: string }) {
  const [text, setText] = useState('')
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [scheduledAt, setScheduledAt] = useState<string>('')
  const [filter, setFilter] = useState<MessageFilter>('all')
  const [messages, setMessages] = useState<Message[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [editing, setEditing] = useState<string | null>(null)

  useEffect(() => {
    const q = query(collection(db, 'messages'), where('clientId', '==', userUid))
    const unsub = onSnapshot(q, (snap) => {
      const nextMessages = sortMessagesByCreatedAtDesc(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))
      )
      setMessages(nextMessages)
    })

    const contactsQuery = query(collection(db, 'contacts'), where('clientId', '==', userUid))
    const unsubContacts = onSnapshot(contactsQuery, (snap) => {
      setContacts(snap.docs.map((d) => ({ id: d.id, name: d.data().name, phone: d.data().phone })))
    })

    return () => {
      unsub()
      unsubContacts()
    }
  }, [userUid])

  const send = async () => {
    if (!text || selectedContacts.length === 0) return
    const payload: any = {
      text,
      to: selectedContacts,
      clientId: userUid,
      status: scheduledAt ? 'scheduled' : 'sent',
      createdAt: new Date(),
      fake: true,
    }
    if (scheduledAt) payload.scheduledAt = new Date(scheduledAt)
    if (editing) {
      await updateDoc(doc(db, 'messages', editing), payload)
      setEditing(null)
    } else {
      await addDoc(collection(db, 'messages'), payload)
    }
    setText('')
    setSelectedContacts([])
    setScheduledAt('')
  }

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'messages', id))
  }

  const startEdit = (m: Message) => {
    setEditing(m.id)
    setText(m.text)
    setSelectedContacts(m.to)
    setScheduledAt(m.scheduledAt ? new Date(m.scheduledAt.seconds * 1000).toISOString().slice(0,16) : '')
  }

  const filtered = useMemo(
    () => filterMessagesByStatus(messages, filter),
    [messages, filter]
  )

  const { sentCount, scheduledCount } = countMessagesByStatus(messages)

  const getStatusBadge = (status: string) => {
    if (status === 'sent') return { label: 'Enviada', color: 'success' }
    return { label: 'Agendada', color: 'warning' }
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, color: '#333', letterSpacing: '0.3px', transition: 'all 0.3s ease' }}>Mensagens</Typography>

      <Card sx={{ mb: 3, transition: 'all 0.3s ease', '&:hover': { boxShadow: 3 } }}>
        <CardContent>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField 
              fullWidth 
              label="Mensagem" 
              placeholder="Digite sua mensagem..."
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              multiline
              rows={3}
              variant="outlined"
            />
            
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Selecione os contatos para a simulação
              </Typography>

              {contacts.length === 0 ? (
                <Paper sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Nenhum contato disponível para seleção.
                  </Typography>
                </Paper>
              ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1 }}>
                  {contacts.map((contact) => {
                    const checked = selectedContacts.includes(contact.id)
                    return (
                      <Paper
                        key={contact.id}
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderColor: checked ? 'primary.main' : 'divider',
                          bgcolor: checked ? 'rgba(25,118,210,0.06)' : 'background.paper',
                          transition: 'all 0.2s ease',
                          '&:hover': { boxShadow: 2, transform: 'translateY(-1px)' },
                        }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={checked}
                              onChange={() => {
                                setSelectedContacts((current) =>
                                  checked
                                    ? current.filter((contactId) => contactId !== contact.id)
                                    : [...current, contact.id]
                                )
                              }}
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {contact.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {contact.phone}
                              </Typography>
                            </Box>
                          }
                        />
                      </Paper>
                    )
                  })}
                </Box>
              )}

              {selectedContacts.length > 0 && (
                <Box display="flex" gap={1} flexWrap="wrap" mt={2}>
                  {selectedContacts.map((id) => {
                    const contact = contacts.find((item) => item.id === id)
                    return (
                      <Chip
                        key={id}
                        label={contact ? contact.name : id}
                        size="small"
                        onDelete={() => setSelectedContacts(selectedContacts.filter((contactId) => contactId !== id))}
                      />
                    )
                  })}
                </Box>
              )}
            </Box>
            
            <TextField 
              fullWidth 
              label="Agendar simulação (opcional)" 
              type="datetime-local" 
              value={scheduledAt} 
              onChange={(e) => setScheduledAt(e.target.value)} 
              variant="outlined"
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            
            <Box display="flex" flexDirection="column" gap={1.5}>
              <Button 
                variant="contained" 
                onClick={send}
                fullWidth
                sx={{
                  minHeight: '40px',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: 2 },
                  '&:active': { transform: 'translateY(0px)' },
                }}>
                {editing ? 'Salvar simulação' : (scheduledAt ? 'Agendar simulação' : 'Simular envio')}
              </Button>

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  display: 'flex',
                  flexDirection: { xs: 'column', lg: 'row' },
                  alignItems: { xs: 'stretch', lg: 'center' },
                  gap: 2,
                  bgcolor: 'linear-gradient(180deg, #fbfdff 0%, #f6f9ff 100%)',
                  borderColor: 'rgba(25, 118, 210, 0.12)',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
                }}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                    Filtros de mensagens
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    Mostre apenas o que importa: tudo, enviadas ou agendadas.
                  </Typography>
                </Box>

                <ToggleButtonGroup
                  value={filter}
                  exclusive
                  onChange={(_, nextFilter: MessageFilter | null) => nextFilter && setFilter(nextFilter)}
                  size="small"
                  aria-label="Filtro de mensagens"
                  sx={{
                    flexWrap: 'wrap',
                    gap: 1,
                    '& .MuiToggleButton-root': {
                      minWidth: { xs: '100%', sm: 120 },
                      border: '1px solid rgba(25, 118, 210, 0.18)',
                      borderRadius: '999px !important',
                      px: 2,
                      py: 1,
                      minHeight: 40,
                      textTransform: 'none',
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                      color: 'text.secondary',
                      bgcolor: 'white',
                      transition: 'all 0.2s ease',
                      boxShadow: 'none',
                      '&:hover': {
                        bgcolor: 'rgba(25, 118, 210, 0.06)',
                        transform: 'translateY(-1px)',
                      },
                      '&.Mui-selected': {
                        color: 'white',
                        bgcolor: 'primary.main',
                        borderColor: 'primary.main',
                        boxShadow: '0 8px 18px rgba(25, 118, 210, 0.25)',
                        '&:hover': {
                          bgcolor: 'primary.dark',
                        },
                      },
                    },
                  }}>
                  <ToggleButton value="all">Todas</ToggleButton>
                  <ToggleButton value="sent">Enviadas</ToggleButton>
                  <ToggleButton value="scheduled">Agendadas</ToggleButton>
                </ToggleButtonGroup>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', ml: { xs: 0, lg: 'auto' } }}>
                  <Chip label={`${sentCount} enviadas`} color={filter === 'sent' ? 'success' : 'default'} variant={filter === 'sent' ? 'filled' : 'outlined'} size="small" />
                  <Chip label={`${scheduledCount} agendadas`} color={filter === 'scheduled' ? 'warning' : 'default'} variant={filter === 'scheduled' ? 'filled' : 'outlined'} size="small" />
                </Box>
              </Paper>
            </Box>

            <Typography variant="body2" color="text.secondary">
              Envio apenas simulado. Filtro ativo: {filter === 'all' ? 'Todas as mensagens' : filter === 'sent' ? 'Mensagens enviadas' : 'Mensagens agendadas'}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Typography color="textSecondary">Nenhuma mensagem neste filtro</Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr' }, gap: 2 }}>
          {filtered.map((m) => {
            const badge = getStatusBadge(m.status)
            return (
              <Card key={m.id} sx={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box>
                      <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>{m.text}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        Para: {Array.isArray(m.to) ? m.to.map((contactId) => contacts.find((contact) => contact.id === contactId)?.name ?? contactId).join(', ') : ''}
                      </Typography>
                    </Box>
                    <Chip label={badge.label} color={badge.color as any} size="small" />
                  </Box>
                  {m.scheduledAt && (
                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                      <ScheduleIcon fontSize="small" />
                        Agendada para: {new Date(getTimestampValue(m.scheduledAt) * 1000).toLocaleString('pt-BR')}
                    </Typography>
                  )}
                  <Box display="flex" gap={1} justifyContent="flex-end">
                    <IconButton size="small" onClick={() => startEdit(m as any)} color="primary" sx={{ transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: 'rgba(25, 118, 210, 0.1)' } }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => remove(m.id)} color="error" sx={{ transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.1)', bgcolor: 'rgba(211, 47, 47, 0.1)' } }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}
    </Box>
  )
}
