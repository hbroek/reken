// A plain ES module with its own state. Reken has no knowledge of it until the page publishes it.
export let count = 0
export let step = 1

export function increment() { count += step }
export function decrement() { count -= step }
export function setStep(value) { step = Number(value) }
export function reset() { count = 0 }
export function isEven() { return count % 2 === 0 }
