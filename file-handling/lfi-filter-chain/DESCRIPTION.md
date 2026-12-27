A local `include` bug looks stuck reading whatever already exists on disk once uploads are blocked and log injection isn't possible. PHP stream filters change that picture. `php://filter` accepts pipelines separated by `|`, where each stage reads the previous stage's output.

One filter only transforms existing bytes. Character-set converters (`convert.iconv.*`), however, can emit bytes that never appeared in the input, like prefix markers or shift sequences. Pair those with `convert.base64-decode`, which drops non-Base64 bytes and re-packs 6-bit groups. Adding `convert.base64-encode` expands bytes back to ASCII for the next stage, letting each step prepend a chosen character.

Chain enough stages together and *filter chaining* prepends arbitrary bytes ahead of whatever local file you start from. Pass that stream to `include`, and PHP runs the generated code without you uploading or modifying anything on disk.
