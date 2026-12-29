import { registerPlugin } from '@pexip/plugin-api'
import { setPlugin } from './plugin'
import { handleApplicationMessages } from './messages'
import { handleParticipantsActivities } from './participantsActivities'
import { PopUpId } from './popUps'
import { createButton, updateButton } from './button/button'
import { stopSharingProject } from './collaboard/projects'
import { logger } from './logger'
import { handleRefreshToken } from './collaboard/auth'
import { closeCurrentPrompt } from './prompts'
import { closeCurrentForm } from './forms'
import { setCurrentInvitation } from './currentInvitation'
import { setSharingParticipantUUID } from './sharingParticipantUUID'
import { setMe } from './me'

const {
  VITE_PLUGIN_NAME: pluginName,
  VITE_PLUGIN_VERSION: pluginVersion,
  VITE_GIT_HASH: gitHash,
  VITE_BUILD_DATE: buildDate
} = import.meta.env

const [majorVersion] = pluginVersion.split('.')
const version = Number(majorVersion)

logger.info(
  `Webapp3 plugin ${pluginName} v${pluginVersion} (${gitHash}, ${buildDate})`
)

const plugin = await registerPlugin({
  id: pluginName,
  version
})

setPlugin(plugin)

await handleRefreshToken()

await createButton()

// Decide if we should display or not the popup
window.plugin.popupManager.add(PopUpId.Whiteboard, (input) => {
  if (input.action === 'Cancel') {
    return false
  }
  return true
})

plugin.events.applicationMessage.add(handleApplicationMessages)

plugin.events.me.add((event) => {
  setMe(event.participant)
})

plugin.events.connected.add(async () => {
  setCurrentInvitation('')
  setSharingParticipantUUID('')
  stopSharingProject()
  await updateButton()
})

plugin.events.participantsActivities.add(handleParticipantsActivities)

plugin.events.disconnected.add(async () => {
  await closeCurrentPrompt()
  await closeCurrentForm()
})
