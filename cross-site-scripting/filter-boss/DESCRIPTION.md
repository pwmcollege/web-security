When developers try to stop XSS with input filtering, a common first attempt is a *blocklist* that scans the input for risky patterns and rejects anything that matches.

The limitation is that a blocklist can only stop what its author thought to include, and browsers usually offer more than one way to reach the same result.

Blocked elements:

- `script`, `img`, `svg`, `iframe`, `input`, `select`, `object`, `embed`
- `video`, `audio`, `source`, `track`
- `html`, `body`, `frame`, `frameset`, `details`, `dialog`, `marquee`
- `style`, `link`, `template`
- `applet`, `base`, `component`, `geolocation`, `math`, `meta`

Blocked event handlers (matched as case-insensitive substrings):

- `onafterprint`, `onanimationcancel`, `onanimationend`, `onanimationiteration`, `onanimationstart`, `onauxclick`
- `onbeforecopy`, `onbeforecut`, `onbeforeinput`, `onbeforematch`, `onbeforepaste`, `onbeforeprint`
- `onbeforetoggle`, `onbeforeunload`, `onbegin`, `onblur`, `onbounce`, `oncancel`
- `oncanplay`, `oncanplaythrough`, `onchange`, `onclick`, `onclose`, `oncommand`
- `oncontentvisibilityautostatechange`, `oncontextmenu`, `oncopy`, `oncuechange`, `oncut`, `ondevicemotion`
- `ondeviceorientation`, `ondeviceorientationabsolute`, `ondblclick`, `ondrag`, `ondragend`, `ondragenter`
- `ondragexit`, `ondragleave`, `ondragover`, `ondragstart`, `ondrop`, `ondurationchange`
- `onend`, `onended`, `onerror`, `onfinish`, `onfocus`, `onfocusin`
- `onfocusout`, `onformdata`, `onfullscreenchange`, `ongesturechange`, `ongestureend`, `ongesturestart`
- `ongotpointercapture`, `onhashchange`, `oninput`, `oninvalid`, `onkeydown`, `onkeypress`
- `onkeyup`, `onload`, `onloadeddata`, `onloadend`, `onloadedmetadata`, `onloadstart`
- `onlocation`, `onlostpointercapture`, `onmessage`, `onmousedown`, `onmouseenter`, `onmouseleave`
- `onmousemove`, `onmouseout`, `onmouseover`, `onmouseup`, `onmousewheel`, `onmozfullscreenchange`
- `onpagehide`, `onpagereveal`, `onpageshow`, `onpageswap`, `onpaste`, `onpause`
- `onplay`, `onplaying`, `onpointercancel`, `onpointerdown`, `onpointerenter`, `onpointerleave`
- `onpointermove`, `onpointerout`, `onpointerover`, `onpointerrawupdate`, `onpointerup`, `onpopstate`
- `onprogress`, `onpromptaction`, `onpromptdismiss`, `onratechange`, `onrepeat`, `onreset`
- `onresize`, `onscrollend`, `onscrollsnapchange`, `onscrollsnapchanging`, `onsearch`, `onsecuritypolicyviolation`
- `onseeked`, `onseeking`, `onselect`, `onselectionchange`, `onselectstart`, `onshow`
- `onslotchange`, `onstart`, `onsubmit`, `onsuspend`, `ontimeupdate`, `ontoggle`
- `ontouchcancel`, `ontouchend`, `ontouchmove`, `ontouchstart`, `ontransitioncancel`, `ontransitionend`
- `ontransitionrun`, `ontransitionstart`, `onunhandledrejection`, `onunload`, `onvalidationstatuschange`, `onvolumechange`
- `onwaiting`, `onwebkitanimationend`, `onwebkitanimationiteration`, `onwebkitanimationstart`, `onwebkitfullscreenchange`, `onwebkitmouseforcechanged`
- `onwebkitmouseforcedown`, `onwebkitmouseforceup`, `onwebkitmouseforcewillbegin`, `onwebkitneedkey`, `onwebkitplaybacktargetavailabilitychanged`, `onwebkitpresentationmodechanged`
- `onwebkittransitionend`, `onwebkitwillrevealbottom`, `onwheel`

