When an authorization system supports more than one way to grant access, group membership, inherited folder rules, direct shares, it usually just takes the union of whatever every matching source says. That works beautifully right up until the system also needs to *restrict* part of a hierarchy, at which point the easy union stops being enough.

Restrictions bring precedence into the picture for the first time. Marking a child folder as restricted means inherited access from above is supposed to stop right at that boundary, unless some explicit role says otherwise.

Trouble starts the moment one access path honors that restriction while another path quietly forgets to check it at all. The main membership rule might correctly block access past a restricted ancestor. None of that matters if a second source keeps propagating grants downward regardless, letting an older allow override a newer, more specific deny.

When you're combining allow and deny rules across sources that overlap like this, evaluate every one of them against the same boundary condition. Another option is to apply the explicit restrictions after you've already combined every grant, rather than filtering just the one branch that happened to come to mind first.
