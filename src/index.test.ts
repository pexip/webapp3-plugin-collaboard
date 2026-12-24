import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { registerPlugin } from '@pexip/plugin-api'

const { plugin } = vi.hoisted(() => ({
  plugin: {
    ui: {
      addButton: vi.fn().mockResolvedValue({
        onClick: { add: vi.fn() },
        update: vi.fn().mockResolvedValue(undefined)
      })
    },
    events: {
      applicationMessage: { add: vi.fn() },
      me: { add: vi.fn() },
      connected: { add: vi.fn() },
      participantsActivities: { add: vi.fn() },
      disconnected: { add: vi.fn() }
    }
  }
}))

vi.mock('@pexip/plugin-api', () => ({
  registerPlugin: vi.fn().mockResolvedValue(plugin)
}))
vi.mock('./config', () => ({
  config: {
    apiUrl: 'https://api.example.com',
    webappUrl: 'https://web.example.com',
    clientId: 'client-id',
    redirectUri: 'https://pexip.example.com/webapp3/oauth-redirect'
  }
}))
vi.mock('./collaboard/auth', () => ({
  authenticated: false,
  checkAuthenticated: vi.fn(),
  getAuthUrl: vi.fn().mockResolvedValue('https://api.example.com/auth'),
  handleRefreshToken: vi.fn()
}))
vi.mock('./collaboard/projects', () => ({
  isSharing: false,
  stopSharingProject: vi.fn()
}))

describe('plugin', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    vi.resetModules()
    vi.stubGlobal('window', { plugin: { popupManager: { add: vi.fn() } } })
    await import('./index')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('registers the plugin with a string id', () => {
    expect(registerPlugin).toHaveBeenCalledOnce()
    const [options] = vi.mocked(registerPlugin).mock.lastCall ?? []
    expect(options?.id).toBeTypeOf('string')
  })
})
