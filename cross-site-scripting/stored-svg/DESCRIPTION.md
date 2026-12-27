Scalable Vector Graphics (SVG) files look like ordinary pictures. They're structured XML documents rather than pixel grids.

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42">
  <rect width="42" height="42" />
</svg>
```

Because SVG is XML, it supports scripts as well as shapes. Browsers treat it very differently depending on how it loads. Inside an `<img>` tag, scripts stay disabled and the file is inert graphics. Opened directly as a top-level document with an SVG MIME type, it builds a full DOM on that origin and runs scripts like an HTML page.

Upload handlers handle two moments: validation on the way in, and content typing on the way out. When those two steps disagree about what kind of file arrived, an upload that passed inspection can still render as an active document when requested directly.
