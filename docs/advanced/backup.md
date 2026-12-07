---
title: Data Backup
description: Export and import workspace resources on Enterprise, and back up or restore a complete Community or Enterprise installation.
slug: /advanced/backup
sidebar_position: 14
image: /img/og/advanced-backup.png
keywords: [backup, restore, data transfer, SQLite, PostgreSQL, installation]
---

Fibe separates **workspace resource transfers** (Enterprise-only JSONL export/import for a Personal or Team workspace) from **full installation backups** (performed by the operator while the installation is stopped).

## Export and import workspace resources

:::info[Enterprise]
**Profile → Advanced Settings → Data Backup** (labeled **Backup and restore**) is Enterprise-only. Community installations back up and restore the entire `/data` directory or Docker volume instead (see [Back up a Community installation](#back-up-a-community-installation)).
:::

Select the Personal or Team workspace first. Data Backup transfers workspace resource definitions; it is not a full installation backup and does not capture container volumes or files on Hosts.

### Export selected resources

1. Open **Profile → Advanced Settings → Data Backup** and select the **Export** tab.
2. Choose the resource families to include: ENV packs, Repositories, Hosts, Specs, Agents, Playgrounds, Templates, Secrets, and webhook endpoints.
3. Optionally check **Email me when finished** and click **Start export**.
4. Track progress on the **History** tab and click **Download archive** once completed. By default, finished exports remain downloadable for 24 hours (configurable under Admin Settings).

The archive uses a bounded JSONL transfer format. Secret Vault values are never exported—Secret entries carry names and descriptions only. Exports omit user profile and session records, API keys, Audit Logs, Host container data, and external Git or registry contents.

<figure className="screenshot">
  <img src="/img/screens/enterprise/transfer.jpg" alt="Data Backup history with a completed export and a Download archive button" loading="lazy" />
  <figcaption>Profile → Advanced Settings → Data Backup → History: download a completed export.</figcaption>
</figure>

### Import an archive

1. Open **Profile → Advanced Settings → Data Backup** and select the **Import** tab.
2. Choose the resource families to import and select the archive file. Default limits are **50 MB** per upload and **5,000** records per import (configurable under Admin Settings).
3. Choose a conflict strategy: **Skip existing resources** leaves matching destination records unchanged; **Merge existing resources** updates matching records where supported.
4. Click **Start import** and monitor progress on the **History** tab. An active transfer can be cancelled, and a completed import that reports itself rollbackable offers **Rollback import** in History.

Imported Secrets contain metadata with no secret value—enter usable values in **Secret Vault** before running workloads that depend on them. Imported resources stay bound to the selected workspace and never transfer authority from the source workspace.

## Back up a Community installation

Fibe Community stores its SQLite database, installation identity, encryption keys, SSH state, and local files (`/data/files/blobs`) in a single `/data` directory or Docker volume (default `fibe-community-data`). Community uses built-in local storage only and does not use S3.

Always take a complete stopped backup before upgrading images:

1. Stop the Fibe container so no process holds `/data/installation.lock` or writes to SQLite:

   ```sh
   docker compose stop api
   docker compose ps api   # confirm the api service has exited
   ```

2. Copy or archive the entire `/data` directory (or Docker volume) in one consistent snapshot, keeping the SQLite database, any WAL files, installation identity, encryption keys, and `/data/files/blobs` together.
3. Start the service again (`docker compose start api`).

To roll back an upgrade, stop `api`, restore the complete pre-upgrade `/data` backup preserving file permissions and ownership, and start the previous image. Changing to an older image alone does not reverse forward schema migrations.

## Back up an Enterprise installation

Fibe Enterprise stores state across PostgreSQL, S3-compatible object storage (`FIBE_S3_URL` / `FIBE_S3_URL_FILE`), and the persistent installation identity directory (`/installation/identity`).

1. Stop all Fibe roles (`api` and `worker`).
2. Export the PostgreSQL database using PostgreSQL's own dump or snapshot tools, and back up the matching S3 bucket at the same stopped point.
3. Preserve the installation identity directory, encryption keys, and private service input files alongside the database and S3 backups.

To restore or roll back, import the PostgreSQL export, restore the matching S3 snapshot, and start Fibe with the original installation identity, keys, and service inputs before restarting the target image.

## Data outside the control plane

On both editions, Host workload containers and Docker volumes, external Git repositories, and container registries live outside Fibe's control-plane storage. Back those systems up separately according to their own retention policies.

## Related

- [Self-hosted operation](/concepts/self-hosted/): installation layout, upgrades, and operator responsibilities.
- [Hosts](/concepts/hosts/): workload machines and their persistent volumes.
- [Secret Vault & Job ENV](/advanced/secrets/) (Enterprise): re-entering secret values omitted from workspace exports.
