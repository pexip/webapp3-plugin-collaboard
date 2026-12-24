import type { Prompt } from '@pexip/plugin-api'
import { updateButton } from './button/button'
import { authenticated, logout } from './collaboard/auth'
import {
  createOneTimeToken,
  isSharing,
  stopSharingProject
} from './collaboard/projects'
import { sendStopSharingMessage } from './messages'
import { getPlugin } from './plugin'
import { closePopUp, PopUpId, PopUpOpts } from './popUps'
import { logger } from './logger'

let currentPrompt: Prompt | null = null

// Shared by all the callers, so they wait for the same removal instead of
// requesting it again
const removals = new WeakMap<Prompt, Promise<void>>()

const startRemoval = async (prompt: Prompt): Promise<void> => {
  try {
    await prompt.remove()
  } catch (e) {
    // Allow to retry if the user answers a prompt that couldn't be removed
    removals.delete(prompt)
    throw e
  } finally {
    if (currentPrompt === prompt) {
      currentPrompt = null
    }
  }
}

const removePrompt = async (prompt: Prompt): Promise<void> => {
  const removal = removals.get(prompt) ?? startRemoval(prompt)
  removals.set(prompt, removal)
  await removal
}

const removeCurrentPrompt = async (): Promise<void> => {
  if (currentPrompt !== null) {
    await removePrompt(currentPrompt)
  }
}

export const showSharedWhiteboardPrompt = async (
  invitationLink: string
): Promise<void> => {
  await removeCurrentPrompt()

  const plugin = getPlugin()

  let oneTimeTokenParam = ''
  try {
    const oneTimeToken = await createOneTimeToken()
    oneTimeTokenParam = `&oneTimeToken=${oneTimeToken}`
  } catch (e) {
    logger.error(e, 'Error creating one time token')
  }

  const prompt = await plugin.ui.addPrompt({
    title: 'Whiteboard Shared',
    description:
      'You have shared the whiteboard. Do you want to open the whiteboard in a new window?',
    prompt: {
      primaryAction: 'Open',
      secondaryAction: 'Cancel'
    },
    opensPopup: {
      id: PopUpId.Whiteboard,
      openParams: [
        invitationLink + oneTimeTokenParam,
        PopUpId.Whiteboard,
        PopUpOpts.Default
      ]
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async () => {
    await removePrompt(prompt)
  })
}

export const showReceivedInvitationPrompt = async (
  invitationLink: string
): Promise<void> => {
  await removeCurrentPrompt()

  const plugin = getPlugin()

  let oneTimeTokenParam = ''
  if (authenticated) {
    try {
      const oneTimeToken = await createOneTimeToken()
      oneTimeTokenParam = `&oneTimeToken=${oneTimeToken}`
    } catch (e) {
      logger.error(e, 'Error creating one time token')
    }
  }

  const prompt = await plugin.ui.addPrompt({
    title: 'Whiteboard Invitation',
    description:
      'You have received an invitation. Do you want to open the whiteboard in a new window?',
    prompt: {
      primaryAction: 'Open',
      secondaryAction: 'Cancel'
    },
    opensPopup: {
      id: PopUpId.Whiteboard,
      openParams: [
        invitationLink + oneTimeTokenParam,
        PopUpId.Whiteboard,
        PopUpOpts.Default
      ]
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async () => {
    await removePrompt(prompt)
  })
}

export const showStopSharingPrompt = async (): Promise<void> => {
  const primaryAction = 'Stop Sharing'

  await removeCurrentPrompt()

  const plugin = getPlugin()

  const prompt = await plugin.ui.addPrompt({
    title: 'Stop Sharing',
    description: 'Do you want to stop sharing the whiteboard?',
    prompt: {
      primaryAction,
      secondaryAction: 'Cancel'
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async (event) => {
    await removePrompt(prompt)
    if (event === primaryAction) {
      stopSharingProject()
      await sendStopSharingMessage()
      await updateButton()
      closePopUp(PopUpId.Whiteboard)
      await plugin.ui.showToast({ message: 'Whiteboard sharing stopped' })
    }
  })
}

export const showSharingStoppedPrompt = async (): Promise<void> => {
  await removeCurrentPrompt()

  const plugin = getPlugin()

  const prompt = await plugin.ui.addPrompt({
    title: 'Sharing Stopped',
    description: 'The whiteboard sharing has been stopped.',
    prompt: {
      primaryAction: 'OK'
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async () => {
    closePopUp(PopUpId.Whiteboard)
    await removePrompt(prompt)
  })
}

export const showAnotherUserSharingPrompt = async (
  callback: () => Promise<void>
): Promise<void> => {
  const primaryAction = 'Continue'

  await removeCurrentPrompt()

  const plugin = getPlugin()

  const prompt = await plugin.ui.addPrompt({
    title: 'Another user is sharing',
    description:
      'Another user is sharing a whiteboard. You can share your whiteboard, but the other user will stop sharing. Do you want to continue?',
    prompt: {
      primaryAction,
      secondaryAction: 'Cancel'
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async (input) => {
    await removePrompt(prompt)
    if (input === primaryAction) {
      await callback()
    }
  })
}

export const showLogoutPrompt = async (): Promise<void> => {
  const primaryAction = 'Log out'

  await removeCurrentPrompt()

  const plugin = getPlugin()

  const prompt = await plugin.ui.addPrompt({
    title: 'Log out',
    description:
      'Are you sure you want to log out from Collaboard? This will stop any shared whiteboards.',
    prompt: {
      primaryAction,
      secondaryAction: 'Cancel'
    }
  })
  currentPrompt = prompt

  prompt.onInput.add(async (event) => {
    await removePrompt(prompt)
    if (event === primaryAction) {
      await logout()
      if (isSharing) {
        stopSharingProject()
        await sendStopSharingMessage()
      }
      closePopUp(PopUpId.Whiteboard)
      closePopUp(PopUpId.ManageWhiteboards)
      await updateButton()
    }
  })
}

export const closeCurrentPrompt = async (): Promise<void> => {
  await removeCurrentPrompt()
}
