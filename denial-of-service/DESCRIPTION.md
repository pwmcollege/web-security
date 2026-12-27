Availability sits right beside confidentiality and integrity as a core security property, and it's the one people forget first. A web service doesn't need to leak data or corrupt a single record to fail its users. If legitimate requests just stop getting answered in time, it's broken all the same.

Servers run on finite budgets of workers, threads, memory, CPU, and disk I/O. Small, predictable requests keep those budgets comfortable. Trouble starts the moment one client can tie up a scarce slot cheaply, trigger wildly disproportionate work for a tiny request, or crowd out resources the whole host is sharing.

We're glossing over supporting layers like DNS, TLS, and caches here, so the focus stays on the app server itself. Wherever a client can spend a little and cost the server a lot, availability is the property on the line.
