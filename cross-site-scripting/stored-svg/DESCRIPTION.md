Scalable Vector Graphics (SVG) files look like ordinary pictures, but they're structured XML documents rather than pixel grids.

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42">
  <rect width="42" height="42" />
</svg>
```

Because SVG is XML, it supports scripts as well as shapes. Browsers treat it very differently depending on how it loads. Inside an `<img>` tag, scripts stay disabled and the file is inert graphics. Opened directly as a top-level document with an SVG MIME type, it builds a full DOM on that origin and runs scripts like an HTML page.

An upload handler validates a file on the way in and sets its content type on the way out, two separate moments that don't have to agree with each other. When they disagree, an upload that passed inspection can still render as an active document once it's requested directly.
