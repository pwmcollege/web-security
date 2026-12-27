When developers try to stop XSS with input filtering, a common first attempt is a *blocklist* that scans the input for risky patterns and rejects anything that matches.

The limitation is that a blocklist can only stop what its author thought to include, and browsers usually offer more than one way to reach the same result.

All checks run case-insensitively against the URL-decoded `msg` query parameter after normalization (described below).

Blocked elements (opening or closing tags, allowing whitespace after `<` or `/`, no closing `>` required):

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

Blocked attributes and style keywords (case-insensitive substrings):

- `autofocus`, `style`, `animation`, `keyframes`, `content-visibility` (with or without the hyphen)
- `transition`, `transform`

Blocked shadow DOM primitives (case-insensitive substrings):

- `shadow`, `slot`

Blocked JavaScript APIs and globals (case-insensitive substrings, optional whitespace before `(` in calls like `open(`):

- `fetch`, `XMLHttpRequest`, `sendBeacon`
- `location`, `open()`, `assign()`, `replace`, `replaceAll`, `pushState`, `replaceState`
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
- `RegExp`, `compile`, `exec`, `test`, `match`, `matchAll`, `search`, `split`
- calls to `alert`, `confirm`, `prompt`, and `print` (including backtick calls, with optional whitespace before `(` or `` ` ``)

Blocked loop keywords (word-bounded, case-insensitive): `for`, `while`, and `do`.

Blocked timing primitives and browser APIs (case-insensitive substrings):

- `Date`, `performance`, `PerformanceObserver`, `Temporal`, `timeStamp`, `timeOrigin`, `currentTime`, `currentFrame`
- `Atomics`, `SharedArrayBuffer`, `WebAssembly`
- `requestAnimationFrame`, `cancelAnimationFrame`, `requestIdleCallback`, `cancelIdleCallback`, `IdleDeadline`, `IdleDetector`, `timeRemaining`
- `queueMicrotask`, `scheduler`, `postTask`, `TaskController`, `TaskSignal`, `AbortSignal`
- `Worker`, `SharedWorker`, `ServiceWorker`, `Worklet`, `MessageChannel`, `MessagePort`, `BroadcastChannel`
- `AudioContext`, `OfflineAudioContext`, `AudioWorklet`, `requestVideoFrameCallback`
- `WebGL`, `WebGLRenderingContext`, `WebGL2RenderingContext`, `EXT_disjoint_timer_query`, `TIME_ELAPSED_EXT`, `getQuery`, `queryCounter`
- `gpu` (blocking GPU interfaces) and `onSubmittedWorkDone`
- `RTCPeerConnection`, `RTCDataChannel`, `RTCStats`, `getStats`
- `console`

The `javascript:` URL scheme is banned, including variants containing ASCII whitespace or control characters. Nested percent encoding, HTML entities, JavaScript Unicode, hexadecimal, octal, simple, identity, and line-continuation escapes, and null bytes are normalized before these checks.

CSP header: `style-src 'self' https://cdn.internal 'nonce-{random}'; style-src-attr 'none'`.

The victim's browser has no outbound network access, and request logging is disabled.

Find a way to read the flag cookie without using anything blocked above.
