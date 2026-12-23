

# Chapter 6: JavaScript API

In this chapter, we'll explore the JavaScript API provided by Reken. The API allows you to interact with Reken programmatically, providing more control over the dynamic aspects of your web application.

## 6.1 Reken Object Overview

The `reken` object is the main entry point to Reken's JavaScript API. It provides methods and properties that enable you to manage Reken's behavior and perform various actions within your application. Here's an overview of the `reken` object:

* `reken.version`: A property that holds the version number of the Reken library.

* `reken.force_calculate()`: A function that forces Reken to recalculate and update the user interface. This can be useful when you need to trigger an update manually.

* `reken.forceCalculate()`: (Deprecated) This is an older method for forcing Reken to recalculate and update the user interface. It is recommended to use `reken.force_calculate()` instead.

* `reken.hold(promise)`, `reken.start()` and `reken.ready`: control when Reken starts, see section 6.7.

* `rekenready` and `rekeninitialized` events. The events are fired on the HTML page's body event when Reken finishes initializing and/or updates the UI during startup.

## 6.2 reken.version

The `reken.version` property allows you to check the version of the Reken library currently in use. This can be helpful when you want to ensure that your application is using the correct version or when dealing with compatibility issues.

**Example: Checking the Reken Version**

```html
<output data-text="${reken.version}"></output>
```

In this example we display Reken's version number in an `output` element.

## 6.3 reken.force_calculate()

The `reken.force_calculate()` function is a powerful method for manually triggering Reken's recalculation and UI update process. While Reken automatically updates the UI in response to events when using `data-value`, `data-action`, `data-on-*`, and `data-rest`, there may be cases where you need to initiate an update explicitly, such as after asynchronous events.

**Example: Forcing Reken to Update the UI**

```html
<div data-style="transform: translateX(${count}px);
 width:100px;height:100px;background:skyblue;">
```

```html
<script>
let count = 0;

function animate(timeStamp) {
 count++;
 reken.force_calculate();

 if (count < 200) {
  window.requestAnimationFrame(animate);
 }
}

window.requestAnimationFrame(animate);
</script>
```

In this example we make use of the `requestAnimationFrame` to move a div element across the screen by updating the `count` variable. By calling the `reken.force_calculate` it executes the value of the `data-style` attribute.

You do not need `reken.force_calculate()` for work that Reken can follow. Event handlers update the page when they finish, and a handler with `await` updates the page while it is waiting (see section 4.9). Calls to functions of a module loaded with `data-import` update the page as well (see section 4.22). The function is meant for changes that Reken cannot see, such as the animation frame above.

## 6.4 reken.forceCalculate() (Deprecated)

The `reken.forceCalculate()` method was used in older versions of Reken to achieve the same functionality as `reken.force_calculate()`. However, it has been deprecated in favor of the latter. It is recommended to use `reken.force_calculate()` for initiating Reken updates.

## 6.5 rekenready event
The `rekenready` event is fired on the `body` element when Reken is completed and initialized, and the UI is updated at startup.

**Example: `rekenready` **

```html
<body style="opacity:0;transition: opacity 1s ease-out"
    data-on-rekenready="e.target.style.opacity=1">
```

In this example, we hide the page contents on startup by setting the opacity to 0. With the data-on-rekenready attribute, we register a listener to show the page contents. When Reken is initialized and the UI is updated, the event fires and the page becomes visible with a 1-second transition. This is useful to avoid seeing the page re-render when the page initializes.

## 6.6 rekeninitialized event

The `rekeninitialized` event is similar to the `rekenready` event. It is fired when reken is initialized but the UI is not updated yet.

```html
<body data-on-rekeninitialized="myValue=200">
 <output data-text="${myValue}"></output>
</body>
<script>
 let myValue = 100
</script>
```

In this example we initialize a variable `myValue` with 100. But just before Reken updates the UI the first time, we update the myValue in the rekenInitialized event.  

### The rekenerror event and the reken-failed class

When Reken cannot start, for example because an attribute contains code that does not compile, the page keeps showing its static HTML and nothing is live. To make that visible Reken logs the error, adds the class `reken-failed` to the `html` element and fires a `rekenerror` event on `document.body` with the error in `event.detail`.

```html
<style>
 html.reken-failed body::before { content: 'This page failed to start, see the console'; display: block; background: crimson; color: white; padding: 0.5em }
</style>
<body data-on-rekenerror="console.warn('Reken failed:', e.detail)">
```

## 6.7 Controlling when Reken starts

Reken normally starts as soon as the page has been parsed. When a page needs something to be ready first, such as a module with top-level `await`, Reken can wait for it.

### 6.7.1 reken.hold(promise)

`reken.hold(promise)` makes Reken wait until the promise has settled before it starts. You can hold more than one promise; Reken starts when all of them have settled.

The natural place is a module script that imports Reken and prepares something first:

```html
<span data-text="${settings.title}"></span>

<script type="module">
 import reken from './src/reken.mjs'

 reken.hold(load())

 async function load() {
  const response = await fetch('settings.json')
  globalThis.settings = await response.json()
 }
</script>
```

The page is first drawn after `settings` has been loaded, so the binding never sees an empty value.

If you use the classic script tag, Reken does not know that a module script is going to call `reken.hold`. Mark the page with `data-reken-hold` on the `html` element. A module script placed after the Reken script can then call `reken.hold` too:

```html
<html data-reken-hold>
 <body>
  <span data-text="${settings.title}"></span>
 </body>
 <script src="./src/reken.js"></script>
 <script type="module">
  reken.hold(load())
  async function load() {
   const response = await fetch('settings.json')
   globalThis.settings = await response.json()
  }
 </script>
</html>
```

If a module script is already in the document before the Reken script is loaded (for example in the `head`), Reken sees it and waits for the page to finish loading, so a `reken.hold` call in that module is in time as well. A module script that comes after the Reken script, without `data-reken-hold`, cannot be seen. Use the marker, or `data-import` (section 4.22), for that case.

If a held promise is rejected, Reken logs the error with `console.error` and starts anyway, so a failing module does not leave a blank page. Calling `reken.hold` after Reken has started logs a warning and has no effect.

### 6.7.2 reken.start()

Calling `reken.hold()` without a promise holds Reken until you call `reken.start()`:

```html
<script type="module">
 import reken from './src/reken.mjs'

 reken.hold()
 setTimeout(() => reken.start(), 500)
</script>
```

`reken.start()` releases the hold made without arguments. Holds made with a promise are still waited for.

### 6.7.3 reken.ready

`reken.ready` is a promise that resolves when Reken has started and has made the first update of the page. It resolves at the same moment the `rekenready` event is fired.

```html
<script type="module">
 import reken from './src/reken.mjs'
 await reken.ready
 console.log('Reken is running')
</script>
```

By understanding and using the `reken` object and the startup events `rekenready` and `rekeninitialized`, you gain more control over the behavior of Reken in your web application. The ability to manually trigger updates can be valuable when you need precise control over when and how your UI responds to changes and events.
