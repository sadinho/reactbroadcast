export type MessageFilter = 'all' | 'scheduled' | 'sent'

type TimestampLike = { seconds?: number } | Date | null | undefined

type MessageLike = {
  status: string
  createdAt?: TimestampLike
}

const normalizeStatus = (status: string): Exclude<MessageFilter, 'all'> => (status === 'scheduled' ? 'scheduled' : 'sent')

const getTimestampValue = (value?: TimestampLike) => {
  if (!value) return 0
  if (typeof value === 'object' && 'seconds' in value && typeof value.seconds === 'number') return value.seconds
  if (value instanceof Date) return Math.floor(value.getTime() / 1000)
  return 0
}

const sortMessagesByCreatedAtDesc = <T extends MessageLike>(messages: T[]) =>
  [...messages].sort((left, right) => getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt))

const filterMessagesByStatus = <T extends MessageLike>(messages: T[], filter: MessageFilter) =>
  messages.filter((message) => filter === 'all' ? true : normalizeStatus(message.status) === filter)

const countMessagesByStatus = <T extends MessageLike>(messages: T[]) => ({
  sentCount: messages.filter((message) => normalizeStatus(message.status) === 'sent').length,
  scheduledCount: messages.filter((message) => normalizeStatus(message.status) === 'scheduled').length,
})

export {
  countMessagesByStatus,
  filterMessagesByStatus,
  getTimestampValue,
  normalizeStatus,
  sortMessagesByCreatedAtDesc,
}
