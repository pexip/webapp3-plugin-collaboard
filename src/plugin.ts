import type { Plugin } from '@pexip/plugin-api'
import { PluginError } from './PluginError'

let plugin: Plugin | null = null

export const setPlugin = (p: Plugin): void => {
  plugin = p
}

export const getPlugin = (): Plugin => {
  if (plugin === null) {
    throw new PluginError('Plugin is not set')
  }
  return plugin
}
