---
title: Compose Exam Practice
description: The seven official "Comment adequately on the following DOCKER COMPOSE file" examples, with element-by-element model answers and what each one tests.
sidebar:
  order: 4
---

:::note[Source]
This page covers the official PDF **compose-exam.pdf** ("Docker Compose exam practice"), published by the teachers as practice for the open question **"Comment adequately on the following DOCKER COMPOSE file."** It contains seven real-world Compose files, each with an **element-by-element model answer** and a **point to notice**.

The model answers are summarized here following the PDF. Boxes titled **Beyond the PDF** add remarks that are not in the official answers. The general method is on the [Exam Preparation](../#how-to-comment-on-a-compose-file) page.
:::

## How to Use This Page

1. Read the file and **write your own comment**, one row per element (`service / key`), before opening the model answer.
2. For files with several networks, **draw the topology** first: who can talk to whom is often the core of the answer.
3. Compare with the model answer and read the **point to notice**.

| # | Example | Main topic |
| --- | --- | --- |
| 1 | [Flask and Redis](#example-1-flask-and-redis-build-ports-and-a-bind-mount) | `build` with `target`, `stop_signal`, bind mount, `depends_on` |
| 2 | [NGINX and Go](#example-2-nginx-and-go-a-read-only-configuration-file) | Long mount syntax, `read_only`, unpublished backend |
| 3 | [Prometheus and Grafana](#example-3-prometheus-and-grafana-two-storage-mechanisms) | Bind mount vs named volume, `container_name`, `restart` |
| 4 | [React, Express and MongoDB](#example-4-react-express-and-mongodb-three-volume-types) | Three volume types, two networks, `expose` |
| 5 | [Nextcloud](#example-5-nextcloud-separate-application-networks) | Network separation, DNS by service name, no `depends_on` |
| 6 | [Traefik](#example-6-traefik-service-discovery-and-routing-labels) | Docker socket, labels, reverse proxy |
| 7 | [Pi-hole and Cloudflared](#example-7-pi-hole-and-cloudflared-dns-and-static-ips) | `${VAR}` interpolation, static IP, `cap_add`, obsolete `version` |

Every model answer starts with the same two rows: **Comments** (are there any, and what do they say) and **`services`** (which services, and on which networks). Do the same.

## Example 1: Flask and Redis: Build, Ports and a Bind Mount

**Key concepts:** [`build` with `target`](../../laboratorio/05-docker-compose/#main-keys), `stop_signal`, [bind mount](../../laboratorio/02-docker-risorse-e-storage/#bind-mounts), [`depends_on`](../../laboratorio/05-docker-compose/#depends_on-and-healthcheck), default network.

```yaml
services:
  redis:
    image: redislabs/redismod
    ports:
      - '6379:6379'
  web:
    build:
      context: .
      target: builder
    # flask requires SIGINT to stop gracefully
    # (default stop signal from Compose is SIGTERM)
    stop_signal: SIGINT
    ports:
      - '8000:8000'
    volumes:
      - .:/code
    depends_on:
      - redis
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | The two `#` lines are ignored by Compose. They explain why this application uses `SIGINT` instead of the usual `SIGTERM` |
| `services` | Two services, `redis` and `web`. With no network declared, both join the **project default network** and resolve each other **by service name** |
| `redis / image` | Prebuilt `redislabs/redismod` image. No tag, so **`latest`** is implied |
| `redis / ports` | Publishes host TCP port 6379 to container port 6379. The **left value is the host** port |
| `web / build` | Builds from the current project directory (`context: .`) and selects the Dockerfile **stage** named `builder` (`target: builder`) |
| `web / stop_signal` | Overrides the stop signal with `SIGINT`. It **does not change how the application starts** |
| `web / ports` | Publishes host port 8000 to container port 8000 |
| `web / volumes` | **Bind-mounts** the project directory at `/code`, read-write by default. The host files **replace** what the image had at that path |
| `web / depends_on` | Starts `redis` before `web`. The short form **does not wait** until Redis is ready to accept requests |

**Point to notice.** The build context and the bind-mount source are **host** paths, while `/code` is a **container** path. Publishing Redis on the host is a separate thing from `web` reaching `redis:6379` over the default network: the second works even without `ports`.

</details>

:::tip[Why this example]
It is the Compose equivalent of a typical development setup: the code is built once (`build`) but then **overlaid live** by the bind mount, so edits on the host are seen without rebuilding. The `stop_signal` comment is a gift: the answer is written in the file.
:::

## Example 2: NGINX and Go: a Read-Only Configuration File

**Key concepts:** long volume syntax, `read_only`, a backend **without published ports**, reverse proxy.

```yaml
services:
  proxy:
    image: nginx
    volumes:
      - type: bind
        source: ./proxy/nginx.conf
        target: /etc/nginx/conf.d/default.conf
        read_only: true
    ports:
      - 80:80
    depends_on:
      - backend

  backend:
    build:
      context: backend
      target: builder
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | **There are none.** YAML comments start with `#` outside quoted strings and are ignored by Compose |
| `services` | `proxy` and `backend`, both on the implicit **default network**, so `proxy` reaches `backend` by its service name |
| `proxy / image` | Prebuilt `nginx` image, implicit `latest` tag |
| `proxy / volumes` | **Long mount syntax**: `type: bind` selects a host bind mount, `source` is `./proxy/nginx.conf`, `target` is `/etc/nginx/conf.d/default.conf`, and `read_only: true` prevents writes from the container through this mount |
| `proxy / ports` | Maps host TCP port 80 to container port 80 |
| `proxy / depends_on` | Starts `backend` before `proxy`, without guaranteeing that it is ready |
| `backend / build` | Build context `backend`, target stage `builder`. The default `Dockerfile` is read from that context |

**Point to notice.** The backend has **no published host port**: the proxy reaches it over the shared network. `read_only` applies to **this one file mount**, not to the whole container filesystem. The NGINX file and the backend project must exist in the original context.

</details>

:::tip[Why this example]
It shows the standard **reverse proxy** pattern: only the proxy is exposed to the outside, the backend is reachable only from inside the project network. Note also that a bind mount can mount a **single file**, not just a directory.
:::

## Example 3: Prometheus and Grafana: Two Storage Mechanisms

The [sample comment](../#how-to-comment-on-a-compose-file) on the Exam Preparation page covers the Prometheus half of this file, which is also the Lab 6 exercise.

**Key concepts:** [bind mount vs named volume](../../laboratorio/02-docker-risorse-e-storage/#persistent-storage), `container_name`, `command`, [restart policies](../../laboratorio/05-docker-compose/#restart-policies), `environment`.

```yaml
services:
  prometheus:
    image: prom/prometheus
    container_name: prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
    ports:
      - 9090:9090
    restart: unless-stopped
    volumes:
      - ./prometheus:/etc/prometheus
      - prom_data:/prometheus
  grafana:
    image: grafana/grafana
    container_name: grafana
    ports:
      - 3000:3000
    restart: unless-stopped
    environment:
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=grafana
    volumes:
      - ./grafana:/etc/grafana/provisioning/datasources

volumes:
  prom_data:
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | There are none. A YAML comment would begin with `#` and would not configure anything |
| `services` | `prometheus` and `grafana`, on the implicit project **default network** |
| `prometheus / image` | `prom/prometheus`, implicit `latest` tag |
| `prometheus / container_name` | Fixes the container name to `prometheus` instead of a generated one. This **prevents scaling** the service to more containers |
| `prometheus / command` | **Replaces the image's default command** with the single argument `--config.file=...`. The image **entrypoint remains** and launches Prometheus |
| `prometheus / ports` | Publishes host port 9090 to container port 9090 |
| `prometheus / restart` | `unless-stopped`: restarts the container when it stops, **except** when it was explicitly stopped. An explicitly stopped container stays stopped even after a daemon restart |
| `prometheus / volumes` | `./prometheus:/etc/prometheus` is a read-write **bind mount** for the configuration. `prom_data:/prometheus` mounts a Docker-managed **named volume** for the collected data |
| `grafana / image` | `grafana/grafana`, implicit `latest` tag |
| `grafana / container_name` | Fixes the name to `grafana`, with the same scaling restriction |
| `grafana / ports` | Publishes host port 3000 to container port 3000 |
| `grafana / restart` | Same `unless-stopped` policy |
| `grafana / environment` | Sets the initial admin user and password. These are **demonstration credentials in plain text** |
| `grafana / volumes` | Bind-mounts `./grafana` into the data-source **provisioning** directory |
| top-level `volumes` | Declares `prom_data` with default settings. Its real Docker name is normally **prefixed with the project name** |

**Point to notice.** The Prometheus named volume **survives** container replacement and `docker compose down`; `down -v` removes it. Grafana has **no data-directory mount**: its configuration bind mount is not the same as persisting its database.

</details>

:::tip[Why this example]
The real question is **what survives a restart**. Prometheus data is in a named volume, so it persists. Grafana's dashboards and users are written inside the container, so they are lost when the container is recreated: mounting configuration files is not persistence.
:::

## Example 4: React, Express and MongoDB: Three Volume Types

**Key concepts:** bind mount, **anonymous volume**, named volume, [multiple networks](../../laboratorio/05-docker-compose/#multiple-networks-and-resources), `expose`, `stdin_open`, `restart: always`.

```yaml
services:
  frontend:
    build:
      context: frontend
      target: development
    ports:
      - 3000:3000
    stdin_open: true
    volumes:
      - ./frontend:/usr/src/app
      - /usr/src/app/node_modules
    restart: always
    networks:
      - react-express
    depends_on:
      - backend

  backend:
    restart: always
    build:
      context: backend
      target: development
    volumes:
      - ./backend:/usr/src/app
      - /usr/src/app/node_modules
    depends_on:
      - mongo
    networks:
      - express-mongo
      - react-express
    expose:
      - 3000

  mongo:
    restart: always
    image: mongo:4.2.0
    volumes:
      - mongo_data:/data/db
    networks:
      - express-mongo
    expose:
      - 27017

networks:
  react-express:
  express-mongo:

volumes:
  mongo_data:
```

Topology to draw before answering:

```text
 host:3000
     │
 [frontend] ──react-express── [backend] ──express-mongo── [mongo]
                                                            │
                                                       mongo_data
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | There are none. Indentation defines the YAML structure; a `#` line would be ignored |
| `services` | `frontend`, `backend` and `mongo`. Their **explicit network memberships** decide which pairs share a network |
| `frontend / build` | Builds the `frontend` context, stage `development` |
| `frontend / ports` | Publishes host port 3000 to container port 3000 |
| `frontend / stdin_open` | Keeps stdin open, like `docker run -i`. It **does not allocate a terminal** |
| `frontend / volumes` | `./frontend:/usr/src/app` **bind-mounts** the source code. `/usr/src/app/node_modules` creates an **anonymous volume** at that nested path, **masking** the host's `node_modules` and keeping the container's dependencies |
| `frontend / restart` | `always`: restarts the container whenever its process exits. A manual stop suspends this until a daemon restart or an explicit start |
| `frontend / networks` | Only on `react-express`, shared with `backend` |
| `frontend / depends_on` | Starts `backend` first, without waiting for readiness |
| `backend / restart` | Same `always` policy |
| `backend / build` | Builds the `backend` context, stage `development` |
| `backend / volumes` | Bind mount of `./backend` plus a **separate** anonymous volume for its `node_modules` |
| `backend / depends_on` | Starts `mongo` first: the database may still be initializing when the backend starts |
| `backend / networks` | On **both** networks, so it reaches `mongo` and `frontend`. This **does not make it a router** |
| `backend / expose` | Declares container port 3000 **without publishing** it. `expose` is documentation, **not a firewall** |
| `mongo / restart` | Same `always` policy |
| `mongo / image` | `mongo` image with an **explicit tag**, `4.2.0` |
| `mongo / volumes` | Named volume `mongo_data` at `/data/db`: **persists** the database files |
| `mongo / networks` | Only on `express-mongo`. **`frontend` and `mongo` do not share a network** |
| `mongo / expose` | Declares port 27017 without publishing it |
| top-level `networks` | Declares the two networks with default settings: on a local engine, two separate **user-defined bridge** networks |
| top-level `volumes` | Declares `mongo_data` as a Docker-managed named volume |

**Point to notice.** The file shows all three kinds of mounts together: bind mounts, anonymous volumes and a named volume. The anonymous `node_modules` volumes are **distinct per container**, they are not `mongo_data`, and they get no stable user-chosen name.

</details>

:::tip[Why this example]
It is the best summary of [persistent storage](../../laboratorio/02-docker-risorse-e-storage/#mount-rules) in one file. The anonymous volume trick is worth knowing by heart: the bind mount of the code would **hide** the `node_modules` installed in the image, and the anonymous volume on the more specific path keeps them visible. On the network side, the answer must say explicitly that the frontend **cannot reach** the database.
:::

## Example 5: Nextcloud: Separate Application Networks

**Key concepts:** network separation, [DNS by service name](../../laboratorio/04-docker-networking/#service-discovery), named volumes, `command` with options, **missing** `depends_on`.

```yaml
services:
  nc:
    image: nextcloud:apache
    restart: always
    ports:
      - 80:80
    volumes:
      - nc_data:/var/www/html
    networks:
      - redisnet
      - dbnet
    environment:
      - REDIS_HOST=redis
      - MYSQL_HOST=db
      - MYSQL_DATABASE=nextcloud
      - MYSQL_USER=nextcloud
      - MYSQL_PASSWORD=nextcloud
  redis:
    image: redis:alpine
    restart: always
    networks:
      - redisnet
    expose:
      - 6379
  db:
    image: mariadb:10.5
    command: --transaction-isolation=READ-COMMITTED --binlog-format=ROW
    restart: always
    volumes:
      - db_data:/var/lib/mysql
    networks:
      - dbnet
    environment:
      - MYSQL_DATABASE=nextcloud
      - MYSQL_USER=nextcloud
      - MYSQL_ROOT_PASSWORD=nextcloud
      - MYSQL_PASSWORD=nextcloud
    expose:
      - 3306

volumes:
  db_data:
  nc_data:

networks:
  dbnet:
  redisnet:
```

Topology to draw before answering:

```text
                  host:80
                     │
 [redis] ──redisnet── [nc] ──dbnet── [db]
                      │               │
                   nc_data         db_data
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | There are none |
| `services` | `nc` (the web application), `redis` (the cache) and `db` (MariaDB) |
| `nc / image` | `nextcloud` image, tag `apache` |
| `nc / restart` | `always`, subject to Docker's manual-stop behaviour |
| `nc / ports` | Publishes host port 80 to container port 80 |
| `nc / volumes` | Named volume `nc_data` at `/var/www/html`, for the application files and the data stored below that path |
| `nc / networks` | On both `redisnet` and `dbnet`, so it talks to the cache and the database |
| `nc / environment` | `REDIS_HOST=redis` and `MYSQL_HOST=db` use **service-name DNS**. The `MYSQL_*` variables give database name and application credentials, all `nextcloud` here |
| `redis / image` | `redis` image, tag `alpine` |
| `redis / restart` | `always` |
| `redis / networks` | Only `redisnet`, shared with `nc` |
| `redis / expose` | Declares port 6379 without publishing it |
| `db / image` | `mariadb` image, tag `10.5` |
| `db / command` | **Replaces the default command** with two server options. The MariaDB image **entrypoint** handles them |
| `db / restart` | `always` |
| `db / volumes` | Named volume `db_data` at `/var/lib/mysql`: **persists** the database |
| `db / networks` | Only `dbnet`, shared with `nc`. **`redis` and `db` do not share a network** |
| `db / environment` | `MYSQL_DATABASE` and `MYSQL_USER` create database and user **at initial setup**. `MYSQL_ROOT_PASSWORD` and `MYSQL_PASSWORD` set the root and application passwords (plain text) |
| `db / expose` | Declares port 3306 without publishing it |
| top-level `volumes` | Declares `db_data` and `nc_data` with default settings |
| top-level `networks` | Declares `dbnet` and `redisnet` with default settings. They do **not** set `internal: true` |

**Point to notice.** There is **no `depends_on`**, so the file sets **no startup order**. Network separation controls direct connectivity between containers, but the networks are **not isolated from outbound access**. An existing database volume is **not reinitialized** just by changing the `MYSQL_*` values.

</details>

:::tip[Why this example]
Compare it with Example 4: the same "hub" topology (one service on two networks), but here the hub is the application, and the cache and database cannot see each other. The two traps are what is **missing**: no `depends_on` means no order at all, and no `internal: true` means the networks are not isolated from the outside. The last remark is also important: the `MYSQL_*` variables only act the **first time**, on an empty volume.
:::

## Example 6: Traefik: Service Discovery and Routing Labels

**Key concepts:** Docker socket mount, labels as configuration, short `build` syntax, reverse proxy with automatic discovery.

```yaml
services:
  frontend:
    image: traefik:2.6
    command: --providers.docker --entrypoints.web.address=:80 --providers.docker.exposedbydefault=false
    ports:
      # The HTTP port
      - "80:80"
    volumes:
      # So that Traefik can listen to the Docker events
      - /var/run/docker.sock:/var/run/docker.sock
    depends_on:
      - backend
  backend:
    build: backend
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.go.rule=Path(`/`)"
      - "traefik.http.services.go.loadbalancer.server.port=80"
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | The `#` lines are ignored. They identify the HTTP port and explain the Docker socket mount, used to receive Docker events |
| `services` | `frontend` (Traefik) and `backend` (the Go application), on the implicit **default network** |
| `frontend / image` | `traefik` image, tag `2.6` |
| `frontend / command` | Enables the **Docker provider**, creates the `web` entrypoint listening on `:80` and **disables automatic exposure** of containers without labels |
| `frontend / ports` | Publishes host port 80 to port 80 of the Traefik container |
| `frontend / volumes` | **Bind-mounts the host Docker socket**. Traefik can query Docker, but this grants powerful access to the **Docker daemon**: it must be treated as **privileged access** |
| `frontend / depends_on` | Starts `backend` first, without waiting for readiness |
| `backend / build` | **Short syntax**: builds from the `backend` directory with its default Dockerfile |
| `backend / labels` | `traefik.enable=true` opts the service into discovery. The router rule `` Path(`/`) `` matches **exactly** the `/` path. The service label selects backend container port 80 |

**Point to notice.** Requests reach Traefik through the published port, so the backend needs **no host-port mapping**. The labels configure **Traefik**, not Compose networking. The Docker socket mount is **read-write** by default.

</details>

:::tip[Why this example]
Same proxy pattern as Example 2, but the routing is not in a configuration file: Traefik **discovers** the services by reading their labels through the Docker API. The point you must not miss is security: whoever controls `/var/run/docker.sock` can create containers, mount the host filesystem and in practice **control the host**.
:::

## Example 7: Pi-hole and Cloudflared: DNS and Static IPs

The longest file. It mixes Compose syntax with **application-specific** settings: comment the Compose part precisely and summarize the application variables.

**Key concepts:** obsolete `version`, `${VAR}` **interpolation**, TCP and UDP ports, static IP with `ipam`, `cap_add`, `#` inside values, commented-out blocks.

```yaml
version: '3.7'
services:

  cloudflared:
    image: visibilityspots/cloudflared
    container_name: cloudflared
    ports:
      - "5054:5054/tcp"
      - "5054:5054/udp"
    environment:
      - TZ=${TIMEZONE}
      - PORT=5054
      - ADDRESS=0.0.0.0
    restart: always
    networks:
      dns-net:
        ipv4_address: 172.20.0.2

  pihole:
    container_name: pihole
    image: pihole/pihole:latest
    ports:
      - "53:53/tcp"
      - "53:53/udp"
      - "67:67/udp"
      - "8080:80/tcp"
      - "8443:443/tcp"
    environment:
      - TZ=${TIMEZONE}
      - PIHOLE_DNS_=172.20.0.2#5054;1.1.1.1 # referencing by name results in "Invalid IP detected in PIHOLE_DNS_: cloudflared#5054"
      - WEBPASSWORD=${PIHOLE_PW}
      - REV_SERVER=true
      - REV_SERVER_TARGET=${PIHOLE_ROUTER_IP}
      - REV_SERVER_DOMAIN=${PIHOLE_NETWORK_DOMAIN}
      - REV_SERVER_CIDR=${PIHOLE_REVERSE_DNS}
      - ServerIP=${PIHOLE_HOST_IP}
      - ServerIPv6=${PIHOLE_HOST_IPV6}
    #dns:
      #- 127.0.0.1 # "Sets your container's resolve settings to localhost so it can resolve DHCP hostnames [...]" - github.com/pi-hole/docker-pi-hole
      #- 1.1.1.1 # Backup server
    volumes: # store your data between container upgrades
      - "/etc/pihole/:/etc/pihole/"
      - "/etc/dnsmasq.d/:/etc/dnsmasq.d/"
    cap_add:
      - NET_ADMIN # Recommended but not required (DHCP needs NET_ADMIN) https://github.com/pi-hole/docker-pi-hole#note-on-capabilities
    depends_on:
      - "cloudflared"
    restart: always
    networks:
      - dns-net

networks:
  dns-net:
    ipam:
      config:
        - subnet: 172.20.0.0/24
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| Comments | A `#` starts a comment when it is outside a quoted string and **preceded by whitespace**. The commented-out `dns` block is **inactive**. The other comments explain the address choice, persistence and the `NET_ADMIN` capability |
| `version` | `3.7` identifies the old Compose file format. Current Docker Compose treats this field as **obsolete** and uses the current specification |
| `services` | `cloudflared` (the upstream DNS proxy) and `pihole` (the filtering DNS service) |
| `cloudflared / image` | `visibilityspots/cloudflared`, implicit `latest` tag |
| `cloudflared / container_name` | Fixed name: prevents multiple replicas |
| `cloudflared / ports` | Publishes 5054 separately for **TCP and UDP**: two protocol-specific mappings |
| `cloudflared / environment` | `TZ` comes from Compose **interpolation** of `TIMEZONE`. `PORT` and `ADDRESS` make the proxy listen on port 5054 on all IPv4 interfaces of the container |
| `cloudflared / restart` | `always` |
| `cloudflared / networks` | Joins `dns-net` with the **static** address `172.20.0.2`, which belongs to the subnet declared below |
| `pihole / container_name` | Fixed name `pihole` |
| `pihole / image` | `pihole/pihole:latest`: a **mutable tag** does not guarantee compatibility with these historical settings |
| `pihole / ports` | 53 TCP and UDP (DNS), 67 UDP (DHCP), host 8080 to container 80 and host 8443 to container 443 |
| `pihole / environment` (DNS) | `PIHOLE_DNS_` points to the proxy's address and port plus a second resolver. The `#5054` **is part of the value**; the later `#` preceded by a space **starts a comment** |
| `pihole / environment` (password) | `WEBPASSWORD` takes `PIHOLE_PW` by interpolation: it becomes a **container environment variable** |
| `pihole / environment` (reverse DNS) | `REV_SERVER=true` enables reverse DNS; the `REV_SERVER_*` values come from interpolation |
| `pihole / environment` (addresses) | `ServerIP` and `ServerIPv6` configure the **application**: they do **not** assign Docker network addresses |
| `pihole / volumes` | **Bind-mounts** the absolute host directories `/etc/pihole/` and `/etc/dnsmasq.d/`, read-write, to keep the configuration across container replacement |
| `pihole / cap_add` | Adds the Linux **`NET_ADMIN`** capability, needed for DHCP: **more privileges** than the default set |
| `pihole / depends_on` | Starts `cloudflared` first, without waiting for DNS readiness |
| `pihole / restart` | `always` |
| `pihole / networks` | Joins `dns-net` with a **dynamic** address: only `cloudflared` asks for a static one |
| top-level `networks` | `dns-net` with `ipam.config` setting the IPv4 subnet `172.20.0.0/24`, which contains `172.20.0.2`. It must not overlap other host or Docker routes |

**Point to notice.** The `${...}` values are substituted **by Compose**, from the environment of the shell that runs it or from a project `.env` file. They are **not looked up inside the running container**. This is a historical example: the Pi-hole settings must be checked against the image version before real use.

</details>

:::tip[Why this example]
It collects the "advanced" keys of the [Details That Make the Difference](../#details-that-make-the-difference-1) table: `version`, `${VAR}`, `cap_add`, `ipv4_address`. The reason for the static IP is in the comment: Pi-hole accepts **only IP addresses** as upstream DNS, so `cloudflared` cannot be referenced by service name and needs a fixed address.
:::

:::note[Beyond the PDF]
`.env` files are read by Compose for interpolation, while the `env_file` key passes variables **into** the container. The two are often confused.
:::

## Recurring Patterns

| Pattern | Examples | One-line comment |
| --- | --- | --- |
| Image with no tag | 1, 2, 3, 7 | Implicitly `latest` |
| `build` with `target` | 1, 2, 4 | Selects a Dockerfile stage |
| No `networks` key | 1, 2, 3, 6 | Everything on the project default network, DNS by service name |
| Several networks | 4, 5 | Draw them: a service on two networks is **not a router** |
| `ports` vs `expose` | 4, 5 | `expose` does not publish and is not a firewall |
| Unpublished backend | 2, 4, 5, 6 | Reached over the network, not through the host |
| Bind mount | 1, 2, 3, 4, 6, 7 | Host path on the left, overrides the image content |
| Named volume | 3, 4, 5 | Survives `down`, removed by `down -v`, name prefixed by the project |
| Anonymous volume | 4 | Path only, keeps `node_modules` visible under a bind mount |
| `container_name` | 3, 7 | Prevents scaling |
| `command` | 3, 5, 6 | Replaces `CMD`, the `ENTRYPOINT` stays |
| `depends_on` | 1, 2, 4, 6, 7 | Order only, **not readiness**. Missing in 5: no order at all |
| `restart` | 3, 4, 5, 7 | `always` vs `unless-stopped`: they differ after a daemon restart |
| Plain-text passwords | 3, 5, 7 | Demonstration only; with `${VAR}` they come from the Compose environment |
| Extra privileges | 6, 7 | Docker socket, `cap_add` |

## Mistakes to Avoid

The PDF has no final list for Compose, but the points to notice repeat the same few ideas:

- **Left is host, right is container**, both in `ports` and in bind mounts.
- `depends_on` sets the **start order**, it does not wait for the service to be **ready**.
- `expose` and an unpublished port do not block anything: services on the same network can still connect.
- A service on two networks **does not route** traffic between them.
- Mounting configuration files is **not** persisting data: check which path holds the data.
- `read_only` applies to **one mount**, not to the container.
- `${VAR}` is resolved **by Compose** before starting, not inside the container.
- `command` replaces the image `CMD`, not the `ENTRYPOINT`.
