When an authorization system supports multiple ways to grant access (like group membership, inherited folder rules, and direct shares), it usually takes the union of every matching source. That works nicely until the system also needs to *restrict* part of a hierarchy.

Restrictions introduce precedence. Marking a child folder as restricted means inherited access from above should stop at that boundary unless an explicit role overrides it.

Trouble starts when one access path honors the restriction while another forgets to check it. Even if the main membership rule blocks access past a restricted ancestor, a second source that keeps propagating grants downward lets the older allow override the deny.

When combining allow and deny rules across overlapping sources, evaluate every source against the same boundary condition, or apply explicit restrictions after combining all grants rather than filtering only one branch.
