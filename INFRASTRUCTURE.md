# INFRASTRUCTURE.md

Deployment image/Docker verification workflow, platform YAML cascade, runtime privileges, unprivileged CDN configuration, and workspace reverse-proxy architecture (verified against `pwncollege/dojo`).

---

## Deployment Image & Verification

- **Target Image & Workflow:** Challenges deploy on `pwmcollege/challenge-web` (`linux/amd64`; omit `:latest` by default; source: `https://github.com/pwmcollege/challenge-images`). Docker is the default workflow—prompt the author if unavailable.
- **Dev vs. Verification:** Non-Docker previews are allowed during UI iteration, **but verify hosting the challenge in `pwmcollege/challenge-web` (`linux/amd64`) before claiming work is done.**
- **Deployed-State Simulation (Final Pass Only):** Unrestricted networking/resources are fine during development; in the **final pass before calling work done**, lock down outbound networking (prefer an `--internal` bridge when `.init` configures `eth0`, or `--network none`; proxy UI locally if needed) and cap resources (`--cpus 4 --memory 4g`).
- **Simulation Mount & Non-Root Parity:** Never bind-mount a challenge dir read-write at `/challenge` (`.init` `chmod` mutates host repo permissions)—mount `:ro` elsewhere and `cp -rL` into `/challenge`. Run `.init` as `root`, then verify runtime UI/routes as unprivileged `uid 1000` (using a `0400 root:root` dummy `/flag` if needed; never attempt to solve unless asked).
- **Privileged Test Containers (Ask First):** **Never attempt to install Kata Containers on the author's local machine.** Using `--privileged` or added privileges (e.g., `--cap-add=...`) during local Docker testing is allowed, **but ask the author first**:
  - **Docker Engine:** Test first whether an **unprivileged** setup works, then **nudge the author**—avoiding unnecessary host-level privilege changes that could mess up the host system.
  - **Docker Desktop:** Privileged setups may be used freely (once approved), since the Docker Desktop VM keeps the host system isolated.
- **Image Tooling:** If a challenge needs missing tools/packages—or installing them would bring strong QoL—**nudge the author** to add them to `https://github.com/pwmcollege/challenge-images` rather than building brittle `.init` workarounds.

---

## YAML Hierarchy & `interfaces`

- **Cascade order:** Fields cascade top-down via `shadow` (`dojo.yml` → `module.yml` → `challenge.yml` / challenge entry). A more specific level **replaces** the overridden key (no deep merge).
- **Sub-YAML precedence:** `setdefault_subyaml` only fills keys missing from the parent entry, so inline keys in parent YAMLs win over `module.yml` / `challenge.yml`.
- **Default `interfaces` (when omitted everywhere):**

```yaml
interfaces:
  - name: Terminal
    port: 7681
  - name: Code
    port: 8080
  - name: Desktop
    port: 6080
  - name: SSH
```

- **Override rule:** Omit `interfaces` unless exposing a custom service port (e.g., `Challenge` on `80`, or an auxiliary port such as `81`). Whenever `interfaces` is defined, **relist all four default interfaces** alongside the custom port(s).

---

## `privileged` vs. `runc` (Performance Gate)

- Omitting `privileged` defaults to `privileged: false` (`runc`); only write `privileged: false` explicitly when overriding an inherited `privileged: true` from `dojo.yml` or `module.yml`.
- `privileged: true` switches the runtime from `runc` to a **Kata VM** (`io.containerd.run.kata.v2`), mounts `/etc/resolv.conf`, and grants `SYS_ADMIN` (plus `NET_ADMIN` when `workspace_net_admin` is enabled). This incurs a **major startup and runtime performance penalty**.
- Challenge `privileged` (Kata VM runtime) is separate from `allow_privileged` / student Practice mode (`dojo.mode: privileged`).
- `net.ipv4.ip_unprivileged_port_start=1024` is set on all containers, so binding `< 1024` (`80`, `81`, `443`) requires root/`.init` (`nginx`) or `exec-suid` regardless of `privileged`.
- **When to require `privileged: true`:** Only when `.init` or the challenge needs `ip addr`, `ip route`, `iptables` port/UID filtering, or elevated kernel/interface capabilities. Otherwise, **steer the author to stay unprivileged (`runc`)**—omit `privileged` (or override with `privileged: false`) while keeping all services (including the CDN) active.

