Many apps let users delegate access, inviting collaborators or assigning roles. A basic guardrail keeps delegation from escalating: nobody should be able to grant more authority than they hold.

That rule is *authority attenuation*. Delegated rights can match or narrow the grantor's rights, never widen them. Take an API-key system where an editor holds read and write bits, not the admin bit. Minting a key with the admin bit breaks attenuation right away, even if a preset role enables it by default.

Systems often go a step further and split holding a permission from passing it along. Being allowed to use a feature doesn't mean you should be allowed to grant it to someone else.
