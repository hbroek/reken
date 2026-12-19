// A module that is still busy when the page has finished loading
await new Promise(resolve => setTimeout(resolve, 300))
globalThis.slowSettledAt = performance.now()

export const value = 'slow value'
