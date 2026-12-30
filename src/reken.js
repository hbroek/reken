'use strict';

/*
 * reken.js - copyright Henry van den Broek, 2021-2025
 */

/*
* Reken supports the following DOM databindings
* - data-text: Update the textContent with the evaluated template string.
* - data-html: Update the innerHTML with the evaluated string. Note data- bindings in the HTML will be ignored 
* - data-value: Bind a javascript variable to an input control and adds a default change or update listener:
*   * input types: text, number have a change listener and have respective text and number values.
*   * input type: range have an update! listener and returns a number value
*   * checkbox: has change listener and takes a boolean, if multiple checkboxes are grouped by the name attribute it takes an array
*   * radio: has a change listener and takes a boolean, if multiple are grouped by the names attribute it takes a string.
*   * file: value is read-only and after a file (JSON) upload will contain the File object with attributes: name, size, lastModified (in ms), type and data containing the deserialized JSON.
*   *       an optional transform function reference can be provided, and will be called with the file content string and the File object. It should return the deserialized object. For example to parse XML data.
* - data-style: Update the style attribute with a an evaluated template string.
* - data-class: Takes a classname and an boolean expression that resolves in adding the classname when true and removing when false. If not boolean expression if provided the classname with be resolved into a boolean expression.
* - data-if: Takes a boolean expression, when true the element is shown, false the element is hidden (display:none). if classname provide before expression, the class is added/removed to element instead of toggling the display property.
* - data-route: Takes a path as an argument. When the path matches the location hash (the value after the first # value) the element will be visible otherwise not. An optional class name can be provided separated by a colon. if the hash matches, the class is set on the element. The path can also be a variable by preceding it with a # value. In that case the variable will be initialized with the matching hash value.
* - data-on: Takes a eventName following by js code that gets executed in the event. with the variable e the event details are made available.
* - data-for: Takes a var name following by a iterating javascript iterable object or a number. The first child of the element containing data-for will be replicated with the number of the elements in the iterable object or the number of times specifed. in the for loop the var element will contain property index and with an iterable object the item property. Nested loops a are allowed.
* - data-rest: Takes a javascript variable and a rest service JSON endpoint. Once the rest service is resolved the javascript variable contains the object representing the json. An optional property path in the resultsset can be specified. When the url changes the rest call gets executed again. The url can is an evaluated template string. That is how you can parameterize your rest calls.
* - data-rest-options: Takes a javascript variable with options to pass into the rest fetch call.
* - data-stream: Takes a javascript variable and the url of a WebSocket (ws: or wss:) or of a Server-Sent Events stream (any other url). Every message is put in the variable, when the variable starts as an array the messages are appended. An optional property path in the message can be specified. When the url changes the stream is reopened, an empty url closes it.
* - data-stream-options: Takes a javascript variable with options for the stream (send, reconnect, protocols, event, withCredentials, reviver, callback) and the status of the connection. The variable is created as an empty object when the page does not declare it.
* - data-calc: Set this attribute on an script tag that needs to be excuted everytime there is a model update. Use for example to recalculate formulas.
* - data-component: Define and reference a component. Components can have members vars by defining them with "let varname = value" and component methods for internal use. by defining a script block in the component. To reexecute component state for every event add  script block with the calc attribute.
* - data-attr-*: Set element with attr value. If the attribute is a boolean attr eg. disabled, read-only; the value is evaluated as a boolean at the attr will be added it evaluates to true. 
* - data-arg-*: Define component arguments. Values bind to the argument can be updated by the component.
* - data-bind-*: Bind variable to a component binding. Values bind to the argument can be updated by the component.
* - data-include: Include (import) external HTML into the current DOM. 
* - data-timer: Execute code after a specific amount of time.
* - data-interval: Repeatedly executes code at a specific intervals.
*/
class $RekenBase {
    static classRegistry = {}
    static isDirty = false;

    dispatch(type, content) {
        this.$root.dispatchEvent(new CustomEvent(type, {detail:content}))
    }

    nextTick() {
        if (!this.isDirty) {
            this.isDirty = true;
            queueMicrotask(() => {
                this.isDirty = false;
                reken.force_calculate();
              });
        }
    }

    // Like nextTick, for sources that can deliver many updates a second (stream messages): the page is updated
    // once, when the browser is about to paint. A hidden tab does not paint, so a timer covers that case.
    nextFrame() {
        if (this.frameWaiting) return
        this.frameWaiting = true
        let frame, timer
        const run = () => {
            cancelAnimationFrame(frame)
            clearTimeout(timer)
            this.frameWaiting = false
            this.nextTick()
        }
        frame = requestAnimationFrame(run)
        timer = setTimeout(run, 100)
    }

    // True while a controller is running, bindings are evaluated then. Wrapped module functions use it to tell
    // a call from a binding (no recalculation wanted) from a call from an event handler.
    static calculating = false
    static runController(instance) {
        const wasCalculating = $RekenBase.calculating
        $RekenBase.calculating = true
        try {
            instance.controller({})
        } finally {
            $RekenBase.calculating = wasCalculating
        }
    }

    // Handlers that contain await. While one is pending the page is redrawn, at most every 50 ms and only
    // when the browser is about to paint, so variables an async function changes between awaits show up
    // without the user asking for it. A hidden tab paints nothing, so it redraws nothing.
    static pendingHandlers = 0
    static pendingFrame = undefined
    static trackHandler(promise, finish) {
        $RekenBase.pendingHandlers++
        if ($RekenBase.pendingFrame === undefined) {
            let lastRedraw = performance.now()
            const onFrame = (now) => {
                if (now - lastRedraw >= 50) {
                    lastRedraw = now
                    document.body.parentElement.$class?.nextTick()
                }
                $RekenBase.pendingFrame = requestAnimationFrame(onFrame)
            }
            $RekenBase.pendingFrame = requestAnimationFrame(onFrame)
        }
        const done = () => {
            if (--$RekenBase.pendingHandlers === 0) {
                cancelAnimationFrame($RekenBase.pendingFrame)
                $RekenBase.pendingFrame = undefined
            }
            finish()
        }
        promise.then(done, (error) => {
            console.error('error', error)
            done()
        })
    }

    // Run the controller for the first time and dispatch rekenready.
    // A ReferenceError while the page is still loading is most likely a global that a deferred or module
    // script has not defined yet; those run just before DOMContentLoaded, so try once more then.
    static firstControllerRun(instance) {
        const run = () => {
            $RekenBase.runController(instance)
            document.body.dispatchEvent(new CustomEvent('rekenready', {}))
            $RekenBase.resolveReady?.()
        }
        try {
            run()
        } catch (error) {
            if (!(error instanceof ReferenceError))
                throw error
            if (document.readyState !== 'loading') {
                $RekenBase.startFailed(error)
                return
            }
            document.addEventListener('DOMContentLoaded', () => {
                try {
                    run()
                } catch (retryError) {
                    $RekenBase.startFailed(retryError)
                }
            }, {once: true})
        }
    }

    // Reken could not start. Log the error, mark the html element with the class reken-failed and fire rekenerror,
    // so a page can show that it is not live, for example with a CSS rule or a listener on document.body.
    static startFailed(error) {
        console.error('error', error)
        document.documentElement.classList.add('reken-failed')
        ;(document.body || document).dispatchEvent(new CustomEvent('rekenerror', {detail: error}))
    }

    static processRestCall(elem, _url, _options, modelUpdate) {
        //  Check if there is a fetch on the _options if true than initiate the rest call other return without action
        if (_options && typeof _options.fetch !== 'undefined') {
            if (_options.fetch === false)
                return;
            _options.fetch = false;
        }
        else {
            // Url request is the same as last time, no need to fetch again and thus nothing do here.
            if (typeof elem.dataset.url !== undefined && elem.dataset.url === _url) {
                return;
            }
            elem.dataset.url = _url;
        }
        _options.url = _url;

        elem.classList.add("reken-rest-busy");
        _options['reken_rest_status'] = 'reken-rest-busy';
        elem.classList.remove("reken-rest-error", "reken-rest-done");
        let skip = false;
        let savedJson = null;
        // Forget the error of a previous call
        delete _options.errorMessage;
        delete _options.errorBody;
        fetch(_url, _options)
            .then(response => {
                _options.response = response;
                if (!response.ok) {
                    skip = true;
                    // Keep the error body as JSON when it is, otherwise as the raw text
                    return response.text().then(text => {
                        try { _options.errorBody = JSON.parse(text) }
                        catch (e) { _options.errorBody = text }
                    }, () => {}).then(() => {
                        throw new Error(`Network response was not ok, code ${response.status} - ${response.statusText}`);
                    })
                }
                if (_options.transformer) {
                    let promise = Promise.resolve(response.text())
                    return promise.then(text => _options.transformer(text, _options))
                }
                else {
                    try {
                        if (response.status === 204) { // No content
                            skip=true;
                            return null;
                        }
                        return response.json();
                    }
                    catch(e) {
                        skip=true;
                    }
                }       
            })
            .then(json => {
                _options['reken_rest_status'] = 'reken-rest-done';
                elem.classList.add("reken-rest-done");
                elem.classList.remove("reken-rest-busy");
                if (json) {
                    if (typeof _options.reviver !== 'undefined') {
                        const reviveObject = (obj) => {
                            if (Array.isArray(obj)) {
                                obj.forEach(o => {reviveObject(o)})
                            }
                            else if (typeof obj === 'object') {
                                Object.keys(obj).forEach((key) => {obj[key] = _options.reviver(key, obj[key])})
                            }
                        }
                        reviveObject(json);
                    }
                    savedJson = json;
                }
                if (_options.callback && typeof _options.callback === 'function') {
                    _options.callback(_options, savedJson);
                }
                if (json !== null && _options.response.ok) {
                    modelUpdate(json, skip);
                }
                else {
                    reken.force_calculate();
                }
            })
            .catch(error => {   
                _options.errorMessage = error.message;
                elem.classList.add("reken-rest-error");
                _options['reken_rest_status'] = 'reken-rest-error';
                elem.classList.remove("reken-rest-busy");
                if (_options.callback && typeof _options.callback === 'function') {
                    _options.callback(_options, savedJson);
                }
                reken.force_calculate();
            })
    }

    // data-stream: pushes the messages of a WebSocket (ws: and wss: urls) or of a Server-Sent Events stream
    // (every other url) into a variable. The connection of an element lives in this map. The generated code
    // calls processStream on every controller run, it only does something when the url has changed.
    static streams = new WeakMap()
    static nonBubblingEvents = ['mouseenter', 'mouseleave', 'pointerenter', 'pointerleave', 'focus', 'blur', 'load', 'error', 'scroll', 'toggle']
    static streamClasses = ['connecting', 'open', 'closed', 'error'].map(status => 'reken-stream-' + status)

    // A variable that starts as an array collects the messages, any other variable holds the latest one.
    static streamValue(current, message) {
        if (Array.isArray(current)) {
            current.push(message)
            return current
        }
        return message
    }

