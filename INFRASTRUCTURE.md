# Challenge infrastructure

## Network changes

Do not change existing network setup unless the author explicitly requests the
specific change. This includes firewall rules, addresses, routing, IPv6,
namespace configuration, and network-related initialization. If a requirement
below calls for an unrequested network change, report it and ask first.

## Publishing

Link the repository and branch in the dojo's **Publishing** settings. Set
the GitHub Actions repository secret `DOJO_UUID` to the UUID from the dojo
URL. [The workflow](.github/workflows/publish-dojo.yml) builds the URL from
`secrets.DOJO_UUID`. Set visibility on the site. The loader ignores the top-level
`type` field in `dojo.yml`.

Pushes to `main` and manual runs on that branch publish the dojo. GitHub
Actions uses `contents: read` for checkout and `id-token: write` to request a
short-lived OIDC token for the site origin. No `UPDATE_CODE` secret is needed.
The site checks the repository, branch and event, then records the GitHub
repository and owner IDs on first publication.

The workflow temporarily checks out [the publisher] beside the dojo and runs
`npm run prepare:theme` in its `site` directory. The CLI imports the generated
`.generated/assets.json`. Switch back to the [upstream action] once it works
from a clean checkout without this extra step.

For a local build, use the same Linux tools, Node.js version and preparation
steps as the workflow. From the publisher's `site` directory, supply the dojo
UUID, the absolute path to the dojo checkout and a temporary output directory
outside both repositories.

```sh
npm run dojo:publish -- --dojo "$DOJO_UUID" --directory "$DOJO_DIR" --output "$OUTPUT_DIR"
```

This writes `dojo.json` and the compressed EROFS challenge image locally.
Passing `--url` instead of `--dojo` initiates a publication even with
`--output`. The publisher resolves image tags to digests and follows symlinks
within the repository. It does not run challenge code. Verify hosting separately.

[the publisher]: https://github.com/pwncollege/pwncollege/blob/main/docs/challenge.md
[upstream action]: https://github.com/pwncollege/pwncollege/blob/main/action.yml

## Verify deployment

Use `pwmcollege/challenge-web` on `linux/amd64`; omit `:latest` by default.
Docker is the default workflow. Non-Docker UI previews are fine for iteration,
but verify hosting in the target image before claiming completion. If Docker
is unavailable, ask the author. For missing or useful tools, propose adding
packages to the [image source] rather than workarounds in `.init`.

[image source]: https://github.com/pwmcollege/challenge-images

- **Protect the host.** Never let `.init` change host files or modes. Bind the
  source read-only (`:ro`) outside `/challenge`. If symlinks cross challenge
  directories, mount their common ancestor read-only so targets resolve.
  `cp -rL` the selected challenge contents into the container's `/challenge`;
  run `.init` as root there, never on the bind mount.

- **Testing privileges.** Never install Kata Containers on the author's host.
  On Docker Engine, try unprivileged first. If Kata is already installed and
  selected, privileged Kata containers and added capabilities may be used for
  testing without further approval. Ask before changing host privileges or using
  `--privileged` or `--cap-add` without Kata. Docker Desktop's VM isolates the
  host but still requires approval for privileged testing.

- **Final pass.** Development may use unrestricted networking/resources. For
  final verification, block outbound networking: prefer an `--internal` bridge
  if `.init` configures `eth0`, otherwise use `--network none`. Proxy the UI
  locally if needed. Cap resources with `--cpus 4 --memory 4g`.

- **Verify as the student.** Check UI and routes as UID 1000 with the target
  image's Chromium. If needed use a dummy `/flag`, `root:root`, mode `0400`;
  do not attempt a solve without an explicit request and approval. Only if
  compatibility calls for another browser version, inspect `pwmcollege/chromium`
  for available versions and record the version tested.

## YAML precedence and interfaces

Settings such as `image` and `interfaces` pass from dojo to module to challenge.
The most specific value wins. Fields in an inline module or challenge entry
take precedence over the corresponding `module.yml` or `challenge.yml`.

Omit `interfaces` for the default Terminal, Code and Desktop tabs. An explicit
list replaces the entire inherited list. The first tab opens by default.
Keep all three built-in services when adding an application tab.

```yaml
interfaces:
  - name: Challenge
    port: 80
  - service: terminal
  - service: code
  - service: desktop
```

Each [interface] needs exactly one unique `service` or `port`. SSH uses a
separate gateway. For an auxiliary app, add a named `port: 81` entry to the
challenge's full list. The challenge starts raw port listeners itself.
Only custom named services need TOML in `/run/challenge/services/`.

[interface]: https://github.com/pwncollege/pwncollege/blob/main/docs/interfaces.md

## Runtime privileges

