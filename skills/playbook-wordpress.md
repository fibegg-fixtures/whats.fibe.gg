---
name: playbook-wordpress
description: Use to convert a WordPress + MariaDB/MySQL docker-compose into a Fibe template with static images, generated database passwords, and persistent volumes.
---

# Playbook: WordPress

WordPress with MariaDB (or MySQL) is a standard two-service static template with two named volumes and public HTTPS routing.

## Input (typical WordPress Compose file)

```yaml
version: "3"
services:
  wordpress:
    image: wordpress:latest
    ports:
      - "8080:80"
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_USER: wp
      WORDPRESS_DB_PASSWORD: wp_password
      WORDPRESS_DB_NAME: wordpress
    depends_on:
      - db
    volumes:
      - wp_data:/var/www/html

  db:
    image: mariadb:11
    environment:
      MARIADB_ROOT_PASSWORD: root_pw
      MARIADB_DATABASE: wordpress
      MARIADB_USER: wp
      MARIADB_PASSWORD: wp_password
    volumes:
      - db_data:/var/lib/mysql

volumes:
  wp_data:
  db_data:
```

## Output (Fibe template)

```yaml
services:
  wordpress:
    image: wordpress:$$var__WP_VERSION
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_USER: wp
      WORDPRESS_DB_NAME: wordpress
      WORDPRESS_DB_PASSWORD: placeholder        # overwritten by path binding
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - wp_data:/var/www/html
    restart: unless-stopped
    labels:
      fibe.gg/port: 80
      fibe.gg/visibility: external
      fibe.gg/subdomain: blog

  db:
    image: mariadb:$$var__MARIADB_VERSION
    environment:
      MARIADB_DATABASE: wordpress
      MARIADB_USER: wp
      MARIADB_PASSWORD: placeholder             # overwritten by path binding
      MARIADB_ROOT_PASSWORD: placeholder        # overwritten by path binding
    volumes:
      - db_data:/var/lib/mysql
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s

volumes:
  wp_data:
  db_data:

x-fibe.gg:
  variables:
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "blog"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.wordpress.labels.fibe.gg/subdomain
    WP_VERSION:
      name: "WordPress image tag"
      default: "latest"
      validation: "/^[A-Za-z0-9_.-]+$/"
    MARIADB_VERSION:
      name: "MariaDB version"
      default: "11"
      validation: "/^[A-Za-z0-9_.-]+$/"
    DB_USER_PASSWORD:
      name: "Database user password"
      required: true
      random: true
      secret: true
      sensitive: true
      paths:
        - services.db.environment.MARIADB_PASSWORD
        - services.wordpress.environment.WORDPRESS_DB_PASSWORD
    DB_ROOT_PASSWORD:
      name: "Database root password"
      required: true
      random: true
      secret: true
      sensitive: true
      path: services.db.environment.MARIADB_ROOT_PASSWORD
  metadata:
    description: "WordPress with MariaDB and persistent volumes"
    category: "Productivity"
```

## What changed

| Before | After | Why |
|---|---|---|
| `ports: ["8080:80"]` | `fibe.gg/port: 80` + `fibe.gg/visibility: external` | Serves HTTPS through Traefik on a subdomain |
| Hardcoded `wp_password` | `random: true` variable (`DB_USER_PASSWORD`) | Generated and stored encrypted with the Spec |
| Hardcoded `root_pw` | Separate `random: true` variable (`DB_ROOT_PASSWORD`) | Keeps the MariaDB root password distinct from the app user |
| `wordpress:latest` | `wordpress:$$var__WP_VERSION` | Allows pinning the WordPress tag at launch |
| `db:3306` | Unchanged | Uses Compose internal service DNS |

## Persistent volumes

Both `wp_data` and `db_data` are named volumes so site uploads and database state survive container restarts. Enable persistent volumes on the Spec (`persist_volumes`) if you want those volumes to outlive Playground teardown and re-attach on the next Playground on the same Host, and include them in your Host backup plan.

## Notes on WordPress behind Traefik

- WordPress serves `/wp-admin`, `/wp-login.php`, and site pages on port `80`, so no `fibe.gg/path_rule` is needed.
- To pin `WP_HOME` and `WP_SITEURL` to the Playground's public URL, set `WORDPRESS_CONFIG_EXTRA`:
  ```yaml
  WORDPRESS_CONFIG_EXTRA: |
    define('WP_HOME', 'https://$$var__SUBDOMAIN.$$root_domain');
    define('WP_SITEURL', 'https://$$var__SUBDOMAIN.$$root_domain');
  ```
- Because Traefik terminates TLS and forwards HTTP to the container, trust `X-Forwarded-Proto` so WordPress recognizes HTTPS:
  ```yaml
  WORDPRESS_CONFIG_EXTRA: |
    if (!empty($$_SERVER['HTTP_X_FORWARDED_PROTO']) && $$_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') {
      $$_SERVER['HTTPS'] = 'on';
    }
    define('FORCE_SSL_ADMIN', true);
  ```
  `$$_SERVER` escapes `$` for Docker Compose, and Fibe's template compiler ignores it because it does not match `$$var__NAME`.

## Adding a Redis object cache

If you use a Redis object-cache plugin (such as Redis Object Cache or W3 Total Cache), add a `cache` service and declare `redis_data:` under top-level `volumes:`:

```yaml
services:
  cache:
    image: redis:8-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

  wordpress:
    environment:
      WORDPRESS_CONFIG_EXTRA: |
        define('WP_REDIS_HOST', 'cache');
        define('WP_REDIS_PORT', 6379);
    depends_on:
      cache:
        condition: service_started
```

Install and enable the cache plugin inside WordPress; the PHP constants wire it to the `cache` service.

## Pitfalls

- **Login loops or admin AJAX `403` errors**: WordPress does not recognize HTTPS behind Traefik. Add the `X-Forwarded-Proto` snippet to `WORDPRESS_CONFIG_EXTRA`.
- **`upload_max_filesize` limits media uploads**: mount a small PHP `.ini` override via `configs:` or use a custom image with higher limits.
- **Changing MariaDB major versions on an existing volume**: on-disk formats can differ across major releases. Pin `MARIADB_VERSION` and avoid downgrading.
- **Wrong `WORDPRESS_DB_HOST` service name**: Compose DNS matches the exact service key (`db:3306`).

## Related skills

[recipe-ports-to-expose](recipe-ports-to-expose.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [recipe-named-volumes](recipe-named-volumes.md), [recipe-depends-on](recipe-depends-on.md), [recipe-add-subdomain](recipe-add-subdomain.md), [playbook-postgres-app](playbook-postgres-app.md).
