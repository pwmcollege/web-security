Cloud hosting providers pack many customers onto the same physical machine to keep hardware costs down. Virtual machines and containers look isolated on the surface, yet underneath they still share CPU cores, memory bandwidth, and storage I/O. Keeping tenants from starving each other becomes part of keeping services reliable.

When one tenant hogs a shared resource, another tenant's application can slow down sharply even though its own traffic hasn't changed at all. That's the [*noisy neighbor*](https://learn.microsoft.com/en-us/azure/architecture/antipatterns/noisy-neighbor/noisy-neighbor) problem.

Your account can't reach `app.internal` over the network here, while the monitor can still query `/health`. Your programs still run on the same host, sharing its CPU, memory, and storage with the service.