---

## Unprivileged CDN & Loopback Patterns (`/opt/cdn/server`)

- **Location & default startup:** The internal CDN executable lives at `/opt/cdn/server` and is normally launched in `.init` via `/opt/cdn/server &` (after `/etc/hosts` setup).
- **Environment & flags:**
  - `CDN_HOST` (default `cdn.internal`) and `CDN_PORT` (default `443`).
  - TLS (`internal.cert.pem` / `internal.key.pem`) is enabled **only** when `CDN_PORT == 443` and `CDN_HOST == "cdn.internal"`; all other combinations serve plain HTTP.
  - `/challenge/.cdn_enforce_host` (when present) rejects requests whose `Host` header does not match `CDN_HOST`.
- **Two unprivileged patterns (no `ip` / `iptables` / Kata VM):**
  1. **Unprivileged HTTP CDN port:** Set `CDN_HOST=127.0.0.1 CDN_PORT=<port>` (e.g., `8081`), omit `/challenge/.cdn_enforce_host` (or pass `Host`), proxy `/assets/` → `http://127.0.0.1:<port>/` in `nginx.conf`, and load `./assets/` in templates.
  2. **Loopback `/etc/hosts` aliases (`127.0.0.0/8`):** Works without `ip addr` or `NET_ADMIN`. Map `127.0.0.2 cdn.internal` and `127.0.0.3 challenge.internal` in `/etc/hosts` via `.init`, keep `CDN_PORT=443` and `CDN_HOST=cdn.internal` (TLS), bind the backend to `127.0.0.3:443` (or a high loopback port), and proxy via `nginx` on `0.0.0.0:80`.

---

## Why `nginx.conf` Exists (Workspace Proxy Rules)

External browser access routes each interface port through the workspace proxy:
`GET /workspace/<container_id>:<target_host>/<sig>/<port>/<path>` → `proxy_pass http://$container_id:$port/$path$is_args$args` (with `Host: $host` set to the external workspace domain).

Challenge `nginx.conf` solves four proxy constraints:

1. **Plain HTTP ingress → internal TLS:** The proxy always talks plain HTTP to ports `80`/`81`, while internal backends serve TLS (`443`) on `10.0.13.37`/`10.0.13.38` (or loopback). `nginx` listens on `0.0.0.0:80` (and `81` if needed), proxies upstream TLS with `proxy_ssl_server_name` / `proxy_ssl_name`, and `308`-redirects direct in-container HTTP on `10.0.13.36`–`38` to `https://cdn.internal` / internal HTTPS hosts.
2. **Subpath stripping (`/workspace/.../<port>/`):** Because the proxy strips `/workspace/.../<port>` before `/$path`, root-absolute URLs (`/static/...`, `/api/...`, `/fonts/...`) escape to the platform root (`404`). Templates and JS must use relative URLs (`./static/`, `./assets/`, `./api/`, `../../login`).
3. **Internal CDN proxy & font rewrite:** External browsers cannot resolve `https://cdn.internal/`. Templates fall back to `./assets/` off-host, and `nginx.conf` proxies `/assets/` → `https://cdn.internal/` (CA-verified) while rewriting root-relative font paths in `fonts/*.css` via `sub_filter 'url(/fonts/' 'url(./'`.
4. **Forwarded authority & streaming:** Forwards `Host`, `X-Forwarded-For`, `X-Forwarded-Host`, and `X-Forwarded-Proto`, with `proxy_buffering off` and extended `proxy_read_timeout` for SSE/streaming.
