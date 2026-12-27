Parameterized SQL queries stop SQL injection by keeping user data and query syntax in two separate lanes that never touch. They won't catch a logic bug baked into the condition itself though, because that bug is sitting in syntax the query author wrote, not in anything a user supplied.

In SQL, `AND` binds tighter than `OR`, the same way multiplication binds tighter than addition back in grade school. Without parentheses to say otherwise, mixing both operators groups the filter in a way that's easy to get wrong and hard to notice once you have.

```sql
active = 1 AND tier = 'pro' OR beta = 1
```

SQL reads that as `(active = 1 AND tier = 'pro') OR (beta = 1)`, two entirely separate paths joined by that `OR`. Any row with `beta = 1` sails through the filter even when `active` is `0`, because the second path never mentioned `active` at all.

Parentheses force explicit grouping wherever `AND` and `OR` show up together, so a required condition applies to every branch that could match a row. It's not just the one branch the author happened to be thinking about when they wrote it.
