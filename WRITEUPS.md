# Solution writeups

## Writeup format

Use three parts in this order.

1. A single `#` heading gives the title.
2. One short paragraph explains the application's mistake and why it exposes
   protected data.
3. Under `## Solve`, include the whole script in one fenced code block.
   Specify its language on the opening fence.

Follow [CODING.md](CODING.md). Keep the script short, separate the steps with
blank lines and make it runnable inside the workspace. It must print the
flag it retrieves. Never hardcode a flag or a test value.

Keep setup instructions, credentials, test results, suggested fixes, indexes
and module overviews out of the writeup. Keep the script in the writeup only.

## Local verification

A solve requires [explicit approval](DEVELOPMENT.md#challenge-integrity).
Use the [local runtime for your host](INFRASTRUCTURE.md#verify-deployment)
and a fresh [test flag](INFRASTRUCTURE.md#workspace-flags) for each run.
Keep these commands in the same host Bash session as `fake_flag`.

Run the embedded script inside the guest as UID 1000 and capture its standard
output in `solver_output` on the host. A pass requires the exact value
generated for this run.

```bash
[[ -n $fake_flag && $solver_output == *"$fake_flag"* ]]
```

If the test is unapproved or blocked, report it as unverified. Keep the
verification result separate from the writeup.
