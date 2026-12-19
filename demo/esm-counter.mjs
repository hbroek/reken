// A plain ES module with its own state. The page loads it with data-import, nothing here refers to Reken.
export let count = 0
export let step = 1

export function increment() { count += step }
export function decrement() { count -= step }
export function setStep(value) { step = Number(value) }
export function reset() { count = 0 }
export function isEven() { return count % 2 === 0 }

// An async function: the page updates when it has finished
export async function incrementLater() {
  await new Promise(resolve => setTimeout(resolve, 1000))
  count += step
}
