import type { Config } from './types/Config'
import { PluginError } from './PluginError'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isHttpUrl = (value: string): boolean => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const parseConfig = (data: unknown): Config => {
  if (!isRecord(data)) {
    throw new PluginError(
      'Invalid config.json: it should contain a JSON object'
    )
  }

  const errors: string[] = []

  const readString = (key: keyof Config): string => {
    const { [key]: value } = data
    if (typeof value === 'string' && value.trim() !== '') {
      return value
    }
    errors.push(`"${key}" should be a non-empty string`)
    return ''
  }

  const readUrl = (key: keyof Config): string => {
    const value = readString(key)
    if (value !== '' && !isHttpUrl(value)) {
      errors.push(`"${key}" should be a valid http(s) URL`)
    }
    return value
  }

  const parsedConfig: Config = {
    apiUrl: readUrl('apiUrl'),
    webappUrl: readUrl('webappUrl'),
    clientId: readString('clientId'),
    redirectUri: readUrl('redirectUri')
  }

  const errorMessage = errors.join(', ')
  if (errorMessage !== '') {
    throw new PluginError(`Invalid config.json: ${errorMessage}`)
  }

  return parsedConfig
}

const loadConfig = async (): Promise<Config> => {
  const response = await fetch('./config.json')

  if (!response.ok) {
    throw new PluginError(
      `Cannot load config.json: HTTP status ${response.status}`
    )
  }

  // The dev server replies with index.html when the file doesn't exist
  const data: unknown = await response.json().catch((cause: unknown) => {
    throw new PluginError(
      'Cannot load config.json: the file is missing or is not valid JSON',
      { cause }
    )
  })

  return parseConfig(data)
}

export const config: Config = await loadConfig()
