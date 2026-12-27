# Solution writeups

## Writeup format

Keep each writeup to three parts.

1. Start with a single `#` heading for the title.
2. In one short paragraph, explain what the application does wrong and why
   that exposes protected data.
3. Under `## Solve`, put the entire script in one fenced code block. Specify
   the language on the opening fence for syntax highlighting.

Follow [CODING.md](CODING.md). Keep the script short and separate the steps
with blank lines. It must run inside the challenge container and print the
flag it retrieves. Never hardcode a flag or test value.

Leave out setup instructions, credentials, test results, suggested fixes,
indexes, and module overviews. Do not create a separate script file.

## Local verification

For an [approved test](DEVELOPMENT.md#challenge-integrity), set `container` to
the name or ID of the [local container](INFRASTRUCTURE.md#verify-deployment).
Run the examples in the same Bash session on the host.

Generate a fresh 60-character test flag for each run. Encoding 31 random
bytes gives 42 URL-safe characters. Use the first 41 so the prefix and
suffix fit.

```bash
fake_flag=$(python3 -c '
import secrets

print("pwn.college{" + secrets.token_urlsafe(31)[:41] + ".LOCAL}")
')
```

Send the flag to the container over standard input. Keep it out of the
script, command arguments, and environment variables.

```bash
printf '%s\n' "$fake_flag" |
    docker exec -i "$container" sh -c '
        cat > /flag &&
        chown root:root /flag &&
        chmod 0400 /flag
    '
```

Run the embedded script inside the container as UID 1000. Capture its
standard output in `solver_output` on the host. The test passes only if the
output contains the exact flag you generated for this run.

```bash
[[ $solver_output == *"$fake_flag"* ]]
```

## Production flags

The 60-character length and `.LOCAL` suffix apply only to the test flag.
Challenge code [must work with any flag prefix, suffix, or length][flag-rules].

The Dojo [serializes the account and challenge IDs][serialization] with
`URLSafeSerializer`, reverses the result, and wraps it in `pwn.college{...}`.
It [passes the flag to the container][insertion], where
[initialization writes it to `/flag`][initialization] with mode `0400`.

[flag-rules]: https://github.com/pwncollege/example-dojo#the-flag
[serialization]: https://github.com/pwncollege/dojo/blob/master/site/dojo/utils/__init__.py#L85
[insertion]: https://github.com/pwncollege/dojo/blob/master/site/dojo/api/v1/docker.py#L280
[initialization]: https://github.com/pwncollege/dojo/blob/master/workspace/core/init.nix#L67
