import { getLibrary, mergeLibraries, replaceLibrary, subscribeLibrary, type Library } from './library'
import { supabase } from './supabase'

const PUSH_DELAY = 1500

/**
 * Keeps the local library and the signed-in user's row in `libraries` in step.
 * First sync on a device merges both copies; after that the newer copy (by updatedAt) wins.
 * Returns a function that stops syncing.
 */
export function startSync(userId: string): () => void {
  const client = supabase
  if (!client) return () => {}
  const syncedKey = `minimovies:synced:${userId}`
  let stopped = false
  let applying = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const apply = (next: Library) => {
    applying = true
    replaceLibrary(next)
    applying = false
  }

  const push = async () => {
    if (stopped) return
    await client.from('libraries').upsert({ user_id: userId, data: getLibrary(), updated_at: new Date().toISOString() })
  }

  const pull = async () => {
    const { data, error } = await client.from('libraries').select('data').eq('user_id', userId).maybeSingle()
    if (error || stopped) return
    const local = getLibrary()
    const remote = data?.data as Library | undefined
    if (!remote) {
      await push()
    } else if (!localStorage.getItem(syncedKey)) {
      apply(mergeLibraries(local, remote))
      await push()
    } else if ((remote.updatedAt ?? 0) > (local.updatedAt ?? 0)) {
      apply(remote)
    } else if ((local.updatedAt ?? 0) > (remote.updatedAt ?? 0)) {
      await push()
    }
    localStorage.setItem(syncedKey, '1')
  }

  const unsubscribe = subscribeLibrary(() => {
    if (applying) return
    clearTimeout(timer)
    timer = setTimeout(push, PUSH_DELAY)
  })
  const onFocus = () => void pull()
  window.addEventListener('focus', onFocus)
  void pull()

  return () => {
    stopped = true
    clearTimeout(timer)
    unsubscribe()
    window.removeEventListener('focus', onFocus)
  }
}
