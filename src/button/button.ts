import {
  createWhiteboardIcon,
  openWhiteboardIcon,
  openWindowIcon,
  logoutIcon,
  loginIcon,
  collaboardIcon,
  stopSharingIcon,
  manageWhiteboardsIcon
} from './icons'
import type {
  Button,
  GroupButtonPayload,
  ToolbarButtonPayload
} from '@pexip/plugin-api'
import { createOneTimeToken, isSharing } from '../collaboard/projects'
import { getPlugin } from '../plugin'
import {
  authenticated,
  checkAuthenticated,
  getAuthUrl
} from '../collaboard/auth'
import {
  showAnotherUserSharingPrompt,
  showLogoutPrompt,
  showStopSharingPrompt
} from '../prompts'
import { showOpenWhiteboardForm, showCreateWhiteboardForm } from '../forms'
import { focusPopUp, PopUpId, PopUpOpts } from '../popUps'
import { config } from '../config'
import { logger } from '../logger'
import { getCurrentInvitation } from '../currentInvitation'

export enum ButtonGroupId {
  Login = 'login',
  CreateWhiteboard = 'create-whiteboard',
  OpenWhiteboard = 'open-whiteboard',
  ManageWhiteboards = 'manage-whiteboards',
  OpenWindow = 'open-window',
  StopSharing = 'stop-sharing',
  Logout = 'logout'
}

let button: Button<'toolbar'> | null = null

const baseButtonPayload: ToolbarButtonPayload = {
  position: 'toolbar',
  icon: {
    custom: collaboardIcon
  },
  tooltip: 'Collaboard'
}

const webappUrl: string = config.webappUrl

export const createButton = async (): Promise<void> => {
  const plugin = getPlugin()

  button = await plugin.ui.addButton(baseButtonPayload)

  button.onClick.add(handleButtonClick)
  await checkAuthenticated()
  await updateButton()
}

export const updateButton = async (): Promise<void> => {
  button
    ?.update({
      group: await getButtonGroup(),
      isActive: getCurrentInvitation() !== '',
      ...baseButtonPayload
    })
    .catch((e: unknown) => {
      logger.error(e)
    })
}

const getButtonGroup = async (): Promise<GroupButtonPayload[]> => {
  const group: GroupButtonPayload[] = []

  if (getCurrentInvitation() !== '') {
    let oneTimeTokenParam = ''

    try {
      const oneTimeToken = await createOneTimeToken()
      oneTimeTokenParam = `&oneTimeToken=${oneTimeToken}`
    } catch (e) {
      logger.error(e, 'Error creating one time token')
    }

    group.push({
      id: ButtonGroupId.OpenWindow,
      icon: {
        custom: openWindowIcon
      },
      tooltip: 'Open shared whiteboard',
      opensPopup: {
        id: PopUpId.Whiteboard,
        openParams: [
          getCurrentInvitation() + oneTimeTokenParam,
          PopUpId.Whiteboard,
          PopUpOpts.Default
        ]
      }
    })

    if (isSharing) {
      group.push({
        id: ButtonGroupId.StopSharing,
        icon: {
          custom: stopSharingIcon
        },
        tooltip: 'Stop sharing'
      })
    }
  }

  if (authenticated) {
    if (!isSharing) {
      group.push(
        {
          id: ButtonGroupId.CreateWhiteboard,
          icon: {
            custom: createWhiteboardIcon
          },
          tooltip: 'Create whiteboard'
        },
        {
          id: ButtonGroupId.OpenWhiteboard,
          icon: {
            custom: openWhiteboardIcon
          },
          tooltip: 'Open whiteboard'
        },
        {
          id: ButtonGroupId.ManageWhiteboards,
          icon: {
            custom: manageWhiteboardsIcon
          },
          tooltip: 'Manage whiteboards',
          opensPopup: {
            id: PopUpId.ManageWhiteboards,
            openParams: [
              `${webappUrl}/authenticate?redirect=project&oneTimeToken=${await createOneTimeToken()}`,
              PopUpId.ManageWhiteboards,
              PopUpOpts.Default
            ]
          }
        }
      )
    }

    group.push({
      id: ButtonGroupId.Logout,
      icon: {
        custom: logoutIcon
      },
      tooltip: 'Log out'
    })
  } else {
    const authUrl = await getAuthUrl()

    group.push({
      id: ButtonGroupId.Login,
      icon: {
        custom: loginIcon
      },
      tooltip: 'Log in',
      opensPopup: {
        id: PopUpId.Auth,
        openParams: [authUrl, PopUpId.Auth, PopUpOpts.Auth]
      }
    })
  }

  return group
}

const isButtonGroupId = (id: string): id is ButtonGroupId =>
  Object.values<string>(ButtonGroupId).includes(id)

const handleButtonClick = async (event: {
  buttonId: string
}): Promise<void> => {
  const { buttonId } = event
  if (!isButtonGroupId(buttonId)) {
    return
  }

  switch (buttonId) {
    case ButtonGroupId.Login: {
      focusPopUp(PopUpId.Auth)
      break
    }
    case ButtonGroupId.CreateWhiteboard: {
      if (getCurrentInvitation() === '') {
        await showCreateWhiteboardForm()
      } else {
        await showAnotherUserSharingPrompt(showCreateWhiteboardForm)
      }
      break
    }
    case ButtonGroupId.OpenWhiteboard: {
      if (getCurrentInvitation() === '') {
        await showOpenWhiteboardForm()
      } else {
        await showAnotherUserSharingPrompt(showOpenWhiteboardForm)
      }
      break
    }
    case ButtonGroupId.ManageWhiteboards: {
      focusPopUp(PopUpId.ManageWhiteboards)
      // Update the button to show the create a new oneTimeToken
      await updateButton()
      break
    }
    case ButtonGroupId.OpenWindow: {
      focusPopUp(PopUpId.Whiteboard)
      // Update the button to show the create a new oneTimeToken
      await updateButton()
      break
    }
    case ButtonGroupId.StopSharing: {
      await showStopSharingPrompt()
      break
    }
    case ButtonGroupId.Logout: {
      await showLogoutPrompt()
      break
    }
  }
}
