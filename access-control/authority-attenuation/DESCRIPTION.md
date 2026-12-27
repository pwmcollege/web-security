Plenty of apps let users delegate some of their own access, inviting a collaborator in or handing out a role. A basic guardrail keeps that delegation from turning into an escalation path, since nobody should ever be able to grant more authority than they hold themselves.

That rule has a name, *authority attenuation*, and it's a simple one once you say it out loud. Delegated rights can match the grantor's own rights, or narrow them, but they should never widen them. Take an API-key system where an editor holds a read bit and a write bit, but not the admin bit. The moment that editor mints a key carrying the admin bit, attenuation is broken, and it doesn't matter that some preset role happened to enable it by default.

Plenty of systems go a step further still, splitting holding a permission from being able to pass it along. Being allowed to use a feature yourself doesn't automatically mean you should be allowed to hand that same feature to someone else.
