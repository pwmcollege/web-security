Object ownership answers *which* record a caller may touch, while *function-level authorization* answers which *actions* that caller's role permits. A shared project might let readers view files, editors modify them, and managers add or remove collaborators.

Frontends usually hide management buttons from lower-privileged accounts to keep the interface clean. That doesn't protect the backend, because hidden endpoints still accept HTTP requests from anyone who sends them directly.

On the server, it's easy to confirm the user is signed in and belongs to the project, yet forget to verify whether their role allows the specific action being called. When a lower-privileged account invokes a privileged operation straight through its endpoint, that's *broken function-level authorization* (BFLA).

Every privileged or state-changing handler needs an explicit role or capability check on the server, based on the caller's stored role rather than what the UI chose to show.
