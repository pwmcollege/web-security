Availability sits beside confidentiality and integrity as a core security property. A web service doesn't need to leak data or corrupt records to fail its users. If legitimate requests stop getting answered in time, it's broken all the same.

Servers run on finite budgets of workers, threads, memory, CPU, and disk I/O. Small, predictable requests keep those budgets comfortable. Trouble starts when one client can tie up a scarce slot cheaply, trigger disproportionate work, or crowd out shared host resources.

Supporting layers like DNS, TLS, and caches stay out of scope here so the focus stays on the app server itself. Availability failures take many forms, from concurrency limits and slow traffic to expensive inputs and shared host capacity.
