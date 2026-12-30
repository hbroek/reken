# Reken.js Cheat Sheet

Dynamic web pages with HTML, CSS and a little JavaScript. For full explanations, see the [Developer Handbook](developer-guide/toc.html).

## Setup

Load Reken at the **end of the page**, after your markup and variables.

```html
<!DOCTYPE html>
<html>
<body>
  <input data-value="name">
  <p data-text="Hello, ${name}!"></p>
  <script>
    let name = 'World';
  </script>
</body>
<script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

## Declaring variables

```html
<div data-var="count=0; user='Ann'"></div>   <!-- in HTML -->
<script> let fruits = ['apple', 'pear']; </script>   <!-- or in a script -->
```

Separate `data-var` declarations with `;`. Don't use a `;` inside a value.

## Display

`data-text`, `data-html`, `data-style` and `data-attr-*` take a template string: plain text mixed with `${expression}`.

| Attribute | Does | Example |
|---|---|---|
| `data-text` | Sets the text | `<p data-text="Total: ${price * qty}"></p>` |
| `data-html` | Sets the inner HTML | `<div data-html="<em>${title}</em>"></div>` |
| `data-style` | Sets the `style` attribute | `<div data-style="width:${width}px"></div>` |
| `data-attr-NAME` | Sets attribute `NAME` | `<img data-attr-src="img/${file}">` |
| `data-class` | Adds a class while true | `<li data-class="done:isDone;late:days>7"></li>` |

- For boolean attributes, give an expression: `<button data-attr-disabled="qty==0">`.
- Separate `data-class` pairs with `;` and **no space**.
- `data-class="busy"` is short for `data-class="busy:busy"`.
- Reken attributes inside `data-html` output are ignored. Never put untrusted text in `data-html`.

## Conditions and loops

```html
<p data-if="count > 0">You have messages</p>
<div data-if="fadein:isOpen" class="panel">...</div>   <!-- adds class "fadein", no hiding -->
```

When `data-if` is false, the element is hidden and its contents **stop updating**.

```html
<ul data-for="fruit:fruits">
  <li data-text="${fruit.index}: ${fruit.item}"></li>
</ul>
```

| Form | Repeats the children |
|---|---|
| `data-for="n:5"` | 5 times |
| `data-for="x:list"` | once per item |
| `data-for="x:list:3"` | for the first 3 items |
| `data-for="x:list:start:end"` | from `start` up to, not including, `end` |

The loop variable has `index`, `item`, `length`, `itemIndex` (position in the full list) and `itemLength` (size of the full list).

## Form input

`data-value` binds a variable to a control, in both directions.

| Control | Value | Updates on |
|---|---|---|
| text, date, color, ... | string | change |
| number | number | change |
| range | number | input |
| textarea | string | input |
| checkbox | boolean | change |
| checkboxes sharing a `name` | array of values (start with `[]`) | change |
| radios sharing a `name` | string | change |
| select | string | change |
| `select multiple` | array | change |
| file | `File`, with parsed JSON in `.data` | change |

```html
<input type="number" data-value="qty=1">   <!-- creates qty if missing -->
<input type="file" data-value="upload:parseCsv">   <!-- parseCsv(text, file) returns the data -->
```

## Events and timers

```html
<button data-action="count++">Add</button>                 <!-- click -->
<button data-action="isReady:send()">Send</button>         <!-- only while isReady -->
<div data-on-mousemove="x=e.clientX; y=e.clientY"></div>   <!-- any DOM event, e = the event -->
<div data-timer="2000:isOpen:isOpen=false"></div>          <!-- once, after 2 s -->
<div data-interval="1000:isRunning:seconds++"></div>       <!-- every second -->
```

`data-timer` and `data-interval` are `milliseconds:condition:code`. When the condition becomes false, the timer is canceled.

## Recalculation

```html
<input data-ref="let searchBox">                  <!-- searchBox = this element -->
<script data-calc>total = price * qty</script>    <!-- after price and qty are declared; runs on every update -->
<input data-calc="if (ready) elem.focus()">       <!-- elem = this element -->
```

## REST

```html
<div data-rest="user:/json/user/${userId}.json"></div>     <!-- variable:url -->
<div data-rest="address:address:/api/person.json"></div>   <!-- variable:path.in.json:url -->
```

A new URL triggers a new request. The element gets the class `reken-rest-busy`, `reken-rest-done` or `reken-rest-error`.

```html
<div data-rest="result:/api/orders" data-rest-options="orderOptions"></div>
<button data-action="orderOptions.body=JSON.stringify(order); orderOptions.fetch=true">Order</button>
<script>
  let order = { item: 'book' };
  let result = {};
  let orderOptions = { method: 'POST', fetch: false };
