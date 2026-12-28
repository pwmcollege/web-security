The URL no longer feeds this page. It waits to be told instead, and `window.postMessage` is how one browsing context hands a value to another, across origins and without any navigation.

```text
targetWindow.postMessage("hello", "https://pwn.example")
```

Whether that is safe is entirely the receiver's decision. Every event arrives carrying `origin` and `source` properties that describe where it came from. A handler that reads neither cannot tell a message from `https://pwn.example` apart from one the page sent itself. This one reads `event.data` and assigns it to `innerHTML`.

Delivering a message at all takes a handle on the window that is listening, which a page of your own can arrange by framing or opening the target. The victim will load any address you hand it rather than challenge pages alone.
