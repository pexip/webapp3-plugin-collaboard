import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Config } from './types/Config'
import { HttpStatusCode } from './types/HttpStatusCode'

const validConfig: Config = {
  apiUrl: 'https://api.example.com',
  webappUrl: 'https://web.example.com',
  clientId: 'client-id',
  redirectUri: 'https://pexip.example.com/webapp3/oauth-redirect'
}

const loadConfig = async (
  body: string,
  status: number = HttpStatusCode.Ok
): Promise<Config> => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(body, { status }))
  )
  const { config } = await import('./config')
  return config
}

describe('config', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads a valid configuration', async () => {
    await expect(loadConfig(JSON.stringify(validConfig))).resolves.toEqual(
      validConfig
    )
  })

  it('fails when the file does not exist', async () => {
    await expect(
      loadConfig('Not found', HttpStatusCode.NotFound)
    ).rejects.toThrow('Cannot load config.json: HTTP status 404')
  })

  it('fails when the server replies with HTML instead of the file', async () => {
    await expect(loadConfig('<!doctype html>')).rejects.toThrow(
      'the file is missing or is not valid JSON'
    )
  })

  it('identifies the plugin in the stack but not in the message', async () => {
    const message = 'Cannot load config.json: HTTP status 404'
    const error: unknown = await loadConfig(
      'Not found',
      HttpStatusCode.NotFound
    ).catch((e: unknown) => e)

    expect(error).toHaveProperty('message', message)
    expect(error).toHaveProperty(
      'stack',
      expect.stringContaining(`plugin-collaboard Error: ${message}`)
    )
  })

  it.each(['null', '[]', '"text"'])(
    'fails when the content is %s instead of an object',
    async (body) => {
      await expect(loadConfig(body)).rejects.toThrow(
        'it should contain a JSON object'
      )
    }
  )

  it('reports all the invalid properties at once', async () => {
    const invalidConfig = {
      ...validConfig,
      apiUrl: '<collaboard-api-url>',
      webappUrl: undefined,
      clientId: ' '
    }
    await expect(loadConfig(JSON.stringify(invalidConfig))).rejects.toThrow(
      'Invalid config.json: "apiUrl" should be a valid http(s) URL, "webappUrl" should be a non-empty string, "clientId" should be a non-empty string'
    )
  })
})
