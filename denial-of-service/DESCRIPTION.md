Most security vulnerabilities are about reading data you shouldn't see or running code you shouldn't control. With a *denial-of-service* (DoS) attack, the goal is making the service unusable or unavailable to legitimate users. A website that can't answer incoming requests isn't doing its job, even if its authentication and access control are completely solid.

Every server operates within finite limits like CPU time, memory, storage I/O, and worker slots. Sometimes pushing a service past those limits takes a large volume of traffic. Other times, the server ends up doing most of the heavy work itself.

A small request can trigger expensive computation, force large memory allocations, or simply occupy a worker slot while other requests sit in line behind it. The server process can stay alive and busy the whole time while normal visitors get timed out or left waiting.
