// Several named exports, a default export and an async function
export let count = 0
export let step = 1

export function increment() { count += step }

export async function incrementLater() {
  await new Promise(resolve => setTimeout(resolve, 50))
  count += step
}

export default { label: 'Counter' }
