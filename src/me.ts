import type { InfinityParticipant } from '@pexip/plugin-api'
import { PluginError } from './PluginError'

let me: InfinityParticipant | null = null

export const setMe = (participant: InfinityParticipant): void => {
  me = participant
}

export const getMe = (): InfinityParticipant => {
  if (me === null) {
    throw new PluginError('Me participant is not set')
  }
  return me
}
