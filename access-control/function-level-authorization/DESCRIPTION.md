Every challenge in the last section asked which *record* a caller is allowed to touch. *Function-level authorization* asks a different question, which *actions* that caller's role permits. A shared project might let readers view files, let editors go further and modify them, and reserve adding or removing collaborators for managers alone.

Frontends usually hide the management buttons from lower-privileged accounts, mostly to keep the interface from looking like a cockpit. That tidies up the screen, but it does nothing for the backend, because a hidden endpoint still accepts an HTTP request from anyone who knows to send one directly, button or no button.

On the server it's easy enough to confirm the user is signed in and belongs to the project. It's just as easy to stop there, though, and forget to check whether their role allows the specific action being called. When a lower-privileged account reaches a privileged operation straight through its endpoint, skipping the UI that would have hidden it, that's *broken function-level authorization* (BFLA).

Every privileged or state-changing handler needs its own explicit role check on the server, one based on the caller's stored role rather than whatever the UI happened to choose to show them.
