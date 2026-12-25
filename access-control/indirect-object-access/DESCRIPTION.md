When developers think about protecting a sensitive record, the first place they usually put an authorization check is its main page or viewer endpoint. If you own record `42`, asking for it loads normally. Swap `42` for `31337`, and the server turns you away with a `403` or `404`. From that view alone, access control looks solid.

Web apps rarely have only one code path that reads or acts on a given record. The same object ID often gets passed into secondary features, such as export, preview, conversion, or other helper endpoints that fetch the row to do their work.

Developers build those features later or call a low-level database helper directly, skipping the ownership check the main viewer enforces. That's *indirect object access*. Even though the main endpoint refuses to show you record `31337`, another feature acting on the same underlying object lets you reach its data anyway.

Every endpoint that touches a record has to enforce the same authorization rules, not just the page users click first.
