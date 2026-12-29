import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type InfinityParticipant,
  ParticipantActivities,
  type RoomParticipantActivity
} from '@pexip/plugin-api'
import { notifySharingActive } from './messages'
import { handleParticipantsActivities } from './participantsActivities'
import { showSharingStoppedPrompt } from './prompts'
import {
  getSharingParticipantUUID,
  setSharingParticipantUUID
} from './sharingParticipantUUID'

const projects = vi.hoisted(() => ({ isSharing: false }))

vi.mock('@pexip/plugin-api', () => ({
  ParticipantActivities: { Join: 0, Leave: 1, Update: 2 }
}))
vi.mock('./collaboard/projects', () => ({
  get isSharing() {
    return projects.isSharing
  }
}))
vi.mock('./button/button', () => ({ updateButton: vi.fn() }))
vi.mock('./forms', () => ({ closeCurrentForm: vi.fn() }))
vi.mock('./messages', () => ({ notifySharingActive: vi.fn() }))
vi.mock('./prompts', () => ({
  closeCurrentPrompt: vi.fn(),
  showSharingStoppedPrompt: vi.fn()
}))

const createActivity = (
  type: ParticipantActivities,
  uuid: string
): RoomParticipantActivity => ({
  roomId: 'main',
  activity: {
    type,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Only the uuid is needed
    participant: { uuid } as InfinityParticipant
  }
})

describe('handleParticipantsActivities', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    projects.isSharing = false
    setSharingParticipantUUID('')
  })

  it('notifies every participant that joins in the same batch while sharing', async () => {
    projects.isSharing = true

    await handleParticipantsActivities([
      createActivity(ParticipantActivities.Join, 'a'),
      createActivity(ParticipantActivities.Update, 'b'),
      createActivity(ParticipantActivities.Leave, 'c'),
      createActivity(ParticipantActivities.Join, 'd')
    ])

    expect(vi.mocked(notifySharingActive).mock.calls).toEqual([['a'], ['d']])
  })

  it('stops the sharing only when the sharing participant leaves', async () => {
    setSharingParticipantUUID('sharer')

    await handleParticipantsActivities([
      createActivity(ParticipantActivities.Update, 'sharer'),
      createActivity(ParticipantActivities.Leave, 'other')
    ])
    expect(getSharingParticipantUUID()).toBe('sharer')
    expect(showSharingStoppedPrompt).not.toHaveBeenCalled()

    await handleParticipantsActivities([
      createActivity(ParticipantActivities.Leave, 'other'),
      createActivity(ParticipantActivities.Leave, 'sharer')
    ])
    expect(getSharingParticipantUUID()).toBe('')
    expect(showSharingStoppedPrompt).toHaveBeenCalledOnce()
  })
})
