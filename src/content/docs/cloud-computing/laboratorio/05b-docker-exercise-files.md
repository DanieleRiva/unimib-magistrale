---
title: "Docker: Exercise Files Explained"
description: The files of the Docker lab archives (lab2, lab3, lab5) commented line by line - incremental build, Flask, NGINX, Java microservice, Django, WordPress and micro2 with MariaDB.
sidebar:
  order: 5.5
---

:::note[Source]
Archives published on e-learning: `lab2-esercizi.zip`, `lab3-esercizi.tar.gz`, `lab3-live.zip` (*Incremental Build Example*), `lab3-sol.zip`, `lab5-esercizi.zip`. Docker is a topic of the **first partial**, but it is part of the full written exam.
:::

| Archive | Content | Where it is explained |
| --- | --- | --- |
| `lab2-esercizi` | `es-python`, `es-micro` | [Bind mounts](../02-docker-risorse-e-storage/#specifying-a-volume), [Docker as a development tool](../02-docker-risorse-e-storage/#docker-as-a-development-tool), and [below](#es-micro-a-java-microservice) |
| `lab3-live` | Three Python scripts | [Incremental build](#lab3-live-incremental-build) |
| `lab3-esercizi` | `es-build-mongo` | [Complete example](../03-dockerfile-e-build/#complete-example) |
| | `es-flask-app` | [Flask](#es-flask-app-a-python-web-app) |
| | `es-build-nginx`, `es-micro` | [NGINX](#es-build-nginx-the-entrypoint-script), [Java](#es-micro-a-java-microservice) |
| `lab3-sol` | Solutions of Ex. 3 and Ex. 6 | [Multi-stage builds](../03-dockerfile-e-build/#multi-stage-builds) |
| `lab5-esercizi` | `django`, `wordpress-mysql` | [Django](#django-a-development-stage), [WordPress](#wordpress-and-mariadb) |
| | `es-nginx` | [Scaling with Compose](../05-docker-compose/#scaling-with-compose) |

## lab3-live: Incremental Build

The archive contains only three Python scripts, with no Dockerfile: `hello.py` prints a message, `sleep_for.py` waits for the number of seconds received as an **argument** (30 by default), and `mymatrix.py` multiplies a matrix by a vector and **needs NumPy**.

:::note[Beyond the slides: reconstructed Dockerfiles]
The archive does not include the Dockerfiles written in class. These are a possible reconstruction, from the simplest to the most complete.
:::

**Step 1**: one script, no dependencies.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY hello.py .
CMD ["python", "hello.py"]
```

**Step 2**: a script with an argument. `ENTRYPOINT` fixes the command, `CMD` gives the default value.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY sleep_for.py .
ENTRYPOINT ["python", "sleep_for.py"]
CMD ["30"]
```

| Command | What runs |
| --- | --- |
| `docker run sleeper` | `python sleep_for.py 30` |
| `docker run sleeper 5` | `python sleep_for.py 5` |

**Step 3**: a script with a dependency.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
RUN pip install --no-cache-dir numpy
COPY mymatrix.py .
CMD ["python", "mymatrix.py"]
```

:::tip[Why the order matters]
Docker reuses the cached layers **up to the first instruction that has changed**. From there on, everything is executed again. In Step 3 the code comes **after** `pip install`: changing `mymatrix.py` rebuilds only the last layers, in a moment. With `COPY` first, every change to the code would reinstall NumPy.

Rule: **what changes rarely goes first, what changes often goes last**.
:::

## es-flask-app: a Python Web App

`app.py` answers on `/` with a page that shows a random image, using a template.

```dockerfile
FROM python:3.13-slim
RUN mkdir -p /usr/src/app/
WORKDIR /usr/src/app/
COPY requirements.txt .
RUN pip install --trusted-host pypi.org \
                --trusted-host pypi.python.org \
                --trusted-host=files.pythonhosted.org \
                --no-cache-dir -r /usr/src/app/requirements.txt
COPY app.py /usr/src/app/
COPY templates/index.html /usr/src/app/templates/
EXPOSE 5000
CMD ["python", "app.py"]
```

| Line | Comment |
| --- | --- |
| `FROM` | Python 3.13 on a reduced Debian. Fixed minor version |
| `RUN mkdir` | **Redundant**: `WORKDIR` creates the directory if it does not exist |
| `COPY requirements.txt` | Copied **before** the code, to use the cache of the next `RUN` |
| `--trusted-host` | Skips the check of the TLS certificate for those hosts. Useful behind a corporate proxy, but it **reduces security** |
| `--no-cache-dir` | Does not keep pip's cache in the layer: smaller image |
| `COPY app.py`, `templates` | The code last, because it changes often |
| `EXPOSE 5000` | Documents the port. To reach it you need `-p` |
| `CMD` | Exec form. There is no `USER`, so it runs as **root** |

```bash
docker build -t myflask:0.1 es-flask-app
docker run -d --name cats -p 8888:5000 myflask:0.1     # http://localhost:8888
```

:::caution[`host="0.0.0.0"` in the code]
`app.run(host="0.0.0.0")` makes Flask listen on **all** the interfaces of the container. With the default, `127.0.0.1`, it would answer only from inside the container, and `-p` would have no effect. It is a very common mistake.
:::

## es-build-nginx: the Entrypoint Script

The [solution](../03-dockerfile-e-build/#multi-stage-builds) copies `docker-entrypoint.sh` and uses it as `ENTRYPOINT`, with `CMD ["nginx", "-g", "daemon off;"]`. The script receives the `CMD` as arguments:

```sh
set -e                                  # stops at the first error
if [ "$1" = "nginx" -o "$1" = "nginx-debug" ]; then
    # runs, in order, every executable .sh file in /docker-entrypoint.d/
fi
exec "$@"                               # runs the CMD: nginx -g "daemon off;"
```

| Detail | Why |
| --- | --- |
| **`exec "$@"`** | Replaces the shell with nginx, which becomes **PID 1** and receives the signals of `docker stop` |
| **`daemon off;`** | nginx stays in the **foreground**. If the main process ended, the container would stop |
| **`--chmod=755`** | Makes the script executable. Otherwise: `permission denied` |
| **`/docker-entrypoint.d/`** | Extension point: you can configure the container by adding scripts, without rebuilding the image |

This is the usual scheme of official images: a script **prepares** the environment, then `exec` starts the real process.

**Ex. 4** uses the same page without building an image: `docker run -d -p 80:80 -v "$(pwd)/html:/usr/share/nginx/html" nginx:1.18.0`. When you change `index.html` on the host, the page changes at once. With `COPY`, you would have to rebuild.

## es-micro: a Java Microservice

A Spring Boot application that simulates a **temperature sensor**: `GET /measure/temperature` returns JSON.

| Class | Role |
| --- | --- |
| `MicroApplication` | Starts Spring Boot |
| `measurement` | REST controller: maps `/measure/temperature` |
| `Sensor` | Service that generates the values: it adds or subtracts a random amount, around 20-22 °C |
| `Temperature` | The returned data: `sensorId`, `value`, `zdt` (date and time) |

The archive contains this Dockerfile, in `src/main/docker`:

```dockerfile
FROM openjdk:8-jre-alpine
ENV SPRING_OUTPUT_ANSI_ENABLED=ALWAYS
ADD *.jar /app.jar
VOLUME /tmp
EXPOSE 8080
CMD echo java -Djava.security.egd=file:/dev/./urandom -jar /app.jar
```

:::caution[This Dockerfile does not start the application]
`CMD echo java ...` only **prints** the command, and the container ends at once. Remove `echo` and use the exec form: `CMD ["java", "-jar", "/app.jar"]`. Also, `ADD *.jar` expects the JAR to be already compiled and in the build context. The [official solution](../03-dockerfile-e-build/#multi-stage-builds) solves both problems with a multi-stage build.
:::

`openjdk:8-jre-alpine`, suggested in the slides, is an old image that is no longer updated: the solution uses `eclipse-temurin:8-jre`.

## Django: a Development Stage

`compose.yaml` has one service:

```yaml
services:
  web:
    build:
      context: app
      target: builder
    ports:
      - '8000:8000'
```

and the Dockerfile in `app/` has two stages:

```dockerfile
FROM python:3.7-alpine AS builder
EXPOSE 8000
WORKDIR /app
COPY requirements.txt /app
RUN pip3 install -r requirements.txt --no-cache-dir
COPY . /app
ENTRYPOINT ["python3"]
CMD ["manage.py", "runserver", "0.0.0.0:8000"]

FROM builder as dev-envs
RUN apk update && apk add git
RUN addgroup -S docker && adduser -S --shell /bin/bash --ingroup docker vscode
COPY --from=gloursdocker/docker / /
CMD ["manage.py", "runserver", "0.0.0.0:8000"]
```

| Element | Comment |
| --- | --- |
| `context: app` | The context is the folder `app`, not the one with the Compose file |
| `target: builder` | Stops at the first stage. **`dev-envs` is not built** |
| `ENTRYPOINT` + `CMD` | Runs `python3 manage.py runserver 0.0.0.0:8000`. With `docker compose run web manage.py migrate`, only the CMD is replaced |
| `FROM builder as dev-envs` | Starts from the **previous stage**, not from a new image: it adds Git, a user and the Docker tools for development |
| `COPY --from=gloursdocker/docker` | Copies from an **external image**, not from a stage |

:::note[Multi-stage does not always mean "smaller"]
In the Java example, the second stage **removes** the build tools. Here it **adds** development tools to the first one. The same technique is used for two different purposes: `target` chooses which image you want.
:::

**Points of attention**: `runserver` is Django's **development** server, not for production. Python 3.7 is no longer supported.

## WordPress and MariaDB

```yaml
services:
  db:
    image: mariadb:10.6.4-focal
    command: '--default-authentication-plugin=mysql_native_password'
    volumes:
      - db_data:/var/lib/mysql
    restart: always
    environment:
      - MYSQL_ROOT_PASSWORD=somewordpress
      - MYSQL_DATABASE=wordpress
      - MYSQL_USER=wordpress
      - MYSQL_PASSWORD=wordpress
    expose:
      - 3306
      - 33060
  wordpress:
    image: wordpress:latest
    ports:
      - '80:80'
    restart: always
    environment:
      - WORDPRESS_DB_HOST=db
      - WORDPRESS_DB_USER=wordpress
      - WORDPRESS_DB_PASSWORD=wordpress
      - WORDPRESS_DB_NAME=wordpress
volumes:
  db_data:
```

| Element | Comment |
| --- | --- |
| `command` | Overrides the image's `CMD`: extra options for the database server |
| `db_data` | Named volume for the database. It survives `docker compose down` |
| `expose` | Ports documented for the other services, **not published** on the host: the database cannot be reached from outside |
| `ports: '80:80'` | Only WordPress is published |
| `WORDPRESS_DB_HOST=db` | The **service name** is the hostname, resolved by Docker's DNS |
| `restart: always` | Also restarts after a reboot of the daemon |
| No `networks` | Both are on the project's **default network** |

**The exercise**: create a page, `docker compose down`, then `up -d` again. The page is still there, because the database is in the volume. With `down -v` it would be lost.

**Points of attention**:

- The WordPress files (themes, uploaded images) **have no declared volume**: only the database is explicitly kept.
- No `depends_on`: WordPress may start before the database. `restart: always` and the retries of the image hide the problem.
- Plain-text passwords, and `wordpress:latest` is not reproducible.

## micro2 with MariaDB

Exercise 3 of Lab 5 asks to turn the two `docker run` commands of slide 4 into a Compose file. The service must start **only when the database is ready**. The archives contain no solution. A possible one, with the values of the slide:

```yaml
services:
  my-db:
    image: mariadb:11.4
    environment:
      MARIADB_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MARIADB_DATABASE: db_micro
      MARIADB_USER: micro
      MARIADB_PASSWORD: ${DB_PASSWORD}      # "tasd" in the slide
    volumes:
      - my-vol-mariadb:/var/lib/mysql
    networks:
      - my-net
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 3s
      retries: 10
  micro2:
    image: miciav/micro:0.3.0
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      MYSQL_ADDRESS: my-db
      MYSQL_PORT: 3306
    networks:
      - my-net
    depends_on:
      my-db:
        condition: service_healthy     # waits for the healthcheck, not just the start
networks:
  my-net:
    driver: bridge
volumes:
  my-vol-mariadb:
```

| In the `docker run` commands | In Compose |
| --- | --- |
| `docker network create` | `networks`, created automatically |
| `--name my-db` | The name of the service |
| `-e` | `environment` |
| `-v my-vol-mariadb:...` | `volumes`, also declared at the top level |
| Start the database first, by hand | `depends_on` with `service_healthy` |
| `-p 127.0.0.1:8080:8080` | `ports`, reachable **only from the host itself** |

Then visit `http://localhost:8080/api/sensors/1/value`.

:::caution[Not executed]
I wrote this solution from the slides without running it. The slide passes `micro2` only the address and the port of the database: user, password and database name seem to be fixed in the image, so **keep the values of the slide** (`micro`, `tasd`, `db_micro`).
:::

**Ex. 3.1** reads the variables from two files: `docker compose --env-file .env.dev up` for development, `.env` (read by default) for production.

:::note[Which value wins?]
For the substitution of `${VAR}` in the file, from the strongest: variable of the **shell**, then the file given with `--env-file`, or `.env` if there is none. For the variables **inside the container**: `docker compose run -e`, then `environment`, then `env_file`, and last the `ENV` of the Dockerfile.
:::

## Self-Test

**1.** You change one line of `app.py` in the Flask image. Which layers are rebuilt?

<details>
<summary>Solution</summary>

`COPY app.py` and the following ones. `pip install` stays in the cache, because `requirements.txt` has not changed.

</details>

**2.** The Flask container is running with `-p 8888:5000`, but the browser does not connect. The code has `app.run()`. Why?

<details>
<summary>Solution</summary>

Flask listens on `127.0.0.1` inside the container. `host="0.0.0.0"` is needed.

</details>

**3.** Why does the entrypoint script end with `exec "$@"`?

<details>
<summary>Solution</summary>

To run the CMD in place of the shell. The process becomes PID 1 and receives the signals, so `docker stop` ends it correctly.

</details>

**4.** In the Django example, does the final image contain Git?

<details>
<summary>Solution</summary>

No. `target: builder` stops at the first stage, and Git is installed in `dev-envs`.

</details>

**5.** In the WordPress example, can you connect to the database from the host on port 3306?

<details>
<summary>Solution</summary>

No. `expose` does not publish the port. You would need `ports`.

</details>
