import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('pkce-challenge', () => ({
  default: vi.fn().mockResolvedValue({
    code_verifier: 'test-verifier',
    code_challenge: 'test-challenge'
  })
}))
vi.mock('../config', () => ({
  config: {
    apiUrl: 'https://api.example.com',
    clientId: 'client-id',
    redirectUri: 'https://pexip.example.com/oauth-redirect'
  }
}))
vi.mock('../plugin', () => ({ getPlugin: vi.fn() }))
vi.mock('../button/button', () => ({ updateButton: vi.fn() }))
vi.mock('./user', () => ({ getUserInfo: vi.fn() }))
vi.mock('../logger', () => ({
  logPrefix: 'plugin-collaboard',
  logger: { error: vi.fn(), info: vi.fn() }
}))

describe('getAuthUrl', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubGlobal('window', { addEventListener: vi.fn() })
  })

  it('encodes the redirect URI as a single OAuth query parameter', async () => {
    const { getAuthUrl } = await import('./auth')
    const authUrl = new URL(await getAuthUrl())

    expect(authUrl.searchParams.get('redirect_uri')).toBe(
      'https://pexip.example.com/oauth-redirect'
    )
    expect(authUrl.searchParams.get('return')).toBeNull()
  })
})
