---
name: playbook-nginx-static
description: Use to convert a static-image Compose service (nginx serving HTML or a prebuilt SPA) into a single-service public Fibe template.
---

# Playbook: nginx static site

The smallest Fibe web template: one static service, one image, and exposure labels.

## Input

```yaml
version: "3.8"
services:
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./public:/usr/share/nginx/html:ro
    restart: unless-stopped
```

## Output (basic)

```yaml
services:
  web:
    image: nginx:alpine
    restart: unless-stopped
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external

x-fibe.gg:
  metadata:
    description: "Static nginx server"
    category: "Web"
```

## What changed

| Before | After | Why |
|---|---|---|
| `ports: ["80:80"]` | `fibe.gg/port: 80` + `fibe.gg/visibility: external` | Routes HTTPS traffic through Traefik without binding host port 80 |
| `volumes: - ./public:/usr/share/nginx/html:ro` | Removed | Relative bind mounts are created as empty directories on the Host and do not carry local files |

Fibe supports relative bind mounts (it creates missing relative directories under the Playground path on the Host), so `./public:/usr/share/nginx/html:ro` starts empty on a remote Host rather than shipping your local HTML. To deliver actual static files, use one of the three options below.

### Option A: inline content via `configs:` (small sites)

```yaml
services:
  web:
    image: nginx:alpine
    restart: unless-stopped
    configs:
      - source: index_html
        target: /usr/share/nginx/html/index.html
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external

configs:
  index_html:
    content: |
      <!doctype html>
      <html>
        <head><title>Hello</title></head>
        <body><h1>Hello, Fibe!</h1></body>
      </html>

x-fibe.gg:
  metadata:
    description: "Inline-content nginx demo"
    category: "Web"
```

See [recipe-configs-block](recipe-configs-block.md).

### Option B: Repository-backed (source-mounted)

```yaml
services:
  web:
    image: nginx:alpine
    restart: unless-stopped
    working_dir: /usr/share/nginx/html
    labels:
      fibe.gg/repo_url: https://github.com/owner/site
      fibe.gg/port: 80
      fibe.gg/visibility: external
      fibe.gg/production: "false"

x-fibe.gg:
  metadata:
    description: "Static site from a GitHub Repository"
    category: "Web"
```

The Repository root is cloned on the Host and mounted into `/usr/share/nginx/html`.

### Option C: pre-built image

If your CI pipeline builds and pushes the static site image to a container registry:

```yaml
services:
  web:
    image: ghcr.io/owner/site:$$var__TAG
    restart: unless-stopped
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external

x-fibe.gg:
  variables:
    TAG:
      name: "Image tag"
      default: "latest"
      validation: "/^[A-Za-z0-9_.-]+$/"
  metadata:
    description: "Pre-built static site"
    category: "Web"
```

## With a custom subdomain at launch

```yaml
services:
  web:
    image: nginx:alpine
    restart: unless-stopped
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
      fibe.gg/subdomain: site

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "site"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.web.labels.fibe.gg/subdomain
  metadata:
    description: "Static nginx with a configurable subdomain"
    category: "Web"
```

## Root domain (`@`)

To serve the site directly on the Host's root domain:

```yaml
labels:
  fibe.gg/port: 80
  fibe.gg/visibility: external
  fibe.gg/subdomain: "@"
```

The public URL becomes `https://<root-domain>/` with no subdomain prefix.

## Pitfalls

- **Leaving raw `ports:` in the template**: Fibe automatically strips raw `ports:` with a warning unless `x-fibe.gg.metadata.preserve_ports: true`, and Traefik only routes services that declare `fibe.gg/port` (and `fibe.gg/visibility`). Remove `ports:` to keep the template warning-free and explicit.
- **Relying on local host bind mounts for site content**: relative bind mounts start empty on the Host, and absolute host paths are not portable across Hosts. Ship static assets through `configs:`, a Repository source mount, or a pre-built image.
- **Bind-mounting `/etc/nginx/nginx.conf` from a local path**: the same issue applies. Embed custom nginx configuration inline with `configs:`.

## Related skills

[recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-configs-block](recipe-configs-block.md), [recipe-source-mount](recipe-source-mount.md), [recipe-add-subdomain](recipe-add-subdomain.md), [convert-compose-to-fibe](convert-compose-to-fibe.md).
