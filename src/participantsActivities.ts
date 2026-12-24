import {
  type InfinityParticipant,
  ParticipantActivities,
  type RoomParticipantActivity
} from '@pexip/plugin-api'
import { updateButton } from './button/button'
import { isSharing } from './collaboard/projects'
import { setCurrentInvitation } from './currentInvitation'
import { closeCurrentForm } from './forms'
import { logger } from './logger'
import { notifySharingActive } from './messages'
import { closeCurrentPrompt, showSharingStoppedPrompt } from './prompts'
import {
  getSharingParticipantUUID,
  setSharingParticipantUUID
} from './sharingParticipantUUID'

const handleParticipantJoined = (participant: InfinityParticipant): void => {
  logger.info(participant, 'Participant joined')
  if (isSharing) {
    notifySharingActive(participant.uuid)
  }
}

const handleParticipantLeft = async (
  participant: InfinityParticipant
): Promise<void> => {
  if (!isSharing && participant.uuid === getSharingParticipantUUID()) {
    setCurrentInvitation('')
    setSharingParticipantUUID('')
    await closeCurrentPrompt()
    await closeCurrentForm()
    await updateButton()
    await showSharingStoppedPrompt()
  }
}

export const handleParticipantsActivities = async (
  roomActivities: RoomParticipantActivity[]
): Promise<void> => {
  await Promise.all(
    roomActivities.map(async ({ activity }) => {
      if (activity.type === ParticipantActivities.Join) {
        handleParticipantJoined(activity.participant)
      } else if (activity.type === ParticipantActivities.Leave) {
        await handleParticipantLeft(activity.participant)
      }
    })
  )
}
