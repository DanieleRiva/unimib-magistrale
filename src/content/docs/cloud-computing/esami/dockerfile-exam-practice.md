---
title: Dockerfile Exam Practice
description: The six official "Comment adequately on the following DOCKERFILE" examples, with statement-by-statement model answers and what each one tests.
sidebar:
  order: 3
---

:::note[Source]
This page covers the official PDF **dockerfile-example-exam.pdf** ("Dockerfile exam practice"), published by the teachers as practice for the open question **"Comment adequately on the following DOCKERFILE."** It contains six real-world Dockerfiles, each with a **statement-by-statement model answer** and a **point to notice**.

The model answers are summarized here following the PDF. Boxes titled **Beyond the PDF** add remarks that are not in the official answers. The general method is on the [Exam Preparation](../#how-to-comment-on-a-dockerfile) page.
:::

## How to Use This Page

1. Read the Dockerfile and **write your own comment**, one row per statement, before opening the model answer.
2. Compare with the model answer: check **what it does**, **when it acts** (build or run) and **consequences**.
3. Read the **point to notice**: it is the detail the example was chosen for, and the most likely trap.

| # | Example | Main topic |
| --- | --- | --- |
| 1 | [BusyBox](#example-1-busybox-a-minimal-filesystem) | `FROM scratch`, `ADD` with a tar archive |
| 2 | [Traefik](#example-2-traefik-platform-arguments-and-a-volume) | Parser directive, `ARG TARGETPLATFORM`, `EXPOSE`, `VOLUME` |
| 3 | [HTTP Echo](#example-3-http-echo-image-metadata-and-build-arguments) | `ARG` vs `ENV`, `LABEL`, named single stage |
| 4 | [Evennia](#example-4-evennia-deferred-instructions-and-game-data) | `ONBUILD`, commented `USER`, conditional `RUN` |
| 5 | [HAProxy](#example-5-haproxy-compilation-privileges-and-shutdown) | Compile and clean in one `RUN`, `USER`, `STOPSIGNAL`, `ENTRYPOINT` + `CMD` |
| 6 | [Go backend](#example-6-go-backend-multistage-build-and-cache-mounts) | Multi-stage, cache mounts, heredocs, `FROM scratch` |

The examples grow in difficulty: 1 to 3 are short, 4 and 5 are long files where the hard part is **not getting lost in the comments and shell code**, 6 is the most conceptual one.

## Example 1: BusyBox: a Minimal Filesystem

A compact historical example: an image created **without a parent operating-system image**.

**Key concepts:** [`FROM scratch`](../../laboratorio/03-dockerfile-e-build/#main-instructions), `ADD` vs `COPY`, exec form of `CMD`.

```dockerfile
# this isn't used for the official published images anymore, but is included for backwards compatibility
# see https://github.com/docker-library/bashbrew/issues/51
FROM scratch
ADD busybox.tar.gz /
CMD ["sh"]
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | Lines starting with `#` are **ignored by the builder**. They say the file is kept for backwards compatibility and link to the upstream discussion |
| `FROM scratch` | Starts from the **empty** base: no programs, libraries or filesystem are inherited |
| `ADD busybox.tar.gz /` | At **build time**, **extracts** the local archive into `/`. Unlike `COPY`, `ADD` automatically unpacks supported local tar archives |
| `CMD ["sh"]` | Sets `sh` as the **default command**, in exec form. Arguments after the image name in `docker run` **replace** it |

**Point to notice.** The archive must be in the **build context**, and it must contain `sh` and the whole filesystem the container needs: `scratch` provides nothing. As the header says, this file is no longer used for the official images.

</details>

:::tip[Why this example]
Three statements, three classic traps: `scratch` means *empty*, `ADD` *unpacks* (here it is the only reason to use it instead of `COPY`), and `CMD` is *replaced*, not appended to, by `docker run` arguments.
:::

## Example 2: Traefik: Platform Arguments and a Volume

Packages a **prebuilt** reverse-proxy binary instead of compiling it in the image. The [sample comment](../#how-to-comment-on-a-dockerfile) on the Exam Preparation page is based on this file.

**Key concepts:** parser directive, `ARG` and automatic platform arguments, [`EXPOSE` and `VOLUME`](../../laboratorio/03-dockerfile-e-build/#main-instructions), `ENTRYPOINT` in exec form.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine:3.24
RUN apk add --no-cache --no-progress ca-certificates tzdata
ARG TARGETPLATFORM
COPY ./dist/$TARGETPLATFORM/traefik /
EXPOSE 80
VOLUME ["/tmp"]
ENTRYPOINT ["/traefik"]
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | There are **no ordinary comments**. The first line starts with `#` but is not a comment |
| `# syntax=docker/dockerfile:1` | **Parser directive**: selects the Dockerfile frontend, stable version 1. It controls parsing and is not an executable instruction |
| `FROM alpine:3.24` | Starts a stage from Alpine Linux 3.24 |
| `RUN apk add ...` | At **build time**, installs trusted CA certificates and time-zone data. `--no-cache` avoids storing the package index, `--no-progress` hides the progress bar |
| `ARG TARGETPLATFORM` | Makes the automatic BuildKit value (e.g. `linux/amd64`) available in this stage. It is **not a runtime environment variable** |
| `COPY ./dist/$TARGETPLATFORM/traefik /` | Copies the **prebuilt** binary for the target platform from the build context to `/traefik` |
| `EXPOSE 80` | **Documents** TCP port 80. Publishing still requires `docker run -p` or equivalent |
| `VOLUME ["/tmp"]` | Declares `/tmp` as a mount point. Without a runtime mount Docker creates an **anonymous volume**: no name is set here |
| `ENTRYPOINT ["/traefik"]` | Starts `/traefik` directly, in exec form. Arguments after the image name are **appended** to it |

**Point to notice.** The release workflow must **first** produce the platform-specific binary: this Dockerfile **does not compile anything**. Port 80 is metadata, not a firewall rule and not a host-port mapping.

</details>

:::tip[Why this example]
It tests the difference between **build time and run time** on almost every line: `ARG` exists only during the build, `EXPOSE` and `VOLUME` are only declarations, and the real publishing and mounting happen with `docker run`.
:::

## Example 3: HTTP Echo: Image Metadata and Build Arguments

Uses a minimal **distroless** base and installs a previously compiled test webserver.

**Key concepts:** `ARG` without a default, `ARG` vs `ENV`, `LABEL`, a named stage that is **not** multi-stage.

```dockerfile
# Copyright IBM Corp. 2016, 2024
# SPDX-License-Identifier: MPL-2.0

FROM gcr.io/distroless/static-debian12:nonroot as default

# TARGETOS and TARGETARCH are set automatically when --platform is provided.
ARG TARGETOS
ARG TARGETARCH
ARG PRODUCT_VERSION
ARG BIN_NAME
ENV PRODUCT_NAME=$BIN_NAME

LABEL name="http-echo" \
      maintainer="HashiCorp Consul Team <consul@hashicorp.com>" \
      vendor="HashiCorp" \
      version=$PRODUCT_VERSION \
      release=$PRODUCT_VERSION \
      licenses="MPL-2.0" \
      summary="A test webserver that echos a response. You know, for kids."

COPY dist/$TARGETOS/$TARGETARCH/$BIN_NAME /
COPY LICENSE /usr/share/doc/$PRODUCT_NAME/LICENSE.txt

EXPOSE 5678/tcp

ENV ECHO_TEXT="hello-world"

ENTRYPOINT ["/http-echo"]
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | Non-executable. They record copyright and the SPDX licence, and explain the automatic platform arguments |
| `FROM ... as default` | Uses the distroless `static-debian12` **nonroot** variant and **names** this single stage `default`. A stage name alone **does not make the build multi-stage** |
| `ARG TARGETOS` | Declares the automatic target OS argument in the stage (e.g. `linux`) |
| `ARG TARGETARCH` | Declares the automatic target architecture argument (e.g. `amd64`) |
| `ARG PRODUCT_VERSION` | Build argument **with no default**: it supplies the version used in the labels |
| `ARG BIN_NAME` | Build argument with no default: the build must supply the binary name, normally `http-echo` |
| `ENV PRODUCT_NAME=$BIN_NAME` | **Persists** `PRODUCT_NAME` in the image environment, initialized from `BIN_NAME` at build time |
| `LABEL ...` | Adds metadata (name, maintainer, vendor, version, release, licence, summary). It **does not change** how the application runs. The backslashes continue a single instruction |
| `COPY dist/.../$BIN_NAME /` | Copies the prebuilt binary chosen by OS, architecture and `BIN_NAME` into `/` |
| `COPY LICENSE ...` | Copies the licence into a documentation directory named after `PRODUCT_NAME` |
| `EXPOSE 5678/tcp` | Documents TCP port 5678, **without publishing** it |
| `ENV ECHO_TEXT=...` | Default value `hello-world`, which `docker run -e` can **override** |
| `ENTRYPOINT ["/http-echo"]` | Runs `/http-echo` directly. `BIN_NAME` **must match** this fixed path |

</details>

:::tip[Why this example]
It is the clearest comparison between **`ARG`** (exists only during the build, here even without defaults) and **`ENV`** (stays in the image and is visible to the running container). The hidden dependency is that the `ENTRYPOINT` path is hard-coded while the copied file name is a build argument: a wrong `--build-arg BIN_NAME` produces an image that does not start.
:::

:::note[Beyond the PDF]
- `distroless` images contain only the application's runtime dependencies, **no shell and no package manager**; the `nonroot` variant already runs as a non-root user, so no `USER` is needed.
- Recent BuildKit versions print a warning when `FROM ... as` uses a different case from `FROM` (`AS` is the recommended spelling). It is only a style warning.
:::

## Example 4: Evennia: Deferred Instructions and Game Data

Builds a Python game-server environment and **registers a trigger** for images derived from it. The file is long because the upstream comments are reproduced unchanged: much of the exercise is recognizing **what is a comment and does not run**.

**Key concepts:** `ARG` with a default and `--build-arg`, `ONBUILD`, `VOLUME`, `WORKDIR`, commented-out instructions.

```dockerfile
#####
# Base docker image for running Evennia-based games in a container.
#
# Install:
#   install `docker` (https://docker.com)
#
# Usage:
#    cd to a folder where you want your game data to be (or where it already is).
#
#        docker run -it --rm -p 4000:4000 -p 4001:4001 -p 4002:4002 -v $PWD:/usr/src/game evennia/evennia
#
#    (If your OS does not support $PWD, replace it with the full path to your current
#    folder).
#
#    You will end up in a shell where the `evennia` command is available. From here you
#    can initialize and/or run the game normally. Use Ctrl-D to exit the evennia docker container.
#    For more info see: https://github.com/evennia/evennia/wiki/Getting-Started#quick-start
#
#    You can also start evennia directly by passing arguments to the folder:
#
#        docker run -it --rm -p 4000:4000 -p 4001:4001 -p 4002:4002 -v $PWD:/usr/src/game evennia/evennia evennia start -l
#
#    This will start Evennia running as the core process of the container. Note that you *must* use -l
#    or one of the foreground modes (like evennia ipstart), since otherwise the container will immediately
#    die because of having no foreground process.
#
# Build modes:
#    Default build mode is editable and installs local Evennia source as:
#        pip install -e /usr/src/evennia[extra]
#    This is convenient for development of both game code and Evennia core.
#
#    To instead build from the latest Evennia release on PyPI:
#        docker build --build-arg EVENNIA_INSTALL_MODE=pypi -t evennia/evennia .
#
# Editable mode development tip:
#    Mount your Evennia checkout to /usr/src/evennia to edit the core live:
#        docker run -it --rm -p 4000:4000 -p 4001:4001 -p 4002:4002 \
#          -v $PWD:/usr/src/game -v /path/to/evennia:/usr/src/evennia evennia/evennia
#
# The evennia/evennia base image is found on DockerHub and can also be used
# as a base for creating your own custom containerized Evennia game. For more
# info, see https://evennia.com/docs/latest/Setup/Installation-Docker
#
FROM python:3.13-alpine
LABEL maintainer="https://www.evennia.com"

ARG EVENNIA_INSTALL_MODE=editable

# install compilation environment
RUN apk update && apk add --no-cache bash gcc jpeg-dev musl-dev procps \
libffi-dev openssl-dev zlib-dev gettext \
g++ gfortran python3-dev cmake openblas-dev

# add the project source; this should always be done after all
# expensive operations have completed to avoid prematurely
# invalidating the build cache.
COPY . /usr/src/evennia

# install dependencies/evennia
# EVENNIA_INSTALL_MODE options:
# - editable (default): install local source in editable mode for Evennia dev.
# - pypi: install latest Evennia release from PyPI.
RUN pip install --no-cache-dir --upgrade pip && \
    if [ "$EVENNIA_INSTALL_MODE" = "pypi" ]; then \
        pip install --no-cache-dir --upgrade evennia[extra]; \
    else \
        pip install --no-cache-dir -e /usr/src/evennia[extra]; \
    fi

# add the game source when rebuilding a new docker image from inside
# a game dir
ONBUILD COPY . /usr/src/game

# make the game source hierarchy persistent with a named volume.
# mount on-disk game location here when using the container
# to just get an evennia environment.
VOLUME /usr/src/game

# set the working directory
WORKDIR /usr/src/game

# set bash prompt and pythonpath to evennia lib
ENV PS1="evennia|docker \w $ "
ENV PYTHONPATH=/usr/src/evennia

# create and switch to a non-root user for runtime security
# -D - do not set a password
# -H - do not create a home directory
# -s /bin/false - set login shell to /bin/false
# RUN adduser -D -H -s /bin/false evennia
# USER evennia

# startup a shell when we start the container
ENTRYPOINT ["/usr/src/evennia/bin/unix/evennia-docker-start.sh"]

# expose the telnet, webserver and websocket client ports
EXPOSE 4000 4001 4002
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | Ignored by the builder. They document usage, installation modes and the purpose of each block. The **commented-out `RUN` and `USER` are inactive** |
| `FROM python:3.13-alpine` | Starts from Python 3.13 on Alpine Linux |
| `LABEL maintainer=...` | Records the maintainer website as image metadata |
| `ARG EVENNIA_INSTALL_MODE=editable` | Build argument with default `editable`. `--build-arg EVENNIA_INSTALL_MODE=pypi` selects the other branch |
| `RUN apk update && apk add ...` | Updates the package index and installs Bash, compilers and native development libraries needed by the Python dependencies. The backslashes continue **one instruction** |
| `COPY . /usr/src/evennia` | Copies the build context into `/usr/src/evennia`, respecting `.dockerignore` |
| `RUN pip install ...` | Upgrades pip, then installs Evennia with its extras **from PyPI** if the argument is `pypi`, otherwise installs the copied checkout **in editable mode** |
| `ONBUILD COPY . /usr/src/game` | **Registers** the instruction for a later **child image** build that uses this image as its base. It will copy the **child's** build context, not this one |
| `VOLUME /usr/src/game` | Declares a mount point. **Contrary to the source comment**, it does not create a named volume by itself |
| `WORKDIR /usr/src/game` | Working directory for the following instructions and default runtime directory, created if needed |
| `ENV PS1=...` | Stores the prompt string used by compatible interactive shells |
| `ENV PYTHONPATH=...` | Adds `/usr/src/evennia` to the Python module search path |
| `ENTRYPOINT [...]` | Starts the Evennia wrapper script in exec form. The script decides how runtime arguments are handled |
| `EXPOSE 4000 4001 4002` | Documents the telnet, web server and websocket ports. They still need publishing for host access |

**Point to notice.** The `RUN` and `USER` lines prefixed with `#` are comments: **the file does not switch to the `evennia` user**, so the container runs as root. `ONBUILD` runs during a **child build**, never at container start.

</details>

:::tip[Why this example]
Three traps in one file:

1. **Comments that look like code.** The non-root user is only *proposed*: a commented `USER` has no effect.
2. **Comments that are wrong.** The source says "named volume", but `VOLUME` only declares a mount point; the volume is anonymous unless a name is given at runtime.
3. **`ONBUILD`.** It does nothing in this build and nothing at container start: it fires only when another Dockerfile does `FROM evennia/evennia`.
:::

:::note[Beyond the PDF]
- The order of `ENTRYPOINT` and `EXPOSE` does not matter: both only set image metadata.
- The source comment asks to `COPY` the sources "after all expensive operations" for the build cache, but the `pip install` comes **after** the `COPY`, so any change to the sources re-runs the installation. In editable mode this is unavoidable, since pip installs the copied checkout. Compare with [Example 6](#example-6-go-backend-multistage-build-and-cache-mounts), which copies the dependency manifests first.
:::

## Example 5: HAProxy: Compilation, Privileges and Shutdown

Builds HAProxy **from source in a single stage**, removes the temporary build dependencies and configures its runtime user.

**Key concepts:** [layers](../../laboratorio/01-docker-introduzione/#layered-file-system) and cleanup in the same `RUN`, `ENV`, `USER`, `STOPSIGNAL`, [`ENTRYPOINT` + `CMD`](../../laboratorio/03-dockerfile-e-build/#entrypoint-and-cmd).

```dockerfile
#
# NOTE: THIS DOCKERFILE IS GENERATED VIA "apply-templates.sh"
#
# PLEASE DO NOT EDIT IT DIRECTLY.
#

FROM alpine:3.24

# runtime dependencies
RUN set -eux; \
	apk add --no-cache \
# @system-ca: https://github.com/docker-library/haproxy/pull/216
		ca-certificates \
# https://github.com/docker-library/haproxy/issues/59#issuecomment-3418639873
		socat \
	;

# roughly, https://git.alpinelinux.org/aports/tree/main/haproxy/haproxy.pre-install?h=3.12-stable
RUN set -eux; \
	addgroup --gid 99 --system haproxy; \
	adduser \
		--disabled-password \
		--home /var/lib/haproxy \
		--ingroup haproxy \
		--no-create-home \
		--system \
		--uid 99 \
		haproxy \
	; \
	mkdir /var/lib/haproxy; \
	chown haproxy:haproxy /var/lib/haproxy

ENV HAPROXY_VERSION 3.2.26
ENV HAPROXY_URL https://www.haproxy.org/download/3.2/src/haproxy-3.2.26.tar.gz
ENV HAPROXY_SHA256 760ef35fafc1e05844e73ad07e138e9e96fddbf5de02f606249c027f754827da

# see https://sources.debian.net/src/haproxy/jessie/debian/rules/ for some helpful navigation of the possible "make" arguments
RUN set -eux; \
	\
	apk add --no-cache --virtual .build-deps \
		gcc \
		libc-dev \
		linux-headers \
		lua5.4-dev \
		make \
		openssl \
		openssl-dev \
		pcre2-dev \
		readline-dev \
		tar \
	; \
	\
	wget -O haproxy.tar.gz "$HAPROXY_URL"; \
	echo "$HAPROXY_SHA256 *haproxy.tar.gz" | sha256sum -c; \
	mkdir -p /usr/src/haproxy; \
	tar -xzf haproxy.tar.gz -C /usr/src/haproxy --strip-components=1; \
	rm haproxy.tar.gz; \
	\
	makeOpts=' \
		TARGET=linux-musl \
		USE_GETADDRINFO=1 \
		USE_LUA=1 LUA_INC=/usr/include/lua5.4 LUA_LIB=/usr/lib/lua5.4 \
		USE_OPENSSL=1 \
		USE_PCRE2=1 USE_PCRE2_JIT=1 \
		USE_PROMEX=1 \
# https://github.com/haproxy/haproxy/blob/a203ce685464988afbd92c8a376fcafae9bab5b5/INSTALL#L368-L373
		USE_PTHREAD_EMULATION=1 \
# https://www.haproxy.com/blog/announcing-haproxy-3-2#quic-protocol
# [in 3.2] QUIC TLS API was ported to OpenSSL 3.5
# Openssl 3.5+ is available on Debian Trixie and Alpine 3.22 and newer
		USE_QUIC=1 \
	'; \
	\
	nproc="$(getconf _NPROCESSORS_ONLN)"; \
	eval "make -C /usr/src/haproxy -j '$nproc' all $makeOpts"; \
	eval "make -C /usr/src/haproxy install-bin $makeOpts"; \
	\
	mkdir -p /usr/local/etc/haproxy; \
	cp -R /usr/src/haproxy/examples/errorfiles /usr/local/etc/haproxy/errors; \
	rm -rf /usr/src/haproxy; \
	\
	runDeps="$( \
		scanelf --needed --nobanner --format '%n#p' --recursive /usr/local \
			| tr ',' '\n' \
			| sort -u \
			| awk 'system("[ -e /usr/local/lib/" $1 " ]") == 0 { next } { print "so:" $1 }' \
	)"; \
	apk add --no-network --virtual .haproxy-rundeps $runDeps; \
	apk del --no-network .build-deps; \
	\
# smoke test
	haproxy -v

# https://www.haproxy.org/download/1.8/doc/management.txt
# "4. Stopping and restarting HAProxy"
# "when the SIGTERM signal is sent to the haproxy process, it immediately quits and all established connections are closed"
# "graceful stop is triggered when the SIGUSR1 signal is sent to the haproxy process"
STOPSIGNAL SIGUSR1

COPY docker-entrypoint.sh /usr/local/bin/
ENTRYPOINT ["docker-entrypoint.sh"]

USER haproxy

# https://github.com/docker-library/haproxy/issues/200
WORKDIR /var/lib/haproxy

CMD ["haproxy", "-f", "/usr/local/etc/haproxy/haproxy.cfg"]
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | Ignored by the parser. They say the file is **generated** and explain dependencies, build options, testing and graceful shutdown. Comment lines **inside** a `RUN` continuation are removed too |
| `FROM alpine:3.24` | Starts from Alpine Linux 3.24 |
| First `RUN` | `set -eux` enables error checking (`-e`), unset-variable checking (`-u`) and tracing (`-x`). Then installs CA certificates and `socat` without caching the package index |
| Second `RUN` | Creates the `haproxy` system group and user with ID 99, then creates `/var/lib/haproxy` and gives it to that user. **Creating a user does not switch to it** |
| `ENV HAPROXY_VERSION` | Stores the HAProxy version in the image environment |
| `ENV HAPROXY_URL` | Stores the source archive URL used by the later download |
| `ENV HAPROXY_SHA256` | Stores the expected SHA-256 checksum of the archive |
| Third `RUN` | In **one build instruction**: installs temporary build tools, downloads and **verifies** the archive, extracts it, compiles and installs HAProxy with the selected features, copies the error pages, keeps only the needed shared libraries, removes sources and build tools, and runs `haproxy -v` as a smoke test |
| `STOPSIGNAL SIGUSR1` | Signal sent by `docker stop`: requests HAProxy's **graceful shutdown**. A forced kill can follow if the stop timeout expires |
| `COPY docker-entrypoint.sh ...` | Installs the entrypoint script, which must be in the **build context** |
| `ENTRYPOINT [...]` | Exec-form startup program. **`CMD` supplies its default arguments** |
| `USER haproxy` | Selects the existing `haproxy` user for following `RUN`s and for the runtime process: **reduces privileges** |
| `WORKDIR /var/lib/haproxy` | Default working directory |
| `CMD [...]` | Default `haproxy` command and configuration path, passed to the entrypoint. Runtime arguments **replace** this list |

**Point to notice.** The long `RUN` from the build dependencies to `haproxy -v` is **one Dockerfile instruction**. The build enables Lua, TLS, PCRE2/JIT, Prometheus, thread emulation and QUIC. The SHA-256 check rejects an archive that differs from the expected one. A usable `haproxy.cfg` must be **provided at runtime**: the file only copies example error pages.

</details>

:::tip[Why this example]
Do not comment the shell script line by line: summarize the big `RUN` in **one sentence of phases** (install tools, download and verify, compile, clean up, test). What matters for the exam is **why everything is in a single `RUN`**: each instruction creates a layer, and files deleted in a later layer still occupy space in the earlier one. Installing and removing the build tools in the same instruction keeps them **out of the final image**.

Compare with Examples 3 and 4: here `USER` is **really applied**, and `ENTRYPOINT` + `CMD` are used together (script + default arguments), as in the lab.
:::

:::note[Beyond the PDF]
`ENV KEY value`, with a space instead of `=`, is the legacy syntax: it still works, but `ENV KEY=value` is recommended.
:::

## Example 6: Go Backend: Multistage Build and Cache Mounts

Separates **compilation**, an optional **development environment** and the final **minimal runtime image**.

**Key concepts:** [multi-stage builds](../../laboratorio/03-dockerfile-e-build/#multi-stage-builds), `COPY --from` a stage and from an image, BuildKit cache mounts, heredocs, `FROM scratch`, `--target`.

```dockerfile
# syntax=docker/dockerfile:1.4
FROM --platform=$BUILDPLATFORM golang:1.18-alpine AS builder

WORKDIR /code

ENV CGO_ENABLED 0
ENV GOPATH /go
ENV GOCACHE /go-build

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod/cache \
    go mod download

COPY . .

RUN --mount=type=cache,target=/go/pkg/mod/cache \
    --mount=type=cache,target=/go-build \
    go build -o bin/backend main.go

CMD ["/code/bin/backend"]

FROM builder as dev-envs

RUN <<EOF
apk update
apk add git
EOF

RUN <<EOF
addgroup -S docker
adduser -S --shell /bin/bash --ingroup docker vscode
EOF

# install Docker tools (cli, buildx, compose)
COPY --from=gloursdocker/docker / /

CMD ["go", "run", "main.go"]

FROM scratch
COPY --from=builder /code/bin/backend /usr/local/bin/backend
CMD ["/usr/local/bin/backend"]
```

<details>
<summary>Model answer</summary>

| Statement | Comment |
| --- | --- |
| Comments | `# syntax=` is a **parser directive**. `# install Docker tools` is an ordinary comment |
| `# syntax=docker/dockerfile:1.4` | Selects frontend 1.4, which enables the **cache mounts** and **heredocs** used below |
| `FROM --platform=$BUILDPLATFORM ... AS builder` | Starts the `builder` stage with Go 1.18 on Alpine, running on the **build** platform, which need not equal the target platform |
| `WORKDIR /code` | Working directory of the builder |
| `ENV CGO_ENABLED 0` | Disables cgo, so the program does not depend on system C libraries: this lets it run in the later **`scratch`** image |
| `ENV GOPATH /go` | Go workspace, which also sets the default module-cache location |
| `ENV GOCACHE /go-build` | Location of the Go compilation cache |
| `COPY go.mod go.sum ./` | Copies the module manifests **before** the sources, so unchanged dependencies can reuse the build cache |
| `RUN --mount=type=cache ... go mod download` | Downloads modules using a persistent BuildKit **cache mount**. The cache content is **not committed** to the layer |
| `COPY . .` | Copies the rest of the context into `/code`, respecting `.dockerignore` |
| `RUN --mount=... go build ...` | Compiles `main.go` to `/code/bin/backend`, reusing the module and compiler caches, which are not baked into the layer |
| `CMD ["/code/bin/backend"]` | Default command **of the builder stage**. It does **not run** the program during the build |
| `FROM builder as dev-envs` | New stage that **inherits** filesystem and configuration from `builder`: an optional development target |
| First heredoc `RUN` | One script that refreshes the Alpine index and installs Git |
| Second heredoc `RUN` | Creates a `docker` group and a `vscode` user. It does **not switch** user and does **not install** Bash |
| `COPY --from=gloursdocker/docker / /` | Copies the root filesystem of the **external image** `gloursdocker/docker` (Docker tools). It is an image reference, **not a local stage** |
| `CMD ["go", "run", "main.go"]` | Replaces the inherited command for containers started from `dev-envs` |
| `FROM scratch` | Fresh **final** stage. Nothing from `builder` or `dev-envs` is inherited: no environment variables, no tools |
| `COPY --from=builder ...` | Copies **only the compiled executable** from `builder` |
| `CMD ["/usr/local/bin/backend"]` | Startup command of the final image, in exec form. This is the **default build output** |

**Point to notice.** With BuildKit, `dev-envs` is **skipped** when building the final image, because the last stage depends only on `builder`. It is selected explicitly with `--target dev-envs`. The file does not set `GOOS` or `GOARCH`: using `BUILDPLATFORM` alone **does not implement cross-compilation**, so build and target platforms must match. Go 1.18 is a historical choice.

</details>

:::tip[Why this example]
It is the most complete test of multi-stage builds. Draw the stages before commenting:

```text
builder (golang, compiles) ──► dev-envs (inherits builder + git + docker tools)
   │
   └── COPY --from=builder ──► final stage (scratch + one binary)
```

The questions it answers: which stage is the **final** one (the last), what each `FROM` **inherits** (only what it names), why `scratch` works (`CGO_ENABLED=0` makes a static binary), and why there are three `CMD`s (one per stage, only the final one matters for the default image).
:::

## Recurring Patterns

What keeps coming back across the six examples, and how to say it in one line:

| Pattern | Examples | One-line comment |
| --- | --- | --- |
| `# syntax=` on line 1 | 2, 6 | Parser directive, not a comment: selects the frontend |
| Commented-out instructions | 4 | Have no effect: the user is not switched |
| Prebuilt binary copied in | 2, 3 | The Dockerfile does not compile: the binary must be in the context |
| Compiling in the image | 5, 6 | In one `RUN` with cleanup (5), or in a separate stage (6) |
| Base `scratch` or distroless | 1, 3, 6 | Nothing inherited: everything needed must be added |
| `ARG` | 2, 3, 4 | Build time only, possibly automatic (`TARGET*`) or set with `--build-arg` |
| `ENV` | 3, 4, 5, 6 | Persists in the image, overridable with `docker run -e` |
| `EXPOSE` | 2, 3, 4 | Documentation, not publishing |
| `VOLUME` | 2, 4 | Mount point; anonymous volume if nothing is mounted |
| User created | 5, 6 | Creating a user does not switch to it: only `USER` does (5) |
| `ENTRYPOINT` + `CMD` | 5 | `CMD` gives the default arguments of the entrypoint |
| `ONBUILD` | 4 | Fires in a child build, never at container start |

## Mistakes to Avoid

The PDF ends with the list of mistakes a concise answer must avoid. They are also on the [Exam Preparation](../#mistakes-to-avoid) page:

- `RUN` acts at **build time**; `CMD` and `ENTRYPOINT` configure the **container start**.
- `COPY` reads from the **build context**, not necessarily from the Dockerfile's directory. `COPY --from` reads from a stage or an image.
- `EXPOSE` **documents** a port; publishing needs runtime configuration such as `-p`.
- `VOLUME` declares a mount point; the name or host path comes from the runtime mount.
- `ARG` is a build parameter, `ENV` persists in the image configuration. **Neither is suitable for secrets**.
- `ONBUILD` registers a child-build trigger; a commented-out `USER` has no effect.
- A new `FROM` starts a stage, and inherits earlier state **only if it names an earlier stage** as its base.