</script>
```

| Option | Purpose |
|---|---|
| any `fetch()` option | `method`, `headers`, `body`, ... |
| `fetch` | Request only when set to `true`. URL changes no longer trigger it. |
| `callback(options, json)` | Runs when the request finishes |
| `transformer(text, options)` | Parses a response that isn't JSON |
| `reviver(name, value)` | Converts properties, such as date strings |

After a request, read `options.reken_rest_status`, `options.response`, `options.errorMessage` and `options.errorBody`.

## Streams (WebSockets and Server-Sent Events)

```html
<ul data-for="m:messages" data-stream="messages=[]:wss://example.com/chat/${room}" data-stream-options="chat">
  <li data-text="${m.item.text}"></li>
</ul>
<button data-action="true:chat.send({text: draft}); draft=''">Send</button>
<span data-text="${price}" data-stream="price=0:https://example.com/prices"></span>
```

- `ws:` and `wss:` urls open a WebSocket (two-way). Any other url opens a Server-Sent Events stream (receive only). `ws:/path` is a WebSocket on the page's own host.
- A variable that starts as an array collects the messages, any other variable holds the latest. JSON messages are parsed.
- The url is a template. A changed url reconnects, an empty url closes the stream.
- Messages are put in the variable at once, but the page is redrawn at most once per frame, so a burst causes a few redraws.
- The element gets `reken-stream-connecting`, `-open`, `-closed` or `-error` (also in `options.reken_stream_status`).
- Options: `reconnect: false`, `protocols`, `event` (named SSE event), `withCredentials`, `reviver`, `callback`. WebSockets get `options.send(data)`.
- WebSockets reconnect by themselves (1 s, then longer up to 30 s).

## Routing

Routes follow the URL hash.

```html
<nav><a href="#/">Home</a> <a href="#/orders/42">Order 42</a></nav>

<main data-route="">Home</main>
<main data-route="orders">
  <section data-route="#orderId">
    <p data-text="Order ${orderId}"></p>
  </section>
</main>
<main data-route="active:about">About</main>   <!-- adds class "active", no hiding -->
```

`#name` captures that part of the path as a variable.

## Components

```html
<user-card name="Ann"><em>Admin</em></user-card>

<template data-component="user-card" data-arg-name="Guest">
  <div>
    <h3 data-text="${name}"></h3>
    <slot></slot>
  </div>
  <style> :host { border: 1px solid #ccc; } </style>
</template>
```

- Use a component as `<user-card>` or `<div data-component="user-card">`.
- `<script>let open = false;</script>` inside the template gives each instance its own state.
- Named slots: `<slot name="title">` in the template, `slot="title"` on the content.

**`data-arg-*`** passes a value in. **`data-bind-*`** also writes changes back to the caller's variable.

```html
<div data-var="color='red'"></div>
<color-button pickedcolor="color"></color-button>

<template data-component="color-button" data-bind-pickedcolor>
  <button data-action="pickedcolor='green'">Green</button>
</template>
```

**Includes** load HTML, including component libraries, from another file:

```html
<div data-include="components.html"></div>
```

## JavaScript API

| Member | Does |
|---|---|
| `reken.version` | Version of the library |
| `reken.force_calculate()` | Updates the page. Needed only after changes Reken can't see, such as your own promises. |
| `reken.forceCalculate()` | Deprecated, use `force_calculate()` |

Events on `document.body`: `rekenready` and `rekeninitialized`. When Reken cannot start it fires `rekenerror` (the error is in `e.detail`) and adds the class `reken-failed` to `<html>`, so CSS can show an error state.

```js
document.body.addEventListener('rekenready', () => console.log('ready'));
```

## Pitfalls

| Problem | Fix |
|---|---|
| A `:` in event code is read as a condition | `data-action="true:size = big ? 20 : 10"` |
| `data-bind-*` names with capitals or hyphens fail | Use lowercase and underscores: `data-bind-my_color` |
| A `data-for` loop variable named `e` fails when the loop contains a handler | In handlers `e` is the event. Use another name, such as `v`. Reken stops with an error that names the element. |
| A component template has several root elements | Wrap them in one element |
| A component's root element is another component | Wrap it in a plain element |
| `data-class="a:x; b:y"` throws `InvalidCharacterError` | Remove the space after `;` |
| The page didn't update after your own async code | Call `reken.force_calculate()` |