- The [workspace daemon] runs every workspace in Kata. Guest root has
  `SYS_ADMIN` and `NET_ADMIN`. The publisher still accepts `privileged` as
  runtime metadata, but it no longer selects the runtime. `allow_privileged`
  controls whether students can request a workspace with sudo. For local
  Docker privileges, follow [Verify deployment](#verify-deployment).

- The guest runs `/run/challenge/init`, linking it to `/challenge/.init` if
  the former is absent. It resolves the link and uses the image's `PATH`.
  Start long-running processes in the background or as daemons so `.init`
  can exit before interface readiness checks begin.

- Hosted workspaces set `net.ipv4.ip_unprivileged_port_start=1024`. Binding ports
  below 1024 (`80`, `81`, `443`) needs root (e.g., nginx started by `.init`)
  or `exec-suid`, independent of the runtime.

- A local Docker daemon does not inherit that setting. Docker Desktop starts
  containers with `net.ipv4.ip_unprivileged_port_start=0`, so UID 1000 can
  bind `80`, `81`, and `443` and port-binding checks report the wrong result.
  Set it to `1024` in the container before verifying privileged-port or
  cookie-isolation behavior.

[workspace daemon]: https://github.com/pwncollege/pwncollege/blob/main/workspace/platform/daemon/README.md

## XSS cookie isolation

All XSS and XSS-adjacent challenges, including DOM clobbering, must set or
inherit `privileged: true` and install `iptables` rules in `.init`. Give
protected challenge hosts dedicated IP addresses separate from addresses
intended for student-hosted servers. Reject TCP and UDP traffic to unprivileged
ports on the protected addresses, while leaving student-use addresses such as
`127.0.0.1` available. Apply equivalent `ip6tables` rules wherever IPv6 is
reachable. Install rules in the namespaces and packet paths carrying this
traffic, and fail initialization if they cannot be installed. Prevent students
from changing the rules or binding privileged ports, install the rules before
victim traffic, and preserve intended challenge and CDN access. Verify blocked
and permitted traffic in the target image without attempting a solve.

Cookies are scoped by request hostname/domain and path, not port or resolved
IP. `HttpOnly` blocks JavaScript access, not automatic browser transmission: a
cookie for a host may accompany a request to another port on that host. A
dedicated server address permits targeted filtering, but does not by itself
stop a student in the same namespace from binding another unprivileged port on
that address. The firewall blocks delivery to that listener even if binding
succeeds; it does not prevent requests to the intended service.

## Loopback CDN

After `/etc/hosts` setup, `.init` normally starts `/opt/cdn/server &`.
Only `CDN_HOST=cdn.internal` and `CDN_PORT=443` together (the defaults) enable
TLS with `internal.cert.pem` and `internal.key.pem`; otherwise the CDN serves
HTTP. If `/challenge/.cdn_enforce_host` exists, `Host` must match `CDN_HOST`.

Both patterns work without `ip` or `iptables` for the CDN itself. XSS cookie
isolation still applies.

- **HTTP loopback:** Choose a high port (example: `CDN_HOST=127.0.0.1` and
  `CDN_PORT=8081`). Omit the host enforcement file or pass the matching `Host`.
  In `nginx.conf` proxy `/assets/` to `http://127.0.0.1:8081/` for that port;
  templates load `./assets/`.

- **TLS loopback:** In `.init`, alias `127.0.0.2 cdn.internal` and
  `127.0.0.3 challenge.internal` in `/etc/hosts`. The `127.0.0.0/8` range
  needs no `NET_ADMIN`. Keep the CDN defaults, bind the backend to
  `127.0.0.3:443` or a high loopback port, and proxy via nginx on `0.0.0.0:80`.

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

Preserve these behaviors in `nginx.conf`, templates, and JS:

- **HTTP ingress, TLS upstream:** The proxy speaks plain HTTP on `80`/`81`.
  Listen on `0.0.0.0:80` (also `81` if needed). For TLS backends on port `443`
  at `10.0.13.37`, `10.0.13.38`, or loopback, set `proxy_ssl_server_name` and
  `proxy_ssl_name`. Keep `308` redirects from direct in-container HTTP on
  `10.0.13.36`–`10.0.13.38` to `https://cdn.internal` or the internal HTTPS
  host.

- **Relative URLs:** Use `./static/`, `./assets/`, `./api/`, `../../login`.
  Root-absolute `/static/`, `/api/`, and `/fonts/` can escape the proxy prefix.

- **CDN assets:** External browsers cannot resolve `cdn.internal`. Fall back to
  `./assets/` off-host. For the TLS CDN, proxy `/assets/` to
  `https://cdn.internal/` with CA verification. In `fonts/*.css` rewrite font
  paths with `sub_filter 'url(/fonts/' 'url(./'`.

- **Authority and streaming:** Forward `Host`, `X-Forwarded-For`,
  `X-Forwarded-Host`, and `X-Forwarded-Proto`. For SSE/streaming, keep
  `proxy_buffering off` and an extended `proxy_read_timeout`.

## PHP-FPM and nginx

- Use the image’s unversioned `php`, `php-fpm`, and `/etc/php/current` paths
  rather than versioned paths such as `php-fpm8.5` or `/etc/php/8.5`, so PHP
  upgrades do not require updating challenges.

- Keep `php-fpm` isolated from `nginx` (`www-data`) using the image’s `php`
  system user and group, and keep PHP-writable runtime directories at `0700`
  owned by `php:php` so UID 1000 cannot modify them directly.

- Connect `nginx` to `php-fpm` over the Unix socket `/run/php/php-fpm.sock`
  (`php:www-data`, mode `0660`), never a loopback TCP port. Start `php-fpm`
  with a minimal per-challenge config (`php-fpm -c /challenge/php.ini`) when
  overriding defaults such as `allow_url_include`, `display_errors`, or
  `session.save_path`.
