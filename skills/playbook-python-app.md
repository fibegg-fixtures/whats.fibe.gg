---
name: playbook-python-app
description: Use to convert a Python web docker-compose (FastAPI, Django, or Flask) with Postgres into a Fibe template, with dev-mode source mount and production zero-downtime variants.
---

# Playbook: Python web app

Convert a FastAPI, Django, or Flask app with Postgres into a Fibe template, covering both development (live source mount with auto-reload) and production (built image with zero-downtime rollouts).

## Input (typical Python Compose file)

```yaml
version: "3"
services:
  app:
    build: .
    ports:
      - "8000:8000"
    volumes:
      - .:/app
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/app
    depends_on:
      - db
    command: uvicorn app:main --host 0.0.0.0 --reload
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: app
      POSTGRES_PASSWORD: secret
    volumes:
      - pg_data:/var/lib/postgresql/data

volumes:
  pg_data:
```

## Output: dev variant

```yaml
services:
  app:
    image: python:3.12
    working_dir: /app
    volumes:
      - pip_cache:/root/.cache/pip
    environment:
      DATABASE_URL: postgres://app:$$var__DB_PASS@db:5432/$$var__DB_NAME
      PYTHONUNBUFFERED: "1"
      PYTHONDONTWRITEBYTECODE: "1"
    depends_on:
      db:
        condition: service_healthy
    labels:
      fibe.gg/repo_url: https://github.com/owner/repo
      fibe.gg/branch: main
      fibe.gg/start_command: sh -c "pip install -r requirements.txt && uvicorn app:main --host 0.0.0.0 --reload"
      fibe.gg/port: 8000
      fibe.gg/visibility: external
      fibe.gg/production: "false"
      fibe.gg/subdomain: py-app

  db:
    image: postgres:17.5
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: app
      POSTGRES_PASSWORD: placeholder
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 5s
      retries: 10
      start_period: 30s

volumes:
  pg_data:
  pip_cache:

x-fibe.gg:
  variables:
    REPO_URL:
      name: "Repository URL"
      required: true
      path: services.app.labels.fibe.gg/repo_url
    BRANCH:
      name: "Branch"
      required: true
      default: "main"
      path: services.app.labels.fibe.gg/branch
    SUBDOMAIN:
      name: "Subdomain"
      required: true
      default: "py-app"
      validation: "/^[a-z0-9][a-z0-9-]*[a-z0-9]$/"
      path: services.app.labels.fibe.gg/subdomain
    DB_NAME:
      name: "Database name"
      required: true
      default: "app"
      path: services.db.environment.POSTGRES_DB
    DB_PASS:
      name: "Postgres password"
      required: true
      random: true
      secret: true
      sensitive: true
      path: services.db.environment.POSTGRES_PASSWORD
  metadata:
    description: "Python web app (FastAPI/Django/Flask) with Postgres in source-mount dev mode"
    category: "Development"
    source_defaults: true
```

## Framework cheatsheet (`fibe.gg/start_command`)

| Framework | Dev | Production |
|---|---|---|
| FastAPI / uvicorn | `uvicorn app:main --host 0.0.0.0 --reload` | `gunicorn -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000 app:main` |
| Django | `python manage.py runserver 0.0.0.0:8000` | `gunicorn -b 0.0.0.0:8000 project.wsgi` |
| Flask | `flask --app app run --host 0.0.0.0 --debug` | `gunicorn -b 0.0.0.0:8000 app:app` |
| Starlette | `uvicorn app:app --host 0.0.0.0 --reload` | `gunicorn -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000 app:app` |

Django deployments typically also run migrations and static-asset collection before serving:

```yaml
labels:
  fibe.gg/start_command: |
    sh -c "python manage.py migrate --noinput &&
           python manage.py collectstatic --noinput &&
           gunicorn -b 0.0.0.0:8000 project.wsgi"
```

For multi-replica deployments, run those commands in a separate one-shot `setup` service instead (see [playbook-rails-app](playbook-rails-app.md) for that pattern).

## Production variant with zero-downtime

```yaml
services:
  app:
    image: ghcr.io/owner/app:$$var__APP_TAG
    environment:
      DATABASE_URL: postgres://app:$$var__DB_PASS@db:5432/$$var__DB_NAME
    depends_on:
      db:
        condition: service_healthy
    deploy:
      replicas: 2
    labels:
      fibe.gg/port: 8000
      fibe.gg/visibility: external
      fibe.gg/subdomain: py-app
      fibe.gg/zerodowntime: "true"
      fibe.gg/healthcheck_path: /healthz
      fibe.gg/healthcheck_interval: 10s
      fibe.gg/healthcheck_timeout: 5s
      fibe.gg/healthcheck_retries: "5"
      fibe.gg/healthcheck_start_period: 30s

x-fibe.gg:
  variables:
    APP_TAG:
      name: "App image tag"
      default: "latest"
      validation: "/^[A-Za-z0-9_.-]+$/"
    APP_REPLICAS:
      name: "App replicas"
      required: true
      default: "2"
      validation: "/^[1-9][0-9]*$/"
      path: services.app.deploy.replicas
    # ... other variables ...
```

Expose a fast readiness route (for example `GET /healthz` returning `200 OK` in FastAPI or a lightweight health view in Django).

## Adding a Celery worker

```yaml
services:
  app:
    # ... web service as above ...

  worker:
    image: ghcr.io/owner/app:$$var__APP_TAG
    environment:
      DATABASE_URL: postgres://app:$$var__DB_PASS@db:5432/$$var__DB_NAME
      CELERY_BROKER_URL: redis://redis:6379/0
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    command: celery -A project worker --loglevel=info
    # no fibe.gg/port — workers do not serve HTTP

  redis:
    image: redis:8-alpine
    volumes:
      - redis_data:/data
```

Declare `redis_data:` under top-level `volumes:` alongside `pg_data:`.

## Pitfalls

- **Running `uvicorn --reload` without a source mount**: `--reload` only helps when live code is mounted. Use source-mounted dev mode (`fibe.gg/production: "false"`) or drop `--reload` in production.
- **Installing packages on every container start**: `pip install` slows down restarts. Bake dependencies into a Dockerfile for production; reserve startup installs for active dev workflows (with a cached pip volume).
- **Django `ALLOWED_HOSTS` rejecting requests**: include the Playground domain. In dev, `ALLOWED_HOSTS = ["*"]` works; in production, compose the exact hostname from variables (`ALLOWED_HOSTS: "$$var__SUBDOMAIN.$$root_domain"`).
- **Running Flask debug mode in production**: `flask --debug` is unsafe outside development. Serve production apps with Gunicorn.
- **Missing healthcheck endpoint**: zero-downtime rollouts default to `/up`. If the app serves a different readiness path, set `fibe.gg/healthcheck_path` explicitly (for example `/healthz`).

## Related skills

[recipe-build-to-repo-url](recipe-build-to-repo-url.md), [recipe-source-mount](recipe-source-mount.md), [recipe-zero-downtime-healthcheck](recipe-zero-downtime-healthcheck.md), [recipe-random-and-secrets](recipe-random-and-secrets.md), [recipe-depends-on](recipe-depends-on.md), [playbook-postgres-app](playbook-postgres-app.md), [decide-static-vs-dynamic](decide-static-vs-dynamic.md).
