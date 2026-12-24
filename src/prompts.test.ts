import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  closeCurrentPrompt,
  showAnotherUserSharingPrompt,
  showSharingStoppedPrompt
} from './prompts'

const { addPrompt } = vi.hoisted(() => ({ addPrompt: vi.fn() }))

vi.mock('./plugin', () => ({ getPlugin: () => ({ ui: { addPrompt } }) }))
vi.mock('./button/button', () => ({ updateButton: vi.fn() }))
vi.mock('./collaboard/auth', () => ({ authenticated: false, logout: vi.fn() }))
vi.mock('./collaboard/projects', () => ({ isSharing: false }))
vi.mock('./messages', () => ({ sendStopSharingMessage: vi.fn() }))

type InputHandler = (input: string) => Promise<void>

const mockNextPrompt = (
  remove: () => Promise<void>
): { answer: InputHandler } => {
  const add = vi.fn<(handler: InputHandler) => void>()
  addPrompt.mockResolvedValueOnce({ onInput: { add }, remove })
  return {
    answer: async (input) => {
      await add.mock.lastCall?.[0](input)
    }
  }
}

describe('current prompt', () => {
  beforeEach(async () => {
    await closeCurrentPrompt()
    addPrompt.mockReset()
  })

  it('waits for the previous prompt to be removed before adding another', async () => {
    const removal = Promise.withResolvers<undefined>()
    const remove = vi.fn(async () => {
      await removal.promise
    })
    mockNextPrompt(remove)
    mockNextPrompt(vi.fn().mockResolvedValue(undefined))
    await showSharingStoppedPrompt()

    const replacement = showSharingStoppedPrompt()
    await vi.waitFor(() => {
      expect(remove).toHaveBeenCalledOnce()
    })
    await new Promise((resolve) => {
      setTimeout(resolve)
    })
    expect(addPrompt).toHaveBeenCalledOnce()

    removal.resolve(undefined)
    await replacement
    expect(addPrompt).toHaveBeenCalledTimes(2)
  })

  it('reports a removal failure to the caller and forgets the prompt', async () => {
    mockNextPrompt(vi.fn().mockRejectedValue(new Error('Removal failed')))
    await showSharingStoppedPrompt()

    await expect(closeCurrentPrompt()).rejects.toThrow('Removal failed')
    await expect(closeCurrentPrompt()).resolves.toBeUndefined()
  })

  it('waits for a removal started by an answer without requesting it again', async () => {
    const removal = Promise.withResolvers<undefined>()
    const remove = vi.fn(async () => {
      await removal.promise
    })
    const { answer } = mockNextPrompt(remove)
    mockNextPrompt(vi.fn().mockResolvedValue(undefined))
    await showAnotherUserSharingPrompt(vi.fn())

    const answered = answer('Cancel')
    const replacement = showSharingStoppedPrompt()
    await new Promise((resolve) => {
      setTimeout(resolve)
    })
    expect(addPrompt).toHaveBeenCalledOnce()

    removal.resolve(undefined)
    await Promise.all([answered, replacement])
    expect(addPrompt).toHaveBeenCalledTimes(2)
    expect(remove).toHaveBeenCalledOnce()
  })

  it('waits for a removal started by a replacement before handling an answer', async () => {
    const removal = Promise.withResolvers<undefined>()
    const remove = vi.fn(async () => {
      await removal.promise
    })
    const callback = vi.fn()
    const { answer } = mockNextPrompt(remove)
    mockNextPrompt(vi.fn().mockResolvedValue(undefined))
    await showAnotherUserSharingPrompt(callback)

    const replacement = showSharingStoppedPrompt()
    const answered = answer('Continue')
    await new Promise((resolve) => {
      setTimeout(resolve)
    })
    expect(callback).not.toHaveBeenCalled()

    removal.resolve(undefined)
    await Promise.all([answered, replacement])
    expect(callback).toHaveBeenCalledOnce()
    expect(remove).toHaveBeenCalledOnce()
  })

  it('retries a failed removal when the prompt is answered', async () => {
    const remove = vi
      .fn()
      .mockRejectedValueOnce(new Error('Removal failed'))
      .mockResolvedValueOnce(undefined)
    const callback = vi.fn()
    const { answer } = mockNextPrompt(remove)
    await showAnotherUserSharingPrompt(callback)
    await expect(closeCurrentPrompt()).rejects.toThrow('Removal failed')

    await answer('Continue')

    expect(remove).toHaveBeenCalledTimes(2)
    expect(callback).toHaveBeenCalledOnce()
  })

  it('keeps the newer prompt when an older one is answered', async () => {
    const { answer } = mockNextPrompt(vi.fn().mockResolvedValue(undefined))
    const removeNewer = vi.fn().mockResolvedValue(undefined)
    mockNextPrompt(removeNewer)
    await showAnotherUserSharingPrompt(vi.fn())
    await showSharingStoppedPrompt()

    await answer('Cancel')
    expect(removeNewer).not.toHaveBeenCalled()

    await closeCurrentPrompt()
    expect(removeNewer).toHaveBeenCalledOnce()
  })
})