    static reviveMessage(value, reviver) {
        if (Array.isArray(value))
            value.forEach(entry => $RekenBase.reviveMessage(entry, reviver))
        else if (value !== null && typeof value === 'object')
            Object.keys(value).forEach(key => { value[key] = reviver(key, value[key]) })
    }

    static processStream(elem, _url, _options, update) {
        const previous = $RekenBase.streams.get(elem)
        if (previous && previous.url === _url)
            return
        if (previous)
            previous.close()

        const state = {
            url: _url,
            socket: undefined,
            closed: false,
            timer: undefined,
            delay: 1000,
            close() {
                this.closed = true
                clearTimeout(this.timer)
                if (this.socket)
                    this.socket.close()
            }
        }
        $RekenBase.streams.set(elem, state)

        const setStatus = (status) => {
            _options.reken_stream_status = status
            elem.classList.remove(...$RekenBase.streamClasses)
            elem.classList.add(status)
            document.body.parentElement.$class?.nextTick()
        }
        // Messages that are JSON become objects, numbers and so on, anything else stays text
        const handle = (raw) => {
            let message = raw
            if (typeof raw === 'string') {
                try { message = JSON.parse(raw) } catch (e) { /* plain text */ }
            }
            if (typeof _options.reviver === 'function')
                $RekenBase.reviveMessage(message, _options.reviver)
            if (typeof _options.callback === 'function')
                _options.callback(_options, message)
            update(message)
        }
        const isCurrent = (connection) => !state.closed && state.socket === connection

        if (!_url) { // An empty url means closed
            setStatus('reken-stream-closed')
            return
        }

        if (/^wss?:/i.test(_url)) {
            // ws:/path is on the host of the page
            const socketUrl = /^wss?:\/(?!\/)/i.test(_url)
                ? (location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + location.host + _url.replace(/^wss?:/i, '')
                : _url
            const queue = []
            _options.send = (data) => {
                const payload = (typeof data === 'string' || data instanceof ArrayBuffer || ArrayBuffer.isView(data)
                    || (typeof Blob !== 'undefined' && data instanceof Blob)) ? data : JSON.stringify(data)
                if (state.socket && state.socket.readyState === 1)
                    state.socket.send(payload)
                else
                    queue.push(payload)
            }
            const connect = () => {
                setStatus('reken-stream-connecting')
                const socket = new WebSocket(socketUrl, _options.protocols)
                state.socket = socket
                socket.onopen = () => {
                    if (!isCurrent(socket)) return
                    state.delay = 1000
                    delete _options.errorMessage
                    setStatus('reken-stream-open')
                    while (queue.length)
                        socket.send(queue.shift())
                }
                socket.onmessage = (e) => {
                    if (isCurrent(socket)) handle(e.data)
                }
                socket.onerror = () => {
                    if (!isCurrent(socket)) return
                    _options.errorMessage = 'WebSocket error'
                    setStatus('reken-stream-error')
                }
                socket.onclose = () => {
                    if (!isCurrent(socket)) return
                    setStatus('reken-stream-closed')
                    if (_options.reconnect === false)
                        return
                    // Try again, waiting longer every time up to 30 seconds
                    state.timer = setTimeout(connect, state.delay)
                    state.delay = Math.min(state.delay * 2, 30000)
                }
            }
            connect()
        }
        else {
            _options.send = () => console.warn('data-stream: send is not available on a Server-Sent Events stream, use data-rest to post to the server')
            setStatus('reken-stream-connecting')
            const source = new EventSource(_url, {withCredentials: !!_options.withCredentials})
            state.socket = source
            source.onopen = () => {
                if (!isCurrent(source)) return
                delete _options.errorMessage
                setStatus('reken-stream-open')
            }
            if (_options.event)
                source.addEventListener(_options.event, (e) => { if (isCurrent(source)) handle(e.data) })
            else
                source.onmessage = (e) => { if (isCurrent(source)) handle(e.data) }
            source.onerror = () => {
                if (!isCurrent(source)) return
                if (source.readyState === 2 || _options.reconnect === false) {
                    // The browser gave up, or reconnecting is switched off
                    source.close()
                    _options.errorMessage = 'EventSource error'
                    setStatus('reken-stream-error')
                }
                else
                    setStatus('reken-stream-connecting') // The browser tries again by itself
            }
        }
    }

    static typedReturn(elem, value) {
        switch (elem.type) {
            case "checkbox":
                if (elem.dataset.multi==='true') {
                    if (elem.checked && value.indexOf(elem.value) < 0)
                        value.push(elem.value);
                    if (!elem.checked && value.indexOf(elem.value) > -1)
                        value.splice(value.indexOf(elem.value), 1);
                    return value;
                }
                else
                    return elem.checked;
            case "radio":
                if (elem.getAttribute('name'))
                    return elem.value;
                else
                    return elem.checked;
            case "number":
            case "range":
                return elem.valueAsNumber;
            case "file":
                return elem.files[0]
            default:
            return elem.value;
        }
    }

    static updateSelectModel(select, array) {
        for (let i=0, iLen=select.options.length; i<iLen; i++) {    
            const opt = select.options[i];
          
            const val = opt.value ?? opt.text
            const index = array.indexOf(val)
    
            if (opt.selected) {
                if (index < 0)
                    array.push(val);
            }
            else {
                if (index >= 0)
                    array.splice(index,index+1);
            }
        }
    }

    static updateSelectElement(select, array) {
        for (let i=0, iLen=select.options.length; i<iLen; i++) {
            const opt = select.options[i];

            opt.selected = array.indexOf(opt.value??opt.text)>=0;
        }
    }

    static importData(elem, updateModel, fileTransformer) {
        let file_to_read = elem.files[0];
        let fileread = new FileReader();
        fileread.onload = function(e) {
            let content = e.target.result;
            if (!fileTransformer)
                elem.files[0].data = JSON.parse(content); // parse json 
            else
                elem.files[0].data = fileTransformer(content, file_to_read); // parse json 
            updateModel()
        };
        fileread.readAsText(file_to_read);
    };

    static indexesInForAncestors(elem, indexes = [], elems = []) {
        let parent = elem.parentElement;
        if (parent != null) {
            [indexes, elems] = $RekenBase.indexesInForAncestors(parent, indexes);
            if (typeof parent.dataset.for != 'undefined') {
                elems.push(elem)
                indexes.push(Math.floor($RekenBase.indexOf(parent.children, elem)/parent.dataset.leafCount));
            }
        }
        return [indexes, elems];
    }

    static isEventHandler(elem, eventType, eventId) {
        const eventName = 'event_'+eventType;
        if (elem.dataset[eventName] && elem.dataset[eventName].split(':').includes(eventId)) {
            return !(elem.hasAttribute('disabled') || elem.hasAttribute('readonly'));
        }
        if (elem.parentElement == null)
            return false;
        return $RekenBase.isEventHandler(elem.parentElement, eventType, eventId)
    }

    static indexOf(list, item) {
        let i = 0;
        for (let value of list) {
            if (value === item)
                return i;
            i++;
        }
        return -1;
    }

    static updateForChildren = (registry, elem, array, leafs, length) => {
        let _children = elem.children;
        let _numberOfChildren = _children.length/leafs;
        length = Math.min(array.length, length);

        if (_numberOfChildren > 0 || elem.childrenStore) {
            
            if (!elem.childrenStore) { // Initialize store for prototype child elements
                elem.childrenStore = []
                let _firstChilds = elem.childrenStore;
                for (let l = 0; l < leafs; l++) {
                    _firstChilds[l] = _children[l]; // store
                    _firstChilds[l].removeAttribute('id'); // to avoid duplicate ids remove them all including from the descendants.
                    _firstChilds[l].querySelectorAll('[id]').forEach(_childElem => {
                        _childElem.removeAttribute('id');
                    })
                    if (_firstChilds[l].getAttribute('data-component') || _firstChilds[l].querySelectorAll('[data-component]').length>0) {
                        _firstChilds[l].$hasComponents = true;
                    }
                    if (_firstChilds[l].getAttribute('data-timer') || _firstChilds[l].querySelectorAll('[data-timer]').length>0) {
                        _firstChilds[l].$hasTimers = true;
                        elem.$hasTimers = true;
                    }
                    if (_firstChilds[l].getAttribute('data-interval') || _firstChilds[l].querySelectorAll('[data-interval]').length>0) {
                        _firstChilds[l].$hasTimers = true;
                        elem.$hasTimers = true;
                    }
                }
            }
            for (let i = 0; i < length; i++) {
                let _child;
                for (let l = 0; l < leafs; l++) {
                    let elemIndex = i*leafs+l;
                    if (i < _numberOfChildren) { // There is an element for this array instance
                        _child = _children[elemIndex];
                    }
                    else { // No child yet create it
                        _child = elem.childrenStore[l].cloneNode(true)
                        if (elem.childrenStore[l].$hasComponents) $RekenBase.initComponentElement(registry, _child)

                        elem.appendChild(_child);
                    }
                }
            }
            
            if (length==0 && !elem.$hasTimers) {
                elem.innerText = ''
                return;
            }

            const _toDelete = [] // This will need to save the first (set of) element(s) when length = 0; 
            for (let i = length; i < _numberOfChildren; i++) {
                for (let l = 0; l < leafs; l++) {
                    let elemIndex = i*leafs+l;
                    const _child = _children[elemIndex];

                    if (_child) {                
                        _toDelete.push(_child); //save for removal
                        if (elem.childrenStore[l].$hasTimers) {
                            $RekenBase.disableTimers(_child)
                        }
                    }
                }
            }
           _toDelete.forEach(child=>{elem.removeChild(child)})
        }
    }

    static disableTimers(elem) {
        let count = 0
        // Handles are kept per event id, a component and its instance can both have timers on one element
        for (const id in elem.$intervals) {
            clearInterval(elem.$intervals[id]);
            count++;
        }
        delete elem.$intervals;
        for (const id in elem.$timers) {
            clearTimeout(elem.$timers[id]);
            count++;
        }
        delete elem.$timers;
        let _children = elem.children;
        for (let i = 0; i < _children.length; i++) {
            count+=$RekenBase.disableTimers(_children[i])
        }
        return count;
    }

    static initComponentElement(registry, elem) {
        if (elem.dataset.component !== undefined) {
            if (elem.$class === undefined) {
                elem.$class = registry[elem.dataset.className].createInstance(elem)
            }
            return;
        }
        for (let child of elem.children) {
            $RekenBase.initComponentElement(registry, child)
        }
    }    
}
// Generate code
{   
    const reken = {}
    reken.version = '0.14.2';
    reken.routing_path;

    let componentRegistry = {}
    let generatedClass = {}

    const isServerGenerated = () => typeof rkn_server_generated !== 'undefined' && rkn_server_generated
    const doGenerateCode = () => typeof rkn_generate_code !== 'undefined' && rkn_generate_code
    let booleanAttrs = [
        'allowfullscreen',
        'allowpaymentrequest',
        'async',
        'autofocus',
        'autoplay',
        'controls',
        'checked',
        'default',
        'defer',
        'disabled',
        'formnovalidate',
        'hidden',
        'ismap',
        'itemscope',
        'loop',
        'multiple',
        'muted',
        'nomodule',
        'novalidate',
        'open',
        'playsinline',
        'readonly',
        'required',
        'reversed',
        'selected',
        'truespeed'
    ]
    const jsReservedWords = [
        'break',
        'case',
        'catch',
        'class',
        'const',
        'continue',
        'debugger',
        'default',
        'delete',
        'do',
        'else',
        'export',
        'extends',
        //'false',It is an expression so ok for arguments check
        'finally',
        'for',
        'function',
        'if',
        'import',
        'in',
        'instanceof',
        'new',
        'null',
        'return',
        'super',
        'switch',
        'this',
        'throw',
    // 'true',It is an expression so ok for arguments check
        'try',
        'typeof',
        'var',
        'void',
        'while',
        'with'
    ]
    const isReservedWord = (word) => jsReservedWords.indexOf(word)>=0

    // The names given to data-stream-options. The page gets an empty object for every name it does not declare itself,
    // so an expression that reads the stream status works in the first render, before the stream is opened.
    const streamOptionVars = new Set()

    const buildClasses = (componentRoot, elem, elemString, compString, topForString, definition, initCode, controlCode, eventCode, styles, route, routeVars, forVars, refArray, varArray) => {
        if (elem.tagName == "TEMPLATE")
            return; //Ignore template tags

        // Fetch any data-attrs and order them in the processing order
        let keys = Object.keys(elem.dataset).sort();
        if (keys.indexOf('data-component')) {
            let hasBind = false;
            for (let key of keys) {
                if (key.startsWith('bind')) {
                    let value = processExpression(elem.dataset[key], varArray) // If var definition add to varArray
                    elem.setAttribute('data-on1-bind_'+key.substring(4).toLowerCase(),value+"=e.detail.value");
                    hasBind = true;
                }
                if (key.startsWith('arg')) {
                    processExpression(elem.dataset[key], varArray) // If var definition add to varArray
                }
            }
            if (hasBind) {
                keys = Object.keys(elem.dataset).sort();
            }
        }

        if (keys.length>0) {

            if (componentRoot) {
                let keysToRemove = ['component']
                for (let key of keys) {
                    if (key.startsWith('arg') > 0 || key.startsWith('bind') > 0)
                        keysToRemove.push(key)
                }
                for (let key of keysToRemove) {
                    let componentIndex = keys.indexOf(key)
                    if (componentIndex >= 0)
                        keys.splice(componentIndex, 1)
                }
            }
            else {
                if (keys.indexOf('component')>=0) {                
                    let filteredKeys = ['component']
                    const instancePrefixes = ['arg', 'bind', 'action1', 'style1', 'class1', 'if1', 'on1', 'attr1', 'timer1', 'interval1', 'route1',
                        'rest1', 'rest-options1', 'stream1', 'calc1', 'ref1', 'var1']
                    for (let key of keys) {
                        if (instancePrefixes.some(prefix => key.startsWith(prefix)))
                            filteredKeys.push(key)
                    }
                    keys = filteredKeys;
                }
            } 

            let orderedKeys = []
            let firsts = ['route', 'ref1', 'style1', 'if1', 'action1', 'on1', 'attr1', 'class1', 'var1', 'ref', 'component', 'style', 'if', 'for', 'calc', 'attrName', 'attrMin', 'attrMax', 'attrValue', 'value', 'var']; // Need to be first in that order.
            for (let first of firsts) {
                let indexInKeys = keys.indexOf(first);
                if (indexInKeys >= 0) {
                    orderedKeys.push(first)
                    keys.splice(indexInKeys,1)
                }
            }
            for (let key of keys) {
                orderedKeys.push(key)
            }
            let indent = "    "
            for (let key of orderedKeys) {
                let value = elem.dataset[key];
                // The "1" attributes are those of a component instance, they do what the attribute without the 1 does, but not on the component root
                if (/^(ref|style|class|route|if|action|timer|interval|calc|var|rest|stream)1$/.test(key)) {
                    if (componentRoot)
                        continue;
                    key = key.slice(0, -1)
                }
                let transformerFunctionReference = ""


                if (elem.id != '' && elemString != "this.$root" && elemString === compString)
                    elemString = "document.getElementById('"+elem.id+"')"

                switch (key) {
                    case "ref":
                        if (typeof topForString !== 'undefined') {
                            value = processExpression(value, varArray)

                            refArray.push([value, elemString.split('.').slice(1).join('.')])
                            controlCode.third.push(indent+value + " = " + elemString +";");
                        }
                        else {
                            value = processExpression(value, varArray)
                            
                            controlCode.first.push(indent+value + " = " + elemString +";");
                        }
                        break;
                    case "text":
                        controlCode.third.push(indent+"$v = `" + value + "`;\n    if (" + elemString + ".textContent !== $v)\n      " + elemString + ".textContent = $v"); // Update DOM element with HTML Element from template string if different

                        break;
                    case "html":
                        controlCode.third.push("$v=`" + value + "`;if (" + elemString + ".innerHTML !== $v) " + elemString + ".innerHTML = $v"); // Update DOM element with HTML Element from template string if different
                        break;
                    case "value":
                        value = processExpression(value, varArray)

                        if (elem.type == 'checkbox') {
                          let multiCheckBox = false;
                            if (elem.hasAttribute('name') || elem.hasAttribute('data-attr-name')) {
                              const form = elem.closest('form');
                              if (form)
                                multiCheckBox = form.querySelectorAll(`input[name="${elem.getAttribute('name') || elem.getAttribute('data-attr-name')}"]`).length >= 2;
                              else
                                multiCheckBox = true;
                            }
                            if (multiCheckBox) {
                              controlCode.third.push(indent + elemString + ".checked = " + value + ".indexOf(" + elemString + ".value) > -1");
                            }
                            else {
                              controlCode.third.push(indent + elemString + ".checked = " + value);
                            }
                            elem.dataset.multi = multiCheckBox;
                        }
                        else if (elem.type == 'radio') {
                            if (elem.hasAttribute('name') || elem.hasAttribute('data-attr-name'))
                                controlCode.third.push(indent + elemString + ".checked = " + value + " == " + elemString + ".value");
                            else
                                controlCode.third.push(indent + elemString + ".checked = " + value);
                        }
                        else if (elem.type == 'file') {
                            let transformerIndex = value.indexOf(':')
                            if (transformerIndex >= 0) {
                                transformerFunctionReference = value.substring(transformerIndex+1)
                                value = value.substring(0, transformerIndex)
                            }
                        }
                        else if (elem.tagName === 'SELECT' && elem.hasAttribute('multiple'))
                            controlCode.third.push(indent + "$RekenBase.updateSelectElement("+ elemString + "," + value + ");");
                        else
                            controlCode.third.push(indent + elemString + ".value = " + value);
                        let eventType = "change";
                        if (elem.tagName === 'TEXTAREA' || elem.type === 'range') {
                            eventType = 'input';
                        }

                        const eventName = 'value' // Create pseudo eventName for data-value handlers, so a real change or input event can still be registered on the element
                        let eventId = uniqueID(eventName);
                        initCode.push(compString + ".dataset.event_" + eventName + " = '" + eventId+"'");

                        const eventContext = getEventContext(elem)
                        let valueValue = value;
                        
                        if (eventContext.forContext) {
                            const {forIterator, contextVar, idxName} = eventContext.forContext;
                            if (valueValue == contextVar+'.item') { // in case of value array update the reference to it.
                                valueValue = forIterator + '[' + idxName + ']'
                            }
                        }
                        eventCode.push({
                            'elemId':(topForString === undefined ? compString : topForString),
                            'eventType':eventType,
                            'handlerEventCheck': "  if (!$RekenBase.isEventHandler(e.target, '"+eventName + "', '" + eventId + "')) return;",
                            'handlerName': eventId,
                            'handlerCode': (elem.type === 'file') ?
                                (valueValue + "=e.target.files[0];$RekenBase.importData(e.target, ()=>{this.nextTick()}, "+transformerFunctionReference+")") :
                                (elem.tagName === 'SELECT' && elem.hasAttribute('multiple')) ?
                                "$RekenBase.updateSelectModel(e.target,"+value+")":
                                (valueValue + "=$RekenBase.typedReturn(e.target," + valueValue + ");"),
                            'forContext': "let [$ctxIdx,$ctxElems] = $RekenBase.indexesInForAncestors(e.target);" + eventContext.contextString + ";",
                            "deferredUpdate": elem.type === 'file',
                            "refs" : refArray
                        })
                        break;
                    case "style":
                        controlCode.third.push("$v=`" + value + "`;if (" + elemString + ".getAttribute('style') !== $v) " + elemString + ".setAttribute('style',  $v)"); // Update DOM element with HTML Element from template string if different
                        break;

                    case "class":
                        const classPairs = value.split(';')
                        for (let classPair of classPairs) {
                            classPair = classPair.trim()
                            if (classPair === '')
                                continue // A trailing semicolon
                            let _class, _expr;
                            if (classPair.indexOf(':') >= 0) {
                                _class = classPair.substring(0, classPair.indexOf(':')).trim();
                                _expr = classPair.substring(classPair.indexOf(':') + 1);
                            }
                            else {
                                _class = _expr = classPair; //Shorthand for set class based on the name of the boolean var.
                            }
                            const newExpr = processExpression(_expr, varArray);
                            if (_expr === _class)
                                _class = newExpr;
                            _expr = newExpr

                            controlCode.third.push(elemString + ".classList.toggle('" + _class + "', !!(" + _expr + "))");
                        }
                        break;

                    case "route":
                        {
                            let [_expr, _class] = parseIfExpression(value);
                            value =  _expr

                            if (value.startsWith('/')) {
                                route = []
                                value = value.substring(1);
                            }

                            let subroute = value.split('/');
                            if (subroute.length===0)
                                subroute.push('')

                            route = route.concat(subroute)
                            value = "reken.routing_path.length>="+route.length+""
                            for (let i = 0; i < route.length; i++) {
                                if (route[i].startsWith('#')) {
                                    let routeAssignment = `let ${route[i].substring(1)} = reken.routing_path[${i}]`
                                    if (controlCode.third.indexOf(routeAssignment) < 0) {
                                        routeVars.push(routeAssignment)
                                    }
                                }
                                else
                                    value += `&&reken.routing_path[${i}] === '${route[i]}'`
                            }
                            if (_class)
                                value = _class + ':' + value
                        }
                        if (elem.dataset.if || elem.dataset.if) {
                            elem.$routeValue = value;
                            continue;
                        }

                        // Notice we drop into the if case to process the routing expression

                        case "if":
                        {
                            let [_expr, _class] = parseIfExpression(value);
                            _expr = processExpression(_expr, varArray)
    
                            let [_routeExpr, _routeClass] = parseIfExpression(elem.$routeValue);

                            if (_routeExpr) //if we have a route as well then merge the route and if expressions.
                                value = `(${_expr})&&(${_routeExpr})`
                            else
                                value = _expr;

                            if (_class || _routeClass) {
                                if (_class)
                                    controlCode.third.push(elemString + ".classList.toggle('" + _class + "', !!(" + _expr + "))");
                                if (_routeClass)
                                    controlCode.third.push(elemString + ".classList.toggle('" + _routeClass + "', !!(" + _routeExpr + "))");
                            }
                            else {
                                controlCode.third.push("if ("+elemString + ".style.display != 'none')"+ elemString + ".$save_display = " + elemString + ".style.display");
                                controlCode.third.push("$v=(" + value + "?"+elemString + ".$save_display??'block':'none');");
                                controlCode.third.push("if ("+elemString + ".style.display!==$v) " + elemString + ".style.display=$v;");
                            }
                            if (!elem.dataset.for) { // Elements with For process their own children
                                if (elem.dataset.if !== undefined || elem.dataset.if1 !== undefined || elem.dataset.route !== undefined)
                                    controlCode.third.push('if ('+parseIfExpression(value)[0] +') {') // Only execute controller code for children of elements with a data-if expression that is true, ie the element is shown.
                            }                    
                        }
                        break;
                    case "action": {
                        let eventName = "click";
                        let eventId = uniqueID(eventName);
                        initCode.push(compString + ".dataset.event_" + eventName + " = (" + compString + ".dataset.event_" + eventName + "??'')+'" + eventId+"'+':'");

                        const valueArray = value.split(':');
                        let handler = value;
                        let condition = null;
                        if (valueArray.length>1) {
                            condition = valueArray[0];
                            condition = processExpression(condition, varArray, "this.")
                            handler = valueArray.slice(1).join(':');
                        }

                        eventCode.push({
                            'elemId':(topForString === undefined ? compString : topForString),
                            'eventType':eventName,
                            'handlerEventCheck': "  if (!("+(condition?'('+condition+')&&':'') +"$RekenBase.isEventHandler(e.target, '"+eventName + "', '" + eventId + "'))) return;",
                            'handlerName': eventId,
                            'handlerCode':handler,
                            'forContext': "let [$ctxIdx,$ctxElems] = $RekenBase.indexesInForAncestors(e.target);" + getEventContext(elem).contextString + ";",
                            "refs" : refArray
                        })
                    }
                    break;
                    
                    case "timer": {
                        const valueArray = value.split(':');
                        let [delay, condition] = valueArray;
                        let code = undefined;
                        if (valueArray.length>2)
                            code = valueArray.slice(2).join(':');

                        if (typeof delay === 'undefined' || typeof condition === 'undefined' || typeof code === 'undefined')
                            console.error(`data-timer: [${value}] incorrect amount of arguments`)
                        else {

                            delay = processExpression(delay, varArray)
                            condition = processExpression(condition, varArray)

                            let eventName = "timer";
                            let eventId = uniqueID(eventName);
                            initCode.push(compString + ".dataset.event_" + eventName + " = '" + eventId+"'");
            
                            eventCode.push({
                                'elemId':(topForString === undefined ? compString : topForString),
                                'eventType':eventName,
                                'handlerEventCheck': "",
                                'handlerName': eventId,
                                'handlerCode':code,
                                'forContext': "let [$ctxIdx,$ctxElems] = $RekenBase.indexesInForAncestors(e.target);" + getEventContext(elem).contextString + ";",
                                "refs" : refArray
                            })
                            controlCode.third.push(`{const $l = ${elemString}, $t = ($l.$timers ??= {})`);
                            controlCode.third.push(`if ((${condition}) && !('${eventId}' in $t)) $t.${eventId} = setTimeout(()=>{this.${eventId}({'target':$l});delete $t.${eventId};this.nextTick()}, ${delay})`);
                            controlCode.third.push(`if (!(${condition}) && '${eventId}' in $t) {clearTimeout($t.${eventId}); delete $t.${eventId}}}`);
                        }
                    }
                    break;

                    case "interval": {
                        const valueArray = value.split(':');
                        let [interval, condition] = valueArray;
                        let code = undefined;
                        if (valueArray.length>2)
                            code = valueArray.slice(2).join(':');

                        if (typeof interval === 'undefined' || typeof condition === 'undefined' || typeof code === 'undefined')
                            console.error('data-interval: ['+value+'] incorrect amount of arguments')
                        else {
                            interval = processExpression(interval, varArray)
                            condition = processExpression(condition, varArray)

                            let eventName = "interval";
                            let eventId = uniqueID(eventName);
                            initCode.push(compString + ".dataset.event_" + eventName + " = '" + eventId+"'");
            
                            eventCode.push({
                                'elemId':(topForString === undefined ? compString : topForString),
                                'eventType':eventName,
                                'handlerEventCheck': "",
                                'handlerName': eventId,
                                'handlerCode':code,
                                'forContext': "let [$ctxIdx,$ctxElems] = $RekenBase.indexesInForAncestors(e.target);" + getEventContext(elem).contextString + ";",
                                "refs" : refArray
                            })
                            controlCode.third.push(`{const $l = ${elemString}, $t = ($l.$intervals ??= {})`);
                            controlCode.third.push(`if ((${condition}) && !('${eventId}' in $t)) $t.${eventId} = setInterval(()=>{this.${eventId}({'target':$l});this.nextTick()}, ${interval})`);
                            controlCode.third.push(`if (!(${condition}) && '${eventId}' in $t) {clearInterval($t.${eventId}); delete $t.${eventId}}}`);
                        }
                        break;
                    }

                    case "for":
                        if (topForString === undefined) {
                            topForString = elemString
                            refArray = [];
                        }

                        initCode.push(compString + ".dataset.leafCount=" + elem.children.length);

                        if ((elem.dataset.if !== undefined || elem.dataset.if1 !== undefined) && elem.children.length>0) {
                            controlCode.third.push(indent+'if ('+ parseIfExpression(elem.dataset.if)[0] +') {') // Only execute controller code for children of elements with a data-if expression that is true, ie the element is shown.
                            indent = '  ' + indent
                        }
            
                        let chunks = value.split(":");
                        let _var = chunks[0];
                        let _data = chunks[1];
                        let start = chunks.length>3?chunks[2]:undefined;
                        let end = chunks.length>3?chunks[3]:chunks[2]

                        let _arrayName = uniqueID('arr');

                        if (isNaN(_data)) {
                            _data = processExpression(_data, varArray);
                            controlCode.third.push(indent+"$arrVar = "+_data);
                            controlCode.third.push(indent+"if (typeof $arrVar === 'undefined')$arrVar=0;");
                            controlCode.third.push(indent+'let ' +_arrayName + ' = (typeof ($arrVar) !== "number"?'+_data+': new Array(parseInt($arrVar)))');
                        }
                        else
                            controlCode.third.push(indent+'let '+ _arrayName + ' = new Array(parseInt(' + _data + '))');

                        const _forStop = uniqueID("forStop");
                        controlCode.third.push(indent+'const '+_forStop + ' = Math.min('+_arrayName+'.length,' + (end??_arrayName+'.length')+ ') - '+(start??'0'));
                        controlCode.third.push(indent+'$RekenBase.updateForChildren($RekenBase.classRegistry, ' + elemString + ',' + _arrayName + ', ' + elem.children.length + ', '+ _forStop +')');

                        // At runtime loop thru the direct children
                        let _forVar = uniqueID("forElem");
                        let _forIndex = uniqueID("counter");

                        const _forRoot = uniqueID("forRoot");
                        controlCode.third.push(indent+"const "+_forRoot+ " = " + elemString);
                        const _rootItemCount = uniqueID("rootItemCount");
                        controlCode.third.push(indent+"const "+_rootItemCount+ " = " + _forRoot +".children.length/"+elem.children.length);
                        controlCode.third.push(indent+"for (let " + _forIndex + "=0;"+_forIndex+"<" + _forStop+";"+_forIndex+"++){");
                        controlCode.third.push(indent+"let " + _var + "= {index:" + _forIndex + ", length:" + _forStop + ", itemLength:" + _arrayName + ".length, item:" + _arrayName + "[" + _forIndex + "+" + (start??"0") +"],itemIndex:"+_forIndex + "+" + (start??"0")+"}"); // Set the var context
                        
                        if (forVars.split(',').indexOf(_var)<0)
                            forVars += (forVars!=''?',':'') + _var
                        controlCode.third.push(indent+"let "+ _forVar)
                        let i = 0;
                        for (let child of elem.children) { // Only execute controller code for children of elements with a data-if expression that is true, ie the element is shown.
                            controlCode.third.push(indent+ _forVar + " = " + elemString+getChildString(_forIndex+"*"+elem.children.length+"+"+i))
                            buildClasses(false, elem.children[i], _forVar, compString+getChildString(i), topForString, definition, initCode, controlCode, eventCode, styles, route, routeVars, forVars, refArray, varArray)
                            i++;
                        }
                        controlCode.third.push(indent+'}' + '// End loop ' + _forIndex);

                        if ((elem.dataset.if !== undefined || elem.dataset.if1 !== undefined) && elem.children.length>0) {
                            indent = indent.substring(2);
                            controlCode.third.push(indent+'}') //Close if statement
                        }
                        break;

                    case "calc":
                        if (elem.tagName === 'SCRIPT')
                            controlCode.second.push(indent+elem.textContent.trim());
                        else
                            controlCode.third.push("elem = "+ elemString + ";" + value + ";"); // Update DOM element with HTML Element from template string if different
                        break;

                    case "var":
                            let declarations = value.trim().split(';');
                            let newDeclarations = [];
                            for (let d of declarations) {
                                let decl = d.trim();
                                if (decl === '')
                                    continue;
                                if (!(decl.startsWith('let ') || decl.startsWith('const ') || decl.startsWith('var ')))
                                    decl = 'let ' + decl;
                                newDeclarations.push(decl);
                            }
                            varArray.push(...newDeclarations);
                            break;
                    case "component":
                        topForString = undefined; //Reset the outermost for-loop.
                        let className = value;
                        let compInitCode = [];
                        //first array contains all generated ref code
                        //second array contains all the script code
                        //third array contains all the remaining code
                        let compControlCode = {first:[],second:[],third:[]};
                        let compEventCode = [];
                        varArray = [];
                        buildClasses(true, elem, "this.$root", "this.$root", topForString, definition, compInitCode, compControlCode, compEventCode, styles, route, routeVars, forVars, refArray, varArray)

                        if (elem.dataset.for === undefined) { // Process the children unless the component definition also has a for loop, then the children will be processed there.
                            let i = 0;
                            for (let child of elem.children) { // Only execute controller code for children of elements with a data-if expression that is true, ie the element is shown.
                                let elemString = "this.$root"
                                buildClasses(false, child, elemString+getChildString(i), elemString+getChildString(i), topForString, definition, compInitCode, compControlCode, compEventCode, styles, route, routeVars, forVars, refArray, varArray)
                                i++
                            }
                            if (elem.dataset.if !== undefined) {
                                compControlCode.third.push('}') //Close if statement
                            }
                        }
                        if (!generatedClass[value] || !generatedClass[value+'_static'] || elem.dataset.hasSlot=='true' || forVars != '') {
                            if (!generatedClass[value]) { //Create base class
                                const [compDefinition, compStyle] = generateComponentClass(value, value, compInitCode, compControlCode, compEventCode, routeVars, "", varArray)
                                styles.push(...compStyle);
                                definition.push(...compDefinition)
                                definition.push(`$RekenBase.classRegistry['${className}']=${(className=='$main'?'':'$')+className.replace('-','_')}`)
                                generatedClass[className] = true;        
                            }
                            if (elem.dataset.hasSlot=='true' || forVars != '') {
                                className = uniqueID(value);
                                const [compDefinition, compStyle] = generateComponentClass(className, value, compInitCode, compControlCode, compEventCode, routeVars, forVars, varArray)
                                definition.push(...compDefinition)
                                definition.push(`$RekenBase.classRegistry['${className}']=${(className=='$main'?'':'$')+className.replace('-','_')}`)
                                generatedClass[className] = true;
                            }
                            else {
                                if (value !== '$main') {
                                    className = value+'_static';
                                    if (!generatedClass[className]) {
                                        const [compDefinition, compStyle] = generateComponentClass(className, value, compInitCode, compControlCode, compEventCode, routeVars, forVars, varArray)
                                        definition.push(...compDefinition)
                                        definition.push(`$RekenBase.classRegistry['${className}']=${(className=='$main'?'':'$')+className.replace('-','_')}`)
                                        generatedClass[className] = true;
                                    }
                                }
                            }
                        }
                        else {
                            className = value+'_static'
                        }
                        elem.dataset.className = className;

                        //Add code for class initialization, root component instances in setup, childcomponent instances in class definition
                        initCode.push(`    ${compString}.$class = new ${(className=='$main'?'':'$')+className.replace('-','_')}(${compString})`)

                        controlCode.third.push("    {"); 
                        let args = []
                        for (let attr of Object.keys(elem.dataset)) {
                            if (attr.startsWith("arg") || attr.startsWith('bind')) {
                                let arg = attr.substring(3).toLowerCase()
                                if (attr.startsWith('bind'))
                                    arg = attr.substring(4).toLowerCase()
                                let value = elem.dataset[attr]
                                value = processExpression(value, varArray);

                                //Check if variable
                                let argValue = uniqueID('arg');
                                if (/^[a-zA-Z_$][0-9a-zA-Z_$.\[\]\']*$/.test(value)) {
                                    if (isReservedWord(value))
                                        controlCode.third.push("      let " + argValue + " = '"+value+"'")
                                    else if (value.indexOf('\'')>0)
                                        controlCode.third.push("      let " + argValue + " = "+value+"") //If it contains a single quote, assume it will be a object qualifier
                                    else if (varArray.find((elem)=>elem.indexOf(value.split(' ')[1])>=0)) {
                                        controlCode.third.push("      let " + argValue + " = "+value+"")
                                    }
                                    else
                                        controlCode.third.push("      let " + argValue + " = ((typeof " + value + "!== 'undefined' && !(" + value + " instanceof Element))||typeof "+value+"=='function'?"+value+":'"+value+"')")
                                }
                                    //Check if number
                                else if (!isNaN(value)) {
                                    controlCode.third.push("      let " + argValue + ' = ' +value)
                                }
                                //Otherwise template string
                                else
                                    controlCode.third.push("      let " + argValue + " = `"+value+"`")

                                args.push(`${arg}:${argValue}`)
                                
                            }
                        }
                        let _stringArgs = args.join(',');
                        if (args.length > 0)
                            _stringArgs += ','
                        _stringArgs += forVars
                        controlCode.third.push(`      ${elemString}.$class.controller({${_stringArgs}})`)
                        controlCode.third.push('    }')
                        break;

                    case "rest": {
                        let _array = value.substring(0, value.indexOf(':'));
                        let _url = value.substring(value.indexOf(':') + 1);
                        let path = '';
                        let nextTokenIndex = _url.indexOf(':')

                        if (nextTokenIndex == 0)
                            _url = _url.substring(1);

                        if (nextTokenIndex > 0 && !(_url.startsWith('http')||_url.startsWith('${'))) {
                            path = (_url.startsWith('[')?'':'.') + _url.substring(0, nextTokenIndex);
                            _url = _url.substring(nextTokenIndex + 1);
                        }
                        // get rest options if available
                        let options = '{}'
                        if (elem.dataset.restOptions) {
                            options = elem.dataset.restOptions
                        }
                        if (elem.dataset.restOptions1) {
                            options = elem.dataset.restOptions1
                        }
                        options = processExpression(options, varArray)
                        const [isDeclaration, assignment, variable] = parseDeclaration(_array);
                        if (isDeclaration) {
                            _array = variable;
                            varArray.push(assignment)
                        }
                        controlCode.third.push("    $RekenBase.processRestCall(" + elemString + ",`" + _url + "`, "+options+", (js)=>{"+ " if ((this instanceof $main && !"+isDeclaration+") || !this.hasOwnProperty('"+_array+"')) " + _array + "=js" + path + "; else this." + _array + "=js" + path +";$mainInstance.controller({})})");
                        break;
                    }
                    case "stream": {
                        // variable:url or variable:path:url, like data-rest
                        let _variable = value.substring(0, value.indexOf(':'));
                        let _streamUrl = value.substring(value.indexOf(':') + 1);
                        let _streamPath = '';
                        let _nextToken = _streamUrl.indexOf(':')

                        if (_nextToken == 0)
                            _streamUrl = _streamUrl.substring(1);

                        if (_nextToken > 0 && !/^(https?:|wss?:|\$\{)/i.test(_streamUrl)) {
                            _streamPath = (_streamUrl.startsWith('[')?'':'.') + _streamUrl.substring(0, _nextToken);
                            _streamUrl = _streamUrl.substring(_nextToken + 1);
                        }
                        let _streamOptions = '{}'
                        if (elem.dataset.streamOptions) {
                            _streamOptions = elem.dataset.streamOptions
                        }
                        if (elem.dataset.streamOptions1) {
                            _streamOptions = elem.dataset.streamOptions1
                        }
                        if (/^[A-Za-z_$][\w$]*$/.test(_streamOptions))
                            streamOptionVars.add(_streamOptions)
                        _streamOptions = processExpression(_streamOptions, varArray)
                        const [isStreamDeclaration, streamAssignment, streamVariable] = parseDeclaration(_variable);
                        if (isStreamDeclaration) {
                            _variable = streamVariable;
                            varArray.push(streamAssignment)
                        }
                        // The variable lives in this scope, or on the component instance
                        const bare = "((this instanceof $main && !" + isStreamDeclaration + ") || !this.hasOwnProperty('" + _variable + "'))"
                        controlCode.third.push("    $RekenBase.processStream(" + elemString + ",`" + _streamUrl + "`, " + _streamOptions + ", (js)=>{"
                            + " const $next = $RekenBase.streamValue(" + bare + " ? " + _variable + " : this." + _variable + ", js" + _streamPath + ");"
                            + " if (" + bare + ") " + _variable + "=$next; else this." + _variable + "=$next;"
                            + " this.nextFrame()})");
                        break;
                    }
                    default: {
                        if (key.startsWith('attr') || (key.startsWith('attr1') && !componentRoot)) {
                            let _attr = lowercaseFirstLetter(key.substring(key.startsWith('attr1')?5:4));
                            if (_attr.startsWith('data') || _attr.startsWith('aria'))
                                _attr = capCharToHyphen(_attr)
                            if (booleanAttrs.includes(_attr.toLowerCase()))
                                controlCode.third.push("if ("+value+"){" + elemString + ".setAttribute('" + _attr + "', `" + value + "`)}else{"+elemString + ".removeAttribute('" + _attr + "')}")
                            else
                            controlCode.third.push("if (" + elemString + ".getAttribute('" + _attr + "') !== `" + value + "`) " + elemString + ".setAttribute('" + _attr + "', `" + value + "`)");
                        }
                        else if (key.startsWith('on') || (key.startsWith('on1') && !componentRoot)) {
                            let eventName = key.substring(key.startsWith('on1')?3:2).toLowerCase();
                            const valueArray = value.split(':');
                            let handler = value;
                            let condition = null;
                            if (valueArray.length>1) {
                                condition = valueArray[0];
                                condition = processExpression(condition, varArray, "this.")
                                handler = valueArray.slice(1).join(':');
                            }

                            let eventId = uniqueID(eventName);
                            initCode.push(compString + ".dataset.event_" + eventName + " = '" + eventId+"'");

                            if (componentRoot && key.startsWith('on1Bind')) {
                                continue; // Skip bind events for root component
                            }

                            eventCode.push({
                                'elemId':(topForString === undefined ? compString : topForString),
                                'eventType':eventName,
                                'handlerEventCheck': "  if (!("+(condition?'('+condition+')&&':'') +"$RekenBase.isEventHandler(e.target, '"+eventName + "', '" + eventId + "'))) return;",
                                'handlerName': eventId,
                                'handlerCode':handler,
                                'forContext': "let [$ctxIdx,$ctxElems] = $RekenBase.indexesInForAncestors(e.target);" + getEventContext(elem).contextString + ";",
                                "refs" : refArray
                            })
                        }
                    }
                }
            }
        }
        if (!elem.dataset.component && !elem.dataset.for) { // Elements with Component and For process their own children
            let i = 0;
            for (let child of elem.children) { 
                buildClasses(false, child, elemString +getChildString(i), compString +getChildString(i), topForString, definition, initCode, controlCode, eventCode, styles, route, routeVars, forVars, refArray, varArray)
                i++
            }
            if (elem.dataset.if !== undefined || elem.dataset.route !== undefined)
                controlCode.third.push('} else {$RekenBase.disableTimers('+elemString+')}')
            }
        else {
            if (elem.dataset.if1 != undefined && !componentRoot) {
                controlCode.third.push('} else {$RekenBase.disableTimers('+elemString+')}')
            }
        }        
    }
    // Used to convert dataset attribute names back to html attribute name
    const capCharToHyphen = (string) => {
        let newString = ''
        for (const l of string) {
            
            if (l.match(/[a-z]/i) && l === l.toUpperCase() && newString.length>0) {
                newString += '-'
            }
            newString += l.toLowerCase();
        }
        return newString;
    }
    const lowercaseFirstLetter = (string) => {
        return string.charAt(0).toLowerCase() + string.slice(1);
    }

    const processComponentReferences = (elem) => {
        //Process component references
        if (elem.tagName != 'TEMPLATE' && 'component' in elem.dataset) {
            let component = getComponent(elem.dataset.component)
            if (component != null) { //Should be there unless component definition does not exist.
                for (let child of elem.children) {
                    processComponentReferences(child)
                }

                // Find all the named slots first
                const _slotElements = component.querySelectorAll('slot[name]')
                for (let i = 0; i < _slotElements.length; i++) {
                    component.dataset.hasSlot='true'
                    let _beforeElement = _slotElements[i];
                    //Find an node with the name in the element
                    let slotContent = elem.querySelector(`[slot=${_beforeElement.getAttribute('name')}]`)
                    if (slotContent != null) {
                        _beforeElement.parentElement.insertBefore(slotContent, _beforeElement)
                        _beforeElement.parentElement.removeChild(_beforeElement);
                    }
                }
                const _slotElement = component.querySelector('slot')
                if (_slotElement !=null && elem.childNodes.length > 0) { // Process slot
                    component.dataset.hasSlot='true'

                    let _beforeElement = _slotElement;
                    for (let i = elem.childNodes.length-1; i >= 0; i--) {
                        let child = elem.childNodes[i];
                        const childTag =  child.tagName;
                        if (typeof childTag !== 'undefined' && svgTags.indexOf(childTag.toLocaleLowerCase())>=0) {
                            const newChild = document.createElementNS("http://www.w3.org/2000/svg", childTag.toLocaleLowerCase())
                            newChild.innerHTML = child.innerHTML;
                            for (const attr of child.getAttributeNames()) {
                                newChild.setAttribute(attr, child.getAttribute(attr))
                            }

                            child = newChild;
                        }

                        _slotElement.parentElement.insertBefore(child, _beforeElement)
                        _beforeElement = child;
                    }
                    _slotElement.parentElement.removeChild(_slotElement)
                }
                let instanceAttributes = ['data-ref', 'data-action', 'data-style', 'data-class', 'data-if', 'data-timer', 'data-interval',
                                            'data-route', 'data-rest', 'data-rest-options', 'data-stream', 'data-stream-options', 'data-calc', 'data-var']
                for (let attr of elem.getAttributeNames()) { //Copy the attributes
                    if (instanceAttributes.indexOf(attr)>=0) {
                        component.setAttribute(attr+'1', elem.getAttribute(attr))
                        continue;
                    }
                    if (attr.startsWith('data-on')) {
                        component.setAttribute('data-on1'+attr.substring(7), elem.getAttribute(attr))
                        continue;
                    }
                    if (attr.startsWith('data-attr')) {
                        component.setAttribute('data-attr1'+attr.substring(9), elem.getAttribute(attr))
                        continue;
                    }
                    if (component.getAttribute(attr)==null) {
                        if (elem.getAttribute(attr)!=null) {
                            component.setAttribute(attr, elem.getAttribute(attr))
                        }
                    }
                    else {
                        if (attr.startsWith('data-arg') || attr.startsWith('data-bind'))
                            component.setAttribute(attr, elem.getAttribute(attr))
                        if (attr == 'class')
                            component.classList.add(elem.getAttribute('class'))                        
                    }
                }
                elem.parentElement.replaceChild(component, elem)
            }
        }
        else {
            for (let child of elem.children) {
                processComponentReferences(child)
            }
        }
    }
    const getComponent = (componentName) => {
        let component = componentRegistry[componentName];
        if (component === undefined) {
            let template = document.querySelector(`template[data-component='${componentName}']`)
            if (template == null || template.content == null || template.content.children.length == 0) {
                console.error(`Component ${componentName}: no component definition found`)
                return null;
            }
            for (let elem of template.content.children) {
                if (elem.tagName !== 'STYLE' && elem.tagName !== 'SCRIPT') {
                    const tagName = elem.tagName.toLocaleLowerCase();
                    if (svgTags.indexOf(tagName)>=0) {
                        component = document.createElementNS("http://www.w3.org/2000/svg", tagName);
                        component.innerHTML = elem.innerHTML;
                        for (let attrName of elem.getAttributeNames()) {
                            component.setAttribute(attrName, elem.getAttribute(attrName));
                        }
                    }
                    else {
                        component = elem;
                    }
                    break;
                }
            }
            processComponentReferences(component) // Process component children
            component.setAttribute('data-component', componentName)
            componentRegistry[componentName] = component;
        }
        let componentClone = component.cloneNode(true);
        return componentClone;
    }

    const generateComponentClass = (componentName, templateName, compInitCode, compControlCode, compEventCode, routeVars, forVars, varArray) => {
        let templateElement = document.querySelector("template[data-component='"+templateName+"']")

        const isBaseClass = (componentName == templateName || componentName == '$main')
        let output = []

        // State initialization
        const [stateVars, initCode] = getStateVars(templateElement, varArray)
        stateVars.push("$root")

        // Get comp arguments
        const initArgs = getInitParams(templateElement, 'arg')
        const initBinds = getInitParams(templateElement, 'bind')
        // Create a list of bind names from the bind default assignment declarations
        const bindKeys = initBinds.map(paramAssign => paramAssign.substring(0,paramAssign.indexOf('=')))
        const initParams = [...initArgs, ...initBinds]
        // Create a list of parameter names from the parameter default assignment declarations
        const paramKeys = initParams.map(paramAssign => paramAssign.substring(0,paramAssign.indexOf('=')))
        // Add method calls
        const [methods, methodCode] = getMethods(templateElement, stateVars, initParams)


        // Build constructor
        output.push('//==============================================================================')
        output.push(`class ${(componentName=='$main'?'':'$')+componentName.replace('-', '_')} extends ${isBaseClass?'$RekenBase':'$'+templateName.replace('-','_')} {`);

        if (isBaseClass && componentName != '$main') {
            output.push(...methodCode)
            output.push('  constructor($root) {');
            output.push('  super($root)');
        
            output.push('    this.$root = $root;');

        
            output.push(...initCode)
            for (let _var of stateVars.filter((_v)=>_v!='$root'))
                output.push(`    this.${_var} = ${_var}`)

            output.push('  }')

            output.push('  }');
            return [output, getStyle(templateElement)]
        }
            
        output.push('  constructor($root) {');
        output.push('  super($root)');

        output.push('    this.$root = $root;');

        if (componentName == '$main') {
            output.push(...initCode)
            for (let _var of stateVars.filter((_v)=>_v!='$root'))
                output.push(`    this.${_var} = ${_var}`)

        }
        // Add references to top descendant classes
        output.push(...compInitCode)

        //Add event registrations
        for (let event of compEventCode) {
            // An event that does not bubble never reaches a listener on a parent, and for an element inside a data-for the
            // listener is on the parent, so those are listened for in the capture phase.
            const capture = $RekenBase.nonBubblingEvents.includes(event.eventType) ? ", true" : ""
            output.push('    '+event.elemId + ".addEventListener('" + event.eventType + "', event => this."+event.handlerName+"(event)"+capture+")");
        }
        output.push('  }')

        // Create static factory method
        output.push('  static createInstance(elem) {')
        output.push(`    return new ${(componentName=='$main'?'':'$')+componentName.replace('-', '_')}(elem);`)
        output.push('  }')
        
        let stringParams = initParams.join(',')
        if (initParams.length > 0)
            stringParams+=','
        stringParams += forVars

        // Build controller
        output.push(`  controller({${stringParams}}) {`)

        // if (componentName === '$main')
        //     output.push('console.time("controller")');

        for (let _var of stateVars)
            output.push(`    let ${_var} = this.${_var}`)
        
        for (let _method of methods)
            output.push(_method)

        if (componentName === '$main') {
            for (let _routeVar of routeVars) {
                output.push("    "+_routeVar)
            }
        }

        //inject script code
        output.push(...getScript(templateElement))

        output.push(...compControlCode.first)
        if (compControlCode.third.length+compControlCode.second.length>0) {
            output.push('    let $v, elem, $arrVar')
            output.push(...compControlCode.second)
            output.push(...compControlCode.third)
        }

        // save potentially updated argument state
        for (let paramAssign of initParams) {
            let param = paramAssign.substring(0,paramAssign.indexOf('='))
            output.push("    this." + param +" = " + param) 
        }

        // save potentially updated member state
        for (let _var of stateVars.filter((_v)=>_v!='$root'))
            output.push(`    this.${_var} = ${_var}`)

        // if (componentName === '$main')
        //     output.push('console.timeEnd("controller")');

        output.push('  }')

        // Build event handlers
        for (let event of compEventCode) {
            output.push("  "+ event.handlerName+"(e) {")
            if ((event.handlerEventCheck??'').trim()!=='') {
                output.push("  " + event.handlerEventCheck);
            }
            output.push("    let $elem");

            // set state vars
            for (let _var of stateVars)
                output.push(`    let ${_var} = this.${_var}`)

            for (let param of paramKeys)
                output.push("    let " + param +" = this." + param) 

            for (let _routeVar of routeVars) {
                output.push("    "+_routeVar)
            }
            
            for (let _method of methods)
                output.push(_method)


            //Add for loop context(s)
            output.push("    " + event.forContext);

            //Add reference code if there are any.
            if (event.refs) {
                event.refs.forEach((ref) => {
                    const [value, elemString] = ref;
                    output.push(`    ${value} = $elem${elemString===''?'':'.'}${elemString}`);
                })
            }

            // A handler with await runs as an async closure. Its state is saved when the first await is reached
            // and again when it settles, so the page can show the state set before the await.
            const isAsyncHandler = /\bawait\b/.test(event.handlerCode)
            const saveCode = []
            //Notify if value argument has changed
            for (let valueVar of bindKeys) {
                saveCode.push("    if ("+valueVar+"!==this."+valueVar+") $root.dispatchEvent(new CustomEvent('bind_"+valueVar+"', {detail:{'value':"+valueVar+"},bubbles: true}))");
            }
            for (let _var of stateVars.filter((_v)=>_v!='$root'))
                saveCode.push(`    this.${_var} = ${_var}`)

            //Add event handler code
            if (isAsyncHandler) {
                output.push("    const $save = () => {")
                output.push(...saveCode)
                output.push("    }")
                output.push("    const $handlerPromise = (async () => {")
                output.push("    " + event.handlerCode)
                output.push("    })()")
                output.push("    $save()")
                output.push("    this.nextTick()")
                output.push("    $RekenBase.trackHandler($handlerPromise, () => { $save(); this.nextTick() })")
                output.push("  }");
                continue;
            }
            output.push("    " + event.handlerCode)   
            output.push(...saveCode)

            if (!(event.deferredUpdate || event.eventType === 'timer'|| event.eventType === 'interval')) 
                output.push("    this.nextTick()");
            output.push("  }");
        }

        //end class
        output.push('}')
        return [output, getStyle(templateElement)]
    }
    
    // Load first template script and isolate the state variables.
    // A line that starts a component method: 'function name(' or 'async function name('
    const isFunctionLine = (line) => /^(async\s+)?function\b/.test(line)

    const getStateVars = (templateElement, varArray) => {
        let stateVars = []
        let initCode = []
        if (templateElement) {
            let scriptElement = templateElement.content.querySelector('script')
            if (scriptElement != null && !scriptElement.hasAttribute('data-calc') && scriptElement.childNodes.length>0) {
                let _code =  scriptElement.textContent.split(/\r?\n/); // Create array of state init code.
                for (let line of _code) {
                    line = line.trim()
                    if (isFunctionLine(line))
                        break;
                    if (line == '' || !(line.startsWith('let') || line.startsWith('const')))
                        continue;
                    initCode.push('    '+line); // Add state init code to class constructor
                    let assignment = line.split(/=? /) // If assigment add it is a class member and initialize
                    let _var = assignment[1];
                    stateVars.push(_var)
                }
            }
        }
        for (let val of varArray) {
            initCode.push('    '+val);

            stateVars.push(val.split("=")[0].split(' ')[1])
        }
        return [stateVars, initCode]
    }
    // Load first template script and isolate the function methods
    const getMethods = (templateElement, stateVars, initArgs) => {
        let methods = []
        methods.push('    let dispatch = (type, content)=>this.dispatch(type, content)')

        let initCode = []
        let beforeFunctions = true;
        if (templateElement) {
            let scriptElement = templateElement.content.querySelector('script')
            if (scriptElement != null && !scriptElement.hasAttribute('data-calc') && scriptElement.childNodes.length>0) {
                let _code =  scriptElement.textContent.split(/\r?\n/); // Create array of state init code.
                for (let line of _code) {
                    line = line.trim()
                    if (isFunctionLine(line)) {
                        beforeFunctions = false
                        const asyncPrefix = /^async\s/.test(line) ? 'async ' : ''
                        line = line.replace(/^(async\s+)?function/, '')
                        let _funcName = line.substring(0,line.indexOf('(')).trim()
                        let _params = line.substring(_funcName.length+1, line.indexOf(')')+1).trim()

                        initCode.push('  '+asyncPrefix+line.trim()); // Add method declaration to the class
                        for (let _var of stateVars)
                            initCode.push(`    let ${_var} = this.${_var}`)

                        for (let _method of methods)
                            initCode.push('  '+_method)


                        for (let argAssign of initArgs) { // Comp arguments
                            let arg = argAssign.substring(0,argAssign.indexOf('='))
                            initCode.push("  let " + arg +" = this." + arg) 
                        }
                        methods.push(`let ${_funcName} = ${_params}=>this.${_funcName}${_params}`)
                        continue;
                    }
                    if (beforeFunctions)
                        continue;
                    initCode.push('    '+line); // Add state init code to class constructor
                }
            }
        }
        return [methods, initCode]
    }

    // Find the component arguments
    const getInitParams = (templateElement, paramType, withValue=true, separator='=') => {
        let args = []
        if (templateElement) {
            for (let attr of Object.keys(templateElement.dataset)) {
                if (attr.startsWith(paramType)) {
                    let arg = attr.substring(paramType.length).toLowerCase()
                    if (withValue) {
                        let value = templateElement.dataset[attr]
                        if (value != "")
                            arg += `${separator}${isNaN(value)?"'"+value+"'":value}`
                        else
                            arg += `${separator}undefined` // Default is empty string
                    }
                    args.push(arg)
                }
            }
        }
        return args
    }
    // Find the first style tag for a component and prepend with the component selector
    const getStyle = (templateElement) => {
        if (templateElement && templateElement.content.querySelector('style')) {
            let rekenStyle = templateElement.content.querySelector('style')
            if (rekenStyle != null && rekenStyle.textContent) {
                let componentName = templateElement.dataset.component;
                let _styleLines =  rekenStyle.textContent.split(/\r?\n/); // Create array of styles
                for (let i = 0; i < _styleLines.length; i++) {
                    if (_styleLines[i].indexOf('{')>0 && _styleLines[i].indexOf('@')<0) {
                        let selectors = _styleLines[i].split(',');
                        let selectorArray = []
                        for (let selector of selectors) {
                            let _hostPosition = selector.indexOf(':host')
                            if (_hostPosition >= 0)
                                selector = selector.substring(_hostPosition+5)
                            let _selector = selector.trim();
                            if ('.#[:'.indexOf(_selector[0])<0) _selector = ' '+_selector;
                            selector = `[data-component=${componentName}]` + _selector;
                            selectorArray.push(selector);
                        }
                        _styleLines[i]=selectorArray.join(',')
                    }
                }
                return _styleLines;
            }
        }
        return [];
    }
    // Find the first script tag for a component and return javascript
    const getScript = (templateElement) => {
        if (templateElement && templateElement.content.querySelector('script[data-calc]')) {
            let rekenScript = templateElement.content.querySelector('script[data-calc]')
            if (rekenScript != null && rekenScript.textContent) {
                let _scriptLines =  rekenScript.textContent.split(/\r?\n/); // Create of script lines
                return _scriptLines
            }
        }
        return [];
    }

    // Generates the code that sets up the context before the event code gets executed.
    const getEventContext = (elem, eventContext) => {
        if (typeof eventContext === 'undefined') {
            eventContext = {};
            eventContext.idx = 0;
            eventContext.contextString = '';
            eventContext.source = elem; // the element with the handler, for messages
        }
        let _parent = elem.parentElement;
        if (_parent != null) {        
            getEventContext(_parent, eventContext); 

            if (typeof _parent.dataset.for !== 'undefined') {
                eventContext.forContext = getForContext(_parent);
                const idxName  = '$ctxIdx[' + (eventContext.idx) + ']'
                const elemName = '$ctxElems[' + (eventContext.idx) + ']'
                eventContext.idx += 1;

                eventContext.forContext.idxName = idxName;
                const {forIterator, contextVar} = eventContext.forContext;

                if (contextVar === 'e') // e is the event in the handler that is generated for this element
                    throw new Error("the data-for loop variable 'e' of data-for=\"" + _parent.dataset.for + "\" collides with the event parameter e "
                        + "of an event handler (data-action or data-on-*) inside it, on " + eventContext.source.outerHTML.split('>')[0].slice(0, 120) + ">. "
                        + "Rename the loop variable, for example to 'v'.")
                let _forContextString =  "let " + contextVar + "= {index:" + idxName + "};"
                _forContextString += "if (typeof ("+ forIterator +") !== 'number' && typeof ("+ forIterator +") !== 'undefined')"+ contextVar+"['item'] = "+ forIterator  + "[" + idxName + "];"
                eventContext.contextString = eventContext.contextString + _forContextString;
                eventContext.contextString += "$elem = " + elemName + ";"
                return eventContext;
            }
        }
        return eventContext;
    }

    // Generate the code that sets up the context for when processing elements in a for loop.
    const getForContext = (forElem) => {
        let value = forElem.dataset.for;

        const chunks = value.split(':');

        let _returnObject = {
            "forIterator": chunks[1],
            "contextVar": chunks[0]
        }
        return _returnObject;
    }

    // Fetch if expression and optional class which gets set when expression is true
    const parseIfExpression = (value) => {
        if (typeof value === 'undefined')
        return [null,null];

        let _class = null;
        let _expr = value;
        if (value.indexOf(':') >= 0) {
            _class = value.substring(0, value.indexOf(':'));
            _expr = value.substring(value.indexOf(':') + 1);
        }
        return [_expr, _class];
    }

    const parseDeclaration = (string) => {
        string = string.trim();
        string = string.split(';')[0]; // Only parse the first entry, multiple entries process are out of scope for this function.
        if (['const', 'let', 'var'].includes(string.split(' ')[0])) {
          return [true, string, string.split(' ')[1].split('=')[0].trim()];
        }
    
        let startIndex;
        // Check if the assignment is not part of a comparison or arithmetic operation
        if ((startIndex = string.indexOf('=')) >= 0 && !/[=><+-/*!%]/.test(string[startIndex-1] + string[startIndex+1])) {
            let varName = string.split('=')[0].trim();
            if (/^[a-zA-Z_$][0-9a-zA-Z_$.\[\]\']*$/.test(varName)) {
                return [true, 'let ' + string, varName];
            }
        }
        return [false, string]
    }

    const processExpression = (value, varArray, prefix = "") => {
        const [isValueDeclaration, valueAssignment, valueVariable] = parseDeclaration(value);
        if (isValueDeclaration) {
            value = prefix + valueVariable;
//            if (typeof varArray !== 'undefined')
                varArray.push(valueAssignment)
        }
        return value    
    }

    let _ID = 0;
    const uniqueID = (label) => {
        return `$${label??''}` + _ID++;
    }
    const svgTags = [
        'svg',
        'altGlyph',
        'altGlyphDef',
        'altGlyphItem',
        'animate',
        'animateColor',
        'animateMotion',
        'animateTransform',
        'circle',
        'clipPath',
        'color-profile',
        'cursor',
        'defs',
        'desc',
        'ellipse',
        'feBlend',
        'feColorMatrix',
        'feComponentTransfer',
        'feComposite',
        'feConvolveMatrix',
        'feDiffuseLighting',
        'feDisplacementMap',
        'feDistantLight',
        'feFlood',
        'feFuncA',
        'feFuncB',
        'feFuncG',
        'feFuncR',
        'feGaussianBlur',
        'feImage',
        'feMerge',
        'feMergeNode',
        'feMorphology',
        'feOffset',
        'fePointLight',
        'feSpecularLighting',
        'feSpotLight',
        'feTile',
        'feTurbulence',
        'filter',
        'font',
        'font-face',
        'font-face-format',
        'font-face-name',
        'font-face-src',
        'foreignObject',
        'g',
        'glyph',
        'glyphRef',
        'hkern',
        'image',
        'line',
        'linearGradient',
        'mask',
        'metadata',
        'missing-glyph',
        'path',
        'pattern',
        'polygon',
        'polyline',
        'radialGradient',
        'rect',
        'set',
        'stop',
        'style',
        'switch',
        'symbol',
        'text',
        'textPath',
        'tref',
        'tspan',
        'use',
        'view',
        'vkern'
    ]
    const substituteShortHandComponentNames = (root, template) => {
        const compName = template.dataset.component;
        root.querySelectorAll(compName).forEach((elem)=> {
            // Find the non style, script tag
            let tagName = 'DIV'
            for (const elem of template.content.children) {
                if (elem.tagName != 'SCRIPT' && elem.tagName !== 'STYLE') {
                    tagName = elem.tagName
                    break;
                }
            }

            tagName = tagName.toLocaleLowerCase();
            const replaceElement = svgTags.indexOf(tagName)>=0?document.createElementNS("http://www.w3.org/2000/svg", tagName):document.createElement(tagName)

            for (let index = elem.attributes.length - 1; index >= 0; --index) {
                let attr = elem.attributes[index];
                if (template.hasAttribute('data-arg-'+attr.name)) {
                    replaceElement.setAttribute('data-arg-'+attr.name, elem.getAttribute(attr.name))
                    continue;
                }
                else if (template.hasAttribute('data-bind-'+attr.name)) {
                    replaceElement.setAttribute('data-bind-'+attr.name, elem.getAttribute(attr.name))
                    continue;
                }
                else {
                    if (attr.name.startsWith('data-attr')) {
                        // If a short-hand attribute is set with data-attr-xxxx then just make it an attribute data-arg-xxxx
                        const name = attr.name.substring(10);
                        if (template.hasAttribute('data-arg-'+name)) { //only useful for arg not bind as bind needs a variable name.
                            replaceElement.setAttribute('data-arg-'+name, elem.getAttribute(attr.name))
                            continue;
                        }
                    }
                    replaceElement.attributes.setNamedItem(elem.attributes[index].cloneNode());
                }
            }
            // Copy reken element content
            let beforeChild;
            for (let i = elem.childNodes.length-1; i >= 0; i--) {
                let child = elem.childNodes[i]; 
                if (replaceElement.childNodes.length == 0)
                    replaceElement.appendChild(child)
                else
                    replaceElement.insertBefore(child, beforeChild)
                beforeChild = child;
            }

            replaceElement.setAttribute('data-component', compName);
            elem.parentElement.replaceChild(replaceElement, elem);
        })
        return compName
    }

    const processShortHandComponentNames = () => {
        let componentNames = []
        document.querySelectorAll('template[data-component]').forEach((template)=> {
            // Update main DOM
            componentNames.push(substituteShortHandComponentNames(document, template))
            // Update templates
            document.querySelectorAll('template[data-component]').forEach((templateDoc)=>{
                substituteShortHandComponentNames(templateDoc.content, template)
            })
        })

        updateStyleSheetShortHandNames(componentNames);
        componentNames.sort((a,b)=>b.length-a.length)
    }

    const getChildString = (index) => index ? `.children[${index}]`:'.firstElementChild';

    const updateStyleSheetShortHandNames = (componentNames) => {
        document.querySelectorAll('head > style').forEach( style => {
            const lines = style.textContent.split('\n')
            const newLines = []
            for (let line of lines) {
                if (line.indexOf('{') >= 0) {
                    for (const name of componentNames) {
                        let nameIndex = 0;

                        while (nameIndex >= 0) {
                            nameIndex = line.indexOf(name, nameIndex)

                            if (nameIndex >= 0) {
                                if ((nameIndex == 0 || '\t ,>+~]'.indexOf(line[nameIndex-1])>=0) && '\t ,.:{>+~['.indexOf(line[nameIndex+name.length])>=0) {
                                    line = line.substring(0,nameIndex) + '[data-component='+name+']' + line.substring(nameIndex+name.length)
                                    nameIndex += ('[data-component='+name+']').length
                                }
                                else {
                                    nameIndex++;
                                }
                            }
                        }
                    }
                }
                newLines.push(line)
            }
            style.textContent = newLines.join('\n');
        })
    }
    const processIncludes = (element, path) => {
        const promiseArray = []
        element.querySelectorAll('div[data-include]').forEach(async (includeElem)=> {
            let includeName = includeElem.dataset['include']
            if (includeName) {
                if (path && !includeName.startsWith('/')) {
                    includeName = path + '/' + includeName
                }
                const fetchPromise = fetch(includeName)
                .then(response => {
                    if (response.ok) {
                        return response.text()
                    }
                    else {
                        throw Error(`${response.status} - ${response.statusText}`);
                    }
                })
                .then((html) => {
//                    includeElem.innerHTML = html;
                    const fragment = document.createRange().createContextualFragment(html);
                    includeElem.appendChild(fragment);
//
                    const pathArray = includeName.split('/');
                    if (pathArray.length>1) {
                        pathArray.pop();
                        path = pathArray.join('/')
                    };
                    return processIncludes(includeElem, path)})
                .catch(() => {
                    includeElem.textContent = `File ${includeName} not found.`
                });
                promiseArray.push(fetchPromise);
            }
        })
        return Promise.allSettled(promiseArray)
    }
 
    const _rekenInit = () => {
        function getParsedHash(hash) {
            hash = hash.split('?')[0];
            let routing_path = []
            if (hash.length>2) {
                const path = hash.substring(2)
                routing_path = path.split("/");
            }
            routing_path.push('')
            return routing_path;
        }
        reken.routing_path = getParsedHash(window.location.hash);

        window.addEventListener('hashchange', (e) => {
//            console.log('hashchange listener', window.location.hash);
            reken.routing_path = getParsedHash(window.location.hash);
            document.body.parentElement.$class.controller({})
        })

        if (!isServerGenerated()) {
            let definition = [];
            let controller = {first:[],second:[],third:[]};
            //let setup = ['_r = document.body.parentElement'];
            let setup = [];
            let styles = ['template {display:none !important;}'];

            document.body.parentElement.setAttribute('data-component', '$main')
            let refArray = []
            buildClasses(false, document.body.parentElement, "_r", "_r", undefined, definition, setup, controller, [], styles, [], [], '', refArray, [])

            if (styles.length>0) {
                const styleElem = document.createElement('style');
                styleElem.textContent = styles.join('\n')
                document.head.appendChild(styleElem);
            }

            for (const name of streamOptionVars)
                definition.push("if (typeof " + name + " === 'undefined') globalThis." + name + " = {}")
            definition.push("let $mainInstance = $main.createInstance(document.body.parentElement)")
            definition.push("document.body.parentElement.$class = $mainInstance");
            definition.push("document.body.dispatchEvent(new CustomEvent('rekeninitialized', {}))")
            definition.push("$RekenBase.firstControllerRun($mainInstance)")

            let definitionString = definition.join('\n')
            // console.log(definitionString)
            let controllerFunction = new Function('reken', definitionString);
            if (!doGenerateCode())
                controllerFunction(reken);
            if (doGenerateCode() && !isServerGenerated()) {
                var element = document.createElement('a');
                let html = document.body.parentElement.innerHTML.split('\n');
                let newHTML = []
                for (let line of html) {
                    if (line.indexOf('reken.js')>=0) {
                        line = ''
                    }
                    newHTML.push(line)
                }
                html = newHTML;
                element.setAttribute('href', 'data:text/plain;charset=utf-8,' +
                    encodeURIComponent(
                        '<html>' +
                        html.join('\n') +
                        '<script>var rkn_server_generated = true</script>'+
                        '<script src="../src/reken.js"></script>'+                  
                        '<style>\n' +
                        styles.join('\n') +
                        '</style>\n' +
                        '<script>\n' +
                        definitionString +
                        '</script>\n'+
                        '</html>'
                    ));
                    console.log(styles.join('\n'))
                    console.log(definitionString)
                
                element.setAttribute('download', document.title + '.txt');
                element.textContent = "Download Reken page controller";
                document.body.appendChild(element);
            }
        }
    }
    /* Force executing the controller, only call as last resort for example after async model updates */
    reken.force_calculate = () => {
        $RekenBase.runController(document.body.parentElement.$class)
    }
    reken.forceCalculate = () => {
        console.warn('reken.forceCalculate is deprecated; please use reken.force_calculate. [as of 0.9.2]')
        reken.force_calculate();
    }
    // Readiness gate: let the page hold back the first run of the controller until its own async work is done.
    //   reken.hold(promise)  wait for the promise (a rejection is logged, Reken then starts anyway)
    //   reken.hold()         wait until reken.start() is called
    //   reken.ready          promise that resolves once rekenready has been dispatched
    // Call hold before the module's first await, it is too late once Reken has started.
    const holds = []
    let releaseManualHold = null
    let startBegun = false
    let resolveReady
    reken.ready = new Promise(resolve => { resolveReady = resolve })
    $RekenBase.resolveReady = () => resolveReady()
    reken.hold = (promise) => {
        if (startBegun) {
            console.warn('reken.hold: Reken has already started, this hold is ignored');
        } else if (promise === undefined) {
            if (releaseManualHold === null) {
                holds.push(new Promise(resolve => { releaseManualHold = resolve }))
            }
        } else {
            holds.push(Promise.resolve(promise).catch(error => { console.error('error', error) }))
        }
        return reken
    }
    reken.start = () => {
        if (releaseManualHold !== null) {
            releaseManualHold()
            releaseManualHold = null
        }
    }
    // data-import on the html element: name:path pairs, separated by white space.
    //   <html data-import="counter:./counter.mjs stats:./stats.mjs">
    // Every module is loaded before Reken starts and its namespace is published as a global with the given
    // name, so a template can use counter.count and counter.increment().
    // A call to a function of the module from a template schedules a recalculation, after the returned promise
    // has settled when it is an async function, so the page follows without calling reken.force_calculate().
    const scheduleRecalculation = () => {
        document.body.parentElement.$class?.nextTick()
    }
    const wrapNamespace = (namespace) => {
        const wrappers = new WeakMap()
        return new Proxy(namespace, {
            get(target, property) {
                const value = target[property]
                if (typeof value !== 'function')
                    return value
                if (!wrappers.has(value)) {
                    // A Proxy and not a wrapper function, so a class keeps working with new, static members and instanceof
                    wrappers.set(value, new Proxy(value, {
                        apply(fn, thisArgument, args) {
                            const result = Reflect.apply(fn, target, args)
                            // A binding that calls a function runs inside a recalculation, do not start another one
                            if (!$RekenBase.calculating) {
                                if (result && typeof result.then === 'function')
                                    result.then(scheduleRecalculation, scheduleRecalculation)
                                scheduleRecalculation()
                            }
                            return result
                        }
                    }))
                }
                return wrappers.get(value)
            }
        })
    }
    const importModules = async (specification) => {
        const entries = specification.trim().split(/\s+/).filter(entry => entry !== '')
        await Promise.all(entries.map(async (entry) => {
            const colon = entry.indexOf(':')
            const name = colon > 0 ? entry.substring(0, colon) : ''
            const path = entry.substring(colon + 1)
            if (!/^[A-Za-z_$][\w$]*$/.test(name) || path === '') {
                console.warn(`reken data-import: "${entry}" is not a name:path pair with a valid name, it is skipped`)
                return
            }
            if (name in globalThis) {
                console.warn(`reken data-import: "${name}" already exists as a global, it is skipped`)
                return
            }
            let namespace
            try {
                // Resolve against the page, import() alone would resolve against this script
                namespace = await import(new URL(path, document.baseURI).href)
            } catch (error) {
                console.error(`reken data-import: could not load "${name}" from ${path}`, error)
                return
            }
            if (name in globalThis) {
                console.warn(`reken data-import: "${name}" was defined while its module loaded, it is skipped`)
                return
            }
            globalThis[name] = wrapNamespace(namespace)
        }))
    }
    const waitForHolds = async () => {
        // Module scripts run after the page has been parsed, so give them the chance to call reken.hold first.
        // A module script that comes after this script in the page cannot be seen yet: mark the page with
        // <html data-reken-hold> in that case.
        if (document.readyState === 'loading' &&
            (document.querySelector('script[type="module"]') || document.documentElement.hasAttribute('data-reken-hold'))) {
            await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once: true}))
        }
        let seen = 0
        while (seen < holds.length) {
            const batch = holds.slice(seen)
            seen = holds.length
            await Promise.all(batch)
        }
        startBegun = true
    }

    // Export the reken global object
    globalThis.reken = reken;
    // The generated code refers to $RekenBase as a global; a class declaration is not a property of globalThis
    // (and is not global at all when this file is loaded as a module), so publish it explicitly.
    globalThis.$RekenBase = $RekenBase;

    if (!isServerGenerated()) {
        const importSpecification = document.documentElement.getAttribute('data-import')
        if (importSpecification)
            reken.hold(importModules(importSpecification))
        processIncludes(document.body.parentElement)
        .then(waitForHolds)
        .then((result) => {
            if (!isServerGenerated()) {
                processShortHandComponentNames();
                processComponentReferences(document.body.parentElement);
            }
            _rekenInit();
        })
        .catch((error) => {
            $RekenBase.startFailed(error)
        });
    }
}