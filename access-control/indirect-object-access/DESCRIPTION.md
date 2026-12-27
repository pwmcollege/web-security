Direct read endpoints are only one way a server touches record `42`. Secondary features that duplicate, export, or summarize a record (like building a PDF summary from an ID) fetch the same row behind the scenes.

Say `alice` gets blocked reading record `42` directly, so she submits `42` to a summary generator instead. The handler verifies her destination folder and requested format, skipping whether `alice` may read record `42` itself. Once the server writes that private data into a new item owned by `alice`, normal read checks on her copy succeed.

That gap is *indirect object access*. Every code path that loads an object by ID has to check the caller's access to that source record before copying anything out of it.
