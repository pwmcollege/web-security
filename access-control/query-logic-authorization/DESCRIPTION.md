Parameterized SQL queries stop SQL injection by separating user input from query syntax. They won't catch logic bugs sitting inside the query itself, though.

SQL binds `AND` tighter than `OR`, the same way multiplication binds tighter than addition. When an ownership check mixes with multiple search conditions without parentheses, the `WHERE` clause groups in the wrong place.

```sql
SELECT id, title
FROM notes
WHERE owner = :owner
  AND archived = 0
  AND tag = :q
   OR title LIKE '%' || :q || '%'
```

SQL evaluates that as `(owner = :owner AND archived = 0 AND tag = :q) OR (title LIKE '%' || :q || '%')`. Any row whose title matches `:q` satisfies the second half of the `OR`, bypassing both `owner` and `archived`.

Wrap every group of `OR` conditions in explicit parentheses so the ownership filter applies to every branch that can return a row.
