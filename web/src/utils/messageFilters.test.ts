import {
  countMessagesByStatus,
  filterMessagesByStatus,
  getTimestampValue,
  normalizeStatus,
  sortMessagesByCreatedAtDesc,
} from './messageFilters'

describe('messageFilters', () => {
  const messages = [
    { status: 'sent', createdAt: { seconds: 100 } },
    { status: 'scheduled', createdAt: { seconds: 300 } },
    { status: 'delivered', createdAt: { seconds: 200 } },
  ]

  it('normalizes non-scheduled statuses as sent', () => {
    expect(normalizeStatus('scheduled')).toBe('scheduled')
    expect(normalizeStatus('anything-else')).toBe('sent')
  })

  it('filters messages by status', () => {
    expect(filterMessagesByStatus(messages, 'all')).toHaveLength(3)
    expect(filterMessagesByStatus(messages, 'sent')).toHaveLength(2)
    expect(filterMessagesByStatus(messages, 'scheduled')).toHaveLength(1)
  })

  it('counts messages by status', () => {
    expect(countMessagesByStatus(messages)).toEqual({
      sentCount: 2,
      scheduledCount: 1,
    })
  })

  it('sorts messages by createdAt descending', () => {
    const sorted = sortMessagesByCreatedAtDesc(messages)
    expect(sorted.map((message) => message.createdAt?.seconds)).toEqual([300, 200, 100])
  })

  it('reads timestamps from Date values too', () => {
    const date = new Date('2026-05-12T10:00:00Z')
    expect(getTimestampValue(date)).toBe(Math.floor(date.getTime() / 1000))
  })
})
