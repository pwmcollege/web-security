Foreign content carries its own boundaries back into HTML. Inside SVG, certain nodes are *HTML integration points*, so the parser reads their contents as ordinary HTML even with an SVG ancestor wrapped around them. Open a fresh `<svg>` below one of those, and the tokenizer crosses back into SVG, where `<style>` is a normal element whose children are real nodes rather than raw text.

```html
<svg><desc><b id="pwn">42</b></desc></svg>
```

Foreign content also keeps text that a plain HTML parse would never hold as text. Something that sits inert through the pass that entered foreign content is free to parse as markup in a pass that never crossed that boundary. The sanitizer walks those boundaries one way as it strips and serializes, the browser rebuilds them from the string and lands somewhere else, and the distance between the two trees is the room you have to work in.
