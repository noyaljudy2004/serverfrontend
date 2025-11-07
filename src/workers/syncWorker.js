// Background worker that simulates syncing with a remote server.
// It receives messages from main thread and periodically posts 'SYNC' messages.
// Use this to simulate server acknowledgement or push notifications.
let interval = null
let intervalMs = 5000

function randomDelay() {
  return Math.floor(Math.random() * 1200) + 200
}

self.addEventListener('message', (e) => {
  const { type, payload } = e.data || {}
  if (type === 'START') {
    intervalMs = payload?.intervalMs ?? 5000
    if (interval) clearInterval(interval)
    // immediate ping
    postMessage({ type: 'SYNC', payload: { now: Date.now() } })
    interval = setInterval(() => {
      // simulate network work and sometimes send pushed updates
      setTimeout(() => {
        const sampleUpdate = {
          now: Date.now(),
          note: 'Server heartbeat',
          serverId: 'srv-' + Math.floor(Math.random()*9000+1000)
        }
        postMessage({ type: 'SYNC', payload: sampleUpdate })
      }, randomDelay())
    }, intervalMs)
  } else if (type === 'STOP') {
    if (interval) clearInterval(interval)
    interval = null
  } else if (type === 'PUSH') {
    // simulate server pushing a new item occasionally
    const newItem = {
      id: 'srv-' + Date.now(),
      title: payload?.title || 'Server Item',
      content: payload?.content || 'This item came from server',
      createdAt: Date.now()
    }
    // send PUSHED_ITEM to main thread
    postMessage({ type: 'PUSHED_ITEM', payload: newItem })
  }
})

self.addEventListener('close', () => {
  if (interval) clearInterval(interval)
})
