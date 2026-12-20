// ES module entry for Reken.
//   import reken from './reken.mjs'
// Reken keeps running as a classic script that publishes itself on globalThis (the code it generates
// looks up its helpers in the global scope), so this file only loads it and hands back the reken object.
// The build copies this file to dist/reken.mjs pointing at reken.min.js.
import './reken.min.js'

export const reken = globalThis.reken
export default reken