`autofocus` is also blocked.

Blocked attributes and style keywords:

- `style`, `animation`, `keyframes`, `content-visibility`
- `transition`, `transform`

Blocked shadow DOM primitives:

- `shadow`, `slot`

Blocked JavaScript APIs and globals (matched as case-insensitive substrings, with optional whitespace before `(` in calls like `open(`):

- `fetch`, `XMLHttpRequest`, `sendBeacon`
- `location`, `open()`, `assign()`, `replace()`, `pushState`, `replaceState`
- `submit`, `requestSubmit`, `click`, `write`, `writeln`
- `createElement`, `createElementNS`, `adoptNode`, `importNode`, `cloneNode`
- `append`, `appendChild`, `prepend`, `before`, `after`, `insertBefore`
- `insertAdjacentHTML`, `insertAdjacentText`, `insertAdjacentElement`
- `replaceChildren`, `replaceChild`, `replaceWith`, `remove`, `removeChild`
- `innerHTML`, `outerHTML`, `innerText`, `outerText`, `textContent`
- `setAttribute`, `setAttributeNS`, `removeAttribute`, `removeAttributeNS`, `toggleAttribute`
- `querySelector`, `querySelectorAll`, `getElementById`, `getElementsByTagName`, `getElementsByClassName`, `getElementsByName`
- `href`, `src`, `action`, `formAction`, `srcdoc`
- `cookie`, `cookieStore`, `localStorage`, `sessionStorage`
- `FormData`, `URL`, `URLSearchParams`, `Request`, `Headers`, `Response`
- `media`, `Image`, `Audio`, `Video`, `Track`, `Source`, `Bitmap`, `Canvas`, `Blob`, `File`
- `navigator`, `geolocation`, `navigation`, `postMessage`, `document`, `window`, `globalThis`, `global`, `self`, `this`, `top`, `parent`, `frames`, `form`, `element`, `constructor`
- `eval`, `Function`, `setTimeout`, `setInterval`, `import`
- `RegExp`, `compile`, `exec`, `test`, `match`, `matchAll`, `search`, `split`, `replace`, `replaceAll`
- calls to `alert`, `confirm`, `prompt`, and `print` (including backtick calls)

Blocked loop keywords: `for`, `while`, and `do`.

Blocked timing primitives and browser APIs:

- `Date`, `performance`, `PerformanceObserver`, `Temporal`, `timeStamp`, `timeOrigin`, `currentTime`, `currentFrame`
- `Atomics`, `SharedArrayBuffer`, `WebAssembly`
- `requestAnimationFrame`, `cancelAnimationFrame`, `requestIdleCallback`, `cancelIdleCallback`, `IdleDeadline`, `IdleDetector`, `timeRemaining`
- `queueMicrotask`, `scheduler`, `postTask`, `TaskController`, `TaskSignal`, `AbortSignal`
- `Worker`, `SharedWorker`, `ServiceWorker`, `Worklet`, `MessageChannel`, `MessagePort`, `BroadcastChannel`
- `AudioContext`, `OfflineAudioContext`, `AudioWorklet`, `requestVideoFrameCallback`
- `WebGL`, `WebGLRenderingContext`, `WebGL2RenderingContext`, `EXT_disjoint_timer_query`, `EXT_disjoint_timer_query_webgl2`, `TIME_ELAPSED_EXT`, `getQuery`, `getQueryObjectEXT`, `queryCounterEXT`
- `gpu` (blocking GPU interfaces) and `onSubmittedWorkDone`
- `RTCPeerConnection`, `RTCDataChannel`, `RTCStatsReport`, `getStats`
- `console`

The `javascript:` URL scheme is banned, including variants containing ASCII whitespace or control characters. Nested percent encoding, HTML entities, JavaScript Unicode, hexadecimal, octal, simple, identity, and line-continuation escapes, and null bytes are normalized before these checks.

CSP header: `style-src 'self' https://cdn.internal 'nonce-{random}'; style-src-attr 'none'`.

The victim's browser has no outbound network access, and request logging is disabled.

Find a way to recover the flag cookie without using anything blocked above.
