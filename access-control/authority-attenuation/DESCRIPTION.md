Many applications let certain users delegate access, inviting collaborators or assigning roles. For that to stay safe, a user who grants access shouldn't be able to hand out more authority than they hold themselves.

That principle is *authority attenuation*, meaning delegated rights can match or narrow what the grantor holds, never expand it. If you can assign a role that carries extra rights you don't hold, a restricted account can pass that role to a second account, which can then grant back the access the first account couldn't claim directly.

Systems often go one step further and separate holding a permission from passing it along. Just because you can use a feature doesn't mean you should be able to grant it to someone else.
