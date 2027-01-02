# Challenge infrastructure

For the repository layout and challenge registration, see
[Dojo conventions](DEVELOPMENT.md#dojo-conventions).

## Network changes

Do not change existing network setup unless the author explicitly requests the
specific change. This includes firewall rules, addresses, routing, IPv6,
namespace configuration, and network-related initialization. If a requirement
below calls for an unrequested network change, report it and ask first.

## YAML precedence and interfaces

The publisher reads `dojo.yml`, each `module.yml` and any `challenge.yml`.
An inline entry overrides the same fields in its file. For inherited settings
such as `image` and `interfaces`, challenge values take precedence over module
values, then dojo defaults.

With no `interfaces` anywhere in that chain, the workspace shows Terminal,
Code and Desktop. An explicit list replaces the entire inherited list.
An empty list hides all tabs. The first tab opens by default.

Keep all three built-in services when adding an app. Put the app first to
open it on launch, or put Terminal first when the learner starts the app.

```yaml
interfaces:
  - name: Challenge
    port: 80
  - service: terminal
  - service: code
  - service: desktop
```

Give each [interface] one unique target, either a `service` or a `port`.
For a second app, add a named `port: 81` entry to the challenge's full list.
SSH uses a separate gateway.

Tabs control what learners see. The challenge starts its own HTTP listeners
for raw ports. Only custom named services need a TOML definition under
`/run/challenge/services/`.

[interface]: https://github.com/pwncollege/pwncollege/blob/main/docs/interfaces.md

## Runtime privileges

The [workspace daemon] gives guest root all Linux capabilities for every
challenge. Omit `privileged` from dojo, module and challenge YAML. Student
sudo access is a separate choice controlled by `allow_privileged`.

The guest runs `/run/challenge/init` as root. If that file is absent, the
guest links it to `/challenge/.init`. It resolves the link and uses the
image's `PATH`. Start long-running processes in the background or as daemons
so initialization can finish and the workspace can check each interface.

Hosted workspaces set `net.ipv4.ip_unprivileged_port_start=1024`. Start
listeners on ports 80, 81 and 443 with the required privileges. In this
dojo, `.init` normally starts nginx as root.

[workspace daemon]: https://github.com/pwncollege/pwncollege/blob/main/workspace/platform/daemon/internal/workspaces.go

## Verify deployment

Use the `linux/amd64` image declared in [dojo.yml](dojo.yml). Test the digest
that will ship when validating an image update. Propose missing packages in
the [image source] and keep image setup out of `.init`.

Give guest root all Linux capabilities on every run. This is the standard
local configuration for all challenges and needs no per-run approval.
Ask before changing host privileges.

- On **Linux**, use an x86-64 host with access to `/dev/kvm`. Boot a
  disposable [Firecracker] microVM directly with a guest kernel and a
  writable root filesystem prepared from the target image.
- On **other hosts**, use Docker Desktop's Linux VM. Run a disposable
  container with `--platform linux/amd64 --cap-add=ALL`. The [capability set]
  applies to root inside the container.

The [hosted platform] uses Kata to manage its Firecracker VMs. Skip Kata for
both local setups. If the local runtime is unavailable, report the missing
prerequisite and the checks that remain unverified.

### Local checks

1. Stage a disposable copy of the challenge at `/challenge`. Resolve links
   from their common repository root. In Docker, mount that root read-only
   outside `/challenge` and copy the selected directory's contents with
   `cp -rL`. Never run `.init` against the checkout or change host files.
2. For final verification, use four vCPUs and 4 GiB of RAM. Block outbound
   traffic. In Docker, use `--cpus 4 --memory 4g`. If initialization needs
   `eth0`, provide an isolated interface using an internal bridge. Otherwise
   use loopback only (`--network none`).
3. Match the hosted privileged-port setting before initialization. In Docker,
   pass `--sysctl net.ipv4.ip_unprivileged_port_start=1024`. A value of zero
   lets UID 1000 bind low ports and invalidates port and cookie isolation checks.
4. Install a fresh [local test flag](#workspace-flags) before startup. Run
   initialization as guest root. Check services and routes as UID 1000 and
   use the image's Chromium for the UI. If compatibility requires a different
   browser version, consult `pwmcollege/chromium` and record the version.
5. For web tabs, check [nginx and the workspace proxy](#workspace-proxy-and-nginx)
   on each declared port. For built-in tabs only, check initialization and the
   expected student-facing programs. A preview or a successful package build
   alone cannot verify hosting.

[Challenge integrity](DEVELOPMENT.md#challenge-integrity) applies to all
checks. A solve still requires the author's explicit request and approval.

[image source]: https://github.com/pwmcollege/challenge-images
[Firecracker]: https://github.com/firecracker-microvm/firecracker/blob/main/docs/getting-started.md
[capability set]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities
[hosted platform]: https://github.com/pwncollege/pwncollege/blob/main/workspace/README.md

## Workspace flags

The [workspace entrypoint] writes `/flag` as `root:root`, mode `0400`, with
one trailing newline. Read the file directly. Do not substitute a placeholder
when the file is missing or unreadable. Challenge code must accept
[any flag prefix, suffix or length][flag rules].

The [current format] is `pwn.college{…}` around 27 unpadded base64url
characters, 40 characters in all before the newline. The payload contains a
16-byte authentication tag followed by a four-byte big-endian Unix expiration
time. A normal workspace flag expires after seven days. A student workspace
with sudo gets an expiration of zero and cannot earn solve credit.

For local checks, generate a fresh dummy flag on the host. Random bytes
stand in for the tag, so the fixture matches the hosted layout without
using a signing key. Run this in Bash.

```bash
fake_flag=$(python3 -c '
import base64
import secrets
import time

expires = int(time.time()) + 7 * 24 * 60 * 60
payload = secrets.token_bytes(16) + expires.to_bytes(4, "big")
token = base64.urlsafe_b64encode(payload).rstrip(b"=").decode("ascii")
print(f"pwn.college{{{token}}}")
')
```

Before initialization, send the value to the guest over standard input and
write it with the ownership, mode and newline above. Keep the value out of
scripts, command arguments and environment variables. For Docker Desktop,
set `container` to the container name or ID and use the same Bash session.

```bash
printf '%s\n' "$fake_flag" |
    docker exec -i "$container" sh -c '
        cat > /flag &&
        chown root:root /flag &&
        chmod 0400 /flag
    '
```

[workspace entrypoint]: https://github.com/pwncollege/pwncollege/blob/main/workspace/runtime/agent/cmd/workspace-entrypoint/main.go
[flag rules]: https://github.com/pwncollege/example-dojo#the-flag
[current format]: https://github.com/pwncollege/pwncollege/blob/main/site/src/domain/flags.ts

## Publishing

In the dojo's **Publishing** settings, link the GitHub repository and
`main` branch. Store the UUID from the dojo URL in the GitHub Actions
repository secret `DOJO_UUID`. [The workflow](.github/workflows/publish-dojo.yml)
builds the URL from `secrets.DOJO_UUID`. Set visibility on the site and
omit the ignored top-level `type` field from `dojo.yml`.

Pushes to `main` and manual runs on that branch publish the dojo. GitHub
Actions uses `contents: read` for checkout and `id-token: write` to request a
short-lived OIDC token for the site origin. No `UPDATE_CODE` secret is needed.
The site checks the repository, branch and event, then records the GitHub
repository and owner IDs on first publication.

The workflow temporarily checks out [the publisher] beside the dojo and runs
`npm run prepare:theme` in its `site` directory. The CLI imports the generated
`.generated/assets.json`. Switch back to the [upstream action] once it works
from a clean checkout without this extra step.

### Build without publishing

Use the workflow's Linux tools, Node.js version and theme preparation.
From the publisher's `site` directory, supply the dojo UUID, the absolute
checkout path and a temporary output directory outside both repositories.

```sh
npm run dojo:publish -- --dojo "$DOJO_UUID" --directory "$DOJO_DIR" --output "$OUTPUT_DIR"
```

Use `--dojo` for this check. **Passing `--url` initiates publication even
with `--output`.** The local build writes `dojo.json` and the compressed EROFS
challenge image. Check the resolved image digest, challenge paths and files.
The publisher follows links within the repository and packages the content
without running it. Verify hosting separately.

[the publisher]: https://github.com/pwncollege/pwncollege/blob/main/docs/challenge.md
[upstream action]: https://github.com/pwncollege/pwncollege/blob/main/action.yml

## Workspace proxy and nginx

Every nginx configuration must include
`error_log /var/log/nginx/error.log notice;`.

For a raw port, the browser normally uses a workspace hostname containing
`<uuid>--<port>`. The gateway maps requests to the guest's `/proxy/<port>/`
route. The browser also supports this path directly for workspace URLs
without a UUID in the hostname. Named services use `/service/<name>/`.

After initialization, the guest waits up to 30 seconds for a TCP connection
to `127.0.0.1:<port>`. The [raw port proxy] forwards plain HTTP to that
address, strips the proxy prefix and keeps the query string. Expect the
loopback target in `Host`. The guest can inject a browser bridge into HTML
responses, so check the hosted UI as well as direct requests.

[raw port proxy]: https://github.com/pwncollege/pwncollege/blob/main/workspace/runtime/agent/internal/workspace/proxy.go

### Browser origins on raw ports

The browser sends its public HTTPS `Origin` on a same-origin fetch POST.
The guest proxy sends nginx `Host: 127.0.0.1:<port>` and drops the original
forwarded host and scheme. Passing that loopback host to an app that compares
it with `Origin` makes legitimate writes fail with 403.

For nginx-backed tabs, load the web image's `libnginx-mod-http-js` module
and preserve `PWN_WORKSPACE_UUID` in nginx's main context. Inside `http`,
include the image's shared maps. They import `/etc/nginx/workspace.js`.
No changes to `.init` are needed. Challenges using only the built-in tabs
need no proxy configuration.

```nginx
load_module /usr/lib/nginx/modules/ngx_http_js_module.so;
env PWN_WORKSPACE_UUID;

http {
    include /etc/nginx/workspace.conf;
}
```

The helper checks the loopback `Host` including its port,
`Sec-Fetch-Site: same-origin` and the full [public origin] against
`https://<uuid>--<port>.<node>.workspace.pwn.college`. The UUID comes from
the running workspace and the port from the nginx listener. The node can be
any single [valid node name]. The publishing secret `DOJO_UUID` has no role
in this check.

The maps restore the public hostname and HTTPS scheme on a match. Keep
`Origin` intact for the app to check. For the app and its event streams,
use the variables below to preserve each route's fallback behavior on
unmatched requests, including local runs without a workspace UUID.

| Header | Variable | Fallback |
| --- | --- | --- |
| `Host`, `X-Forwarded-Host` | `$app_http_host` | `$http_host` with port |
| `Host`, `X-Forwarded-Host` | `$app_host` | `$host` without port |
| `X-Forwarded-Proto` | `$app_scheme` | Incoming `$scheme` |
| `X-Forwarded-Proto` | `$upstream_scheme` | Forwarded `https` or `$scheme` |

Keep the dedicated CDN host, internal TLS names and FastCGI settings
independent of these browser-facing headers.

Deploy the image with the helper before publishing configurations that
import it. Run `nginx -t -c /challenge/nginx.conf` in that image. Compare a
same-origin browser fetch POST through the workspace with direct access.
Check a new node name and verify fallback for mismatched UUIDs and ports.

[valid node name]: https://github.com/pwncollege/pwncollege/blob/main/site/scripts/deployment.ts
[public origin]: https://github.com/pwncollege/pwncollege/blob/main/site/src/browser/workspaces.ts

### Application routing

- Listen for plain HTTP on `0.0.0.0:80` and on port 81 when declared.
  For TLS backends on port 443 at `10.0.13.37`, `10.0.13.38` or loopback,
  set `proxy_ssl_server_name` and `proxy_ssl_name`. Preserve existing 308
  redirects from direct HTTP on `10.0.13.36` through `10.0.13.38` to
  `https://cdn.internal` or the internal HTTPS host.
- Forward `Host`, `X-Forwarded-For`, `X-Forwarded-Host` and
  `X-Forwarded-Proto`. For event streams, keep `proxy_buffering off` and
  an extended `proxy_read_timeout`.
- Use relative URLs such as `./static/`, `./assets/`, `./api/` and
  `../../login`. A leading slash can take a request outside the proxy prefix.

## Loopback CDN

Keep asset delivery intact for [existing styled pages](MIGRATION.md).
External browsers cannot resolve `cdn.internal`. Fall back to `./assets/`
off-host. For `fonts/*.css`, rewrite font paths with
`sub_filter 'url(/fonts/' 'url(./'`.

After configuring `/etc/hosts`, `.init` normally starts `/opt/cdn/server &`.
Only the combination of `CDN_HOST=cdn.internal` and `CDN_PORT=443` enables
TLS with `internal.cert.pem` and `internal.key.pem`. Other combinations
serve HTTP. If `/challenge/.cdn_enforce_host` exists, `Host` must match
`CDN_HOST`.

- **TLS loopback.** Keep the CDN defaults. In `/etc/hosts`, alias
  `127.0.0.2 cdn.internal` and `127.0.0.3 challenge.internal`. Bind the
  backend to `127.0.0.3:443` or a high loopback port. Proxy `/assets/` to
  `https://cdn.internal/` with CA verification.
- **HTTP loopback.** Choose a high port, for example `CDN_HOST=127.0.0.1`
  and `CDN_PORT=8081`. Proxy `/assets/` to `http://127.0.0.1:8081/`. Omit
  the host enforcement file or send the matching `Host`.

The loopback range works without `ip` or `iptables` for the CDN itself.
The cookie isolation rules below still apply.

## XSS cookie isolation

Browsers scope cookies by hostname or domain and path. Changing ports or
the resolved IP leaves that scope unchanged. `HttpOnly` blocks JavaScript
access while the browser still sends the cookie on matching requests.
A dedicated IP lets the firewall filter traffic even when another process
can bind a high port on that address.

For XSS and related challenges, including DOM clobbering, apply the
[network change rule](#network-changes) before editing the setup.

1. Give protected hosts dedicated addresses. Keep student-use addresses
   such as `127.0.0.1` available.
2. In `.init`, install `iptables` rules rejecting TCP and UDP traffic to
   unprivileged ports on protected addresses. Apply equivalent `ip6tables`
   rules wherever IPv6 is reachable. Cover the namespaces and packet paths
   that carry the traffic.
3. Install the rules before victim traffic. Fail initialization if setup
   fails. Prevent students from modifying the rules or binding privileged
   ports. Preserve intended challenge and CDN access.
4. Check both blocked and permitted traffic in the target image without
   attempting a solve.

## PHP-FPM and nginx

Use the image's unversioned `php`, `php-fpm` and `/etc/php/current` paths
so upgrades leave challenge files unchanged.

Run PHP-FPM as `php:php` and nginx workers as `www-data`. Keep PHP-writable
runtime directories owned by `php:php` at mode `0700`. Connect nginx to PHP-FPM
only over `/run/php/php-fpm.sock` owned by `php:www-data` at mode `0660`.

When overriding defaults such as `allow_url_include`, `display_errors` or
`session.save_path`, start PHP-FPM with a minimal per-challenge configuration
using `php-fpm -c /challenge/php.ini`.
