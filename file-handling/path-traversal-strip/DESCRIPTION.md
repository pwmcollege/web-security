User input is often messy around the edges. A stray space at the start or end of a name can break a lookup, even when the rest of the text looks right. Developers routinely trim unwanted characters off the front and back before using a string.

The same habit shows up in path filters. The server strips unwanted characters from both ends and passes the result to the filesystem. Since ordinary names come out clean, the app assumes the lookup stays inside its folder.
