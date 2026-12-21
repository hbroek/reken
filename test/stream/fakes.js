// Stand-ins for WebSocket and EventSource, loaded by the fixtures before reken.js. Every instance is recorded
// so a test can find it, open it, push messages through it and close it, without a real server.
window.fakeSockets = []
window.fakeEventSources = []
window.logged = []
for (const channel of ["log", "error", "warn"]) {
  const original = console[channel]
  console[channel] = (...args) => {
    window.logged.push({channel, text: args.map(String).join(" ")})
    original.apply(console, args)
  }
}

window.WebSocket = class FakeWebSocket {
  constructor(url, protocols) {
    this.url = url
    this.protocols = protocols
    this.readyState = 0
    this.sent = []
    fakeSockets.push(this)
  }
  send(data) { this.sent.push(data) }
  close() {
    if (this.readyState === 3) return
    this.readyState = 3
    setTimeout(() => this.onclose && this.onclose({}), 0)
  }
  // Test helpers
  open() { this.readyState = 1; this.onopen && this.onopen({}) }
  receive(data) { this.onmessage && this.onmessage({data}) }
  drop() { this.readyState = 3; this.onclose && this.onclose({}) }
  fail() { this.onerror && this.onerror({}) }
}

window.EventSource = class FakeEventSource {
  constructor(url, init) {
    this.url = url
    this.init = init
    this.readyState = 0
    this.listeners = {}
    fakeEventSources.push(this)
  }
  addEventListener(name, fn) { (this.listeners[name] = this.listeners[name] || []).push(fn) }
  close() { this.readyState = 2 }
  // Test helpers
  open() { this.readyState = 1; this.onopen && this.onopen({}) }
  message(data) { this.onmessage && this.onmessage({data}) }
  named(name, data) { (this.listeners[name] || []).forEach(fn => fn({data})) }
  retry() { this.readyState = 0; this.onerror && this.onerror({}) }
  fail() { this.readyState = 2; this.onerror && this.onerror({}) }
}
