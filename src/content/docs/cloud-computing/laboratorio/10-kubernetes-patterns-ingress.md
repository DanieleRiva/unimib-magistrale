---
title: "Kubernetes: Container Patterns and Ingress"
description: Lab Topic 11 - init container, sidecar, ambassador and adapter patterns, blue/green deployments, Ingress, Ingress controllers and routing rules.
sidebar:
  order: 10
---

:::note[Source]
*Lab. Topic 11* (on e-learning also called *Kubernetes 4*), files in `kubernetes/lecture03`. [Proposal 1 of the project](../../progetto/) asks for multi-container Pod patterns where applicable.
:::

## Container Patterns

:::tip[Definition]
**Container patterns** are design principles and configurations that address **common problems** in deploying and managing containerized applications.
:::

Three types (Burns and Oppenheimer, 2016):

- **single-container** patterns, for container management
- **single-node** patterns, of closely cooperating containers: **the ones on this page**
- **multi-node** patterns, for distributed algorithms.

:::note[Beyond the slides: why several containers in one Pod work]
The containers of a Pod share the **network** (they talk through `localhost`), the **volumes** and the **life cycle** (same node, created and deleted together). So a helper can assist the main container **without changing its code**.
:::

### Overview

| Pattern | The helper... | Direction | Example |
| --- | --- | --- | --- |
| **Initializer** | **Prepares** the environment, then ends | Before | Waits for the database, creates files |
| **Sidecar** | **Extends** the main container | Alongside | Synchronizes files, collects logs |
| **Ambassador** | Is a proxy **to the outside** | Main → world | Separates reads and writes to Redis |
| **Adapter** | **Normalizes the output** | World → main | Converts metrics to Prometheus format |

## Initializer

:::tip[Definition]
The **initializer pattern** prepares the environment or the resources that a Pod needs **before** it runs. It is implemented with **init containers**.
:::

![](../../../../assets/cloud-computing/k8s-init-container.png)

- **Sequential**: they run before the main container, one at a time and in order.
- **Ephemeral**: they terminate when their task is complete.
- **Separate**: setup code stays out of the application.

```yaml
spec:
  initContainers:
    - name: write-page
      image: busybox:1.37.0
      command: ["sh", "-c", "echo \"<h1>Prepared by $HOSTNAME at $(date)</h1>\" > /work/index.html; sleep 15"]
      volumeMounts:
        - name: page
          mountPath: /work
  containers:
    - name: nginx
      image: nginx:stable
      volumeMounts:
        - name: page
          mountPath: /usr/share/nginx/html
  volumes:
    - name: page
      emptyDir: {}
```

The init container writes the page in a volume, nginx serves it. The Pod goes through `Init:0/1` → `PodInitializing` → `Running`.

**Ex. 1 - You delete the Pod: does the new one show a new time? Why?** Yes. It is a **new Pod**, so the init container runs again. And `emptyDir` was deleted together with the old Pod.

:::note[Beyond the slides: waiting for a database]
The most common use, which solves the lack of `depends_on`:

```yaml
initContainers:
  - name: wait-for-db
    image: busybox:1.37.0
    command: ["sh", "-c", "until nc -z postgres 5432; do echo waiting; sleep 2; done"]
```

If an init container fails, it is retried (with `restartPolicy: Always`) and the application does not start until it succeeds.
:::

## Sidecar

:::tip[Definition]
In the **sidecar pattern**, a **helper container** runs alongside the main one in the same Pod, to **enhance or extend** its functionality. It is the most common pattern.
:::

![](../../../../assets/cloud-computing/k8s-sidecar.png)

**Example**: nginx serves files from a disk, and the sidecar periodically synchronizes them from a Git repository.

```yaml
spec:
  volumes:
    - name: content
      persistentVolumeClaim:
        claimName: site
  containers:
    - name: nginx                          # main
      image: nginx:stable
      volumeMounts:
        - name: content
          mountPath: /usr/share/nginx
    - name: git-sync                       # sidecar
      image: registry.k8s.io/git-sync/git-sync:v4.8.1
      env:
        - { name: GITSYNC_REPO, value: "https://github.com/mdn/beginner-html-site-styled" }
        - { name: GITSYNC_REF, value: main }
        - { name: GITSYNC_ROOT, value: /data/repo }
        - { name: GITSYNC_LINK, value: /data/html }
        - { name: GITSYNC_PERIOD, value: 30s }
      volumeMounts:
        - name: content
          mountPath: /data
```

Both mount **the same volume** in different directories: what the sidecar writes in `/data/html`, nginx sees in `/usr/share/nginx/html`.

**Ex. 2** - `kubectl get pods` shows `2/2`: two containers ready out of two. To read the logs of a single container, use `-c`: `kubectl logs deployment/site -c git-sync`.

**Other uses**: log collection, TLS certificates, proxies of a **service mesh** (Istio).

:::note[Beyond the slides: native sidecars]
Recent versions of Kubernetes have official sidecars: an `initContainer` with `restartPolicy: Always`. It starts **before** the main container, stays running and stops after it. It solves the problem of helpers not yet ready when the application starts.
:::

## Ambassador

:::tip[Definition]
The **ambassador pattern** uses a container as a **proxy between the main container and remote services**. It manages communication, keeping the client code **simple**.
:::

![](../../../../assets/cloud-computing/k8s-ambassador.png)

**Example**: a Redis cluster has one node for writes and several replicas for reads. The application always talks to `localhost`, and the ambassador sends each operation to the right node.

In Ex. 3 the main container calls `http://localhost:8080` every 5 seconds, and the ambassador (nginx) decides where to go:

```nginx
server {
  listen 8080;
  location / {
    proxy_pass http://apple-service:5678;
  }
}
```

**If you replace `apple-service` with `banana-service`, the log prints *banana*, yet the main container did not change. Why?** It only knows `localhost:8080`. The destination is in the configuration of the ambassador.

A `kubectl rollout restart` is needed, because nginx reads the ConfigMap only when it starts.

**Typical uses**: retries, circuit breaker, authentication, TLS, choice of the environment (test or production).

## Adapter

:::tip[Definition]
The **adapter pattern** uses a container to **standardize and normalize the output** of the main container, making two incompatible interfaces work together.
:::

![](../../../../assets/cloud-computing/k8s-adapter.png)

**Example**: a Java application exposes metrics in **JMX** format. The adapter converts them to **Prometheus** format, and Prometheus reads them.

In Ex. 4 the main container is nginx, which publishes its status in its own format on `/status`. The adapter reads it via `localhost` and exposes it on port 9113:

```yaml
containers:
  - name: nginx
    image: nginx:stable
  - name: adapter
    image: nginx/nginx-prometheus-exporter:1.5.3
    args: ["--nginx.scrape-uri=http://localhost/status"]
    ports:
      - containerPort: 9113
```

| `curl :18080/status` (nginx) | `curl :19113/metrics` (adapter) |
| --- | --- |
| `Active connections: 1` | `nginx_connections_active 1` |
| Free text | Standard format, `name value` |

:::caution[Ambassador or adapter?]
Look at **who starts** the communication. **Ambassador**: the main container calls the **outside**, and the helper simplifies the outside world for it. **Adapter**: the outside calls the **main container**, and the helper makes it look standard to the world. Technically, both are special cases of sidecar.
:::

## Blue/Green Deployment

:::tip[Definition]
**Blue/green** is a **release strategy** that reduces downtime and risk. The new version (**green**) is deployed **alongside** the existing one (**blue**). After the tests, the router switches **all the traffic at once** to green. Blue stays ready for a rollback.
:::

The idea is to **decouple deployment from release**: the new version is already running before users see it. It is a general strategy, independent of Kubernetes.

![](../../../../assets/cloud-computing/k8s-blue-green.png)

In Kubernetes there are **two Deployments** with different labels, and the *router* is the **Service**: just change its `selector`.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: foo
spec:
  selector:
    app: foo
    version: "1"      # change to "2" to switch to green
  ports:
    - port: 80
```

### Ex. 5

```bash
kubectl apply -f foo-v1.yaml -f foo-service.yaml      # blue: nginx 1.18
kubectl apply -f foo-v2.yaml                          # green: nginx 1.19, no traffic yet
kubectl rollout status deployment/foo-v2

# edit foo-service.yaml: version: "2"
kubectl apply -f foo-service.yaml
kubectl describe service foo                          # 3 new endpoints
```

**Why is the rollback immediate?** The blue Pods never stopped. Changing the selector back is enough: nothing to download or start.

:::note[Version in quotation marks]
Labels must be **strings**. Without quotation marks, `version: 1` is a number and the API gives an error.
:::

### Release Strategies Compared

| | Recreate | Rolling update | Blue/green | Canary |
| --- | --- | --- | --- | --- |
| **How** | Stop everything, restart | A few Pods at a time | Two complete copies, traffic switched | A **small share** of traffic to the new version, then more |
| **Downtime** | **Yes** | No | No | No |
| **Two versions serving together** | No | **Yes** | No (almost) | **Yes** |
| **Extra resources** | None | Few (`maxSurge`) | **Double** | Few |
| **Rollback** | Slow | Gradual | **Immediate** | Fast |
| **In Kubernetes** | `strategy: Recreate` | `strategy: RollingUpdate` | Service selector | Two Deployments with the same label, or weights in the proxy |

:::note[Beyond the slides: canary]
Canary is not explained in the slides, but it often comes up in the comparison. A simple version: 9 Pods of v1 and 1 of v2 with the same label `app: foo`, and a Service that selects only `app: foo`. About 10% of the requests go to v2.

With blue/green, pay attention to the **database**: both versions use it, so changes to the schema must be compatible with both.
:::

## Ingress

:::tip[Definition]
An **Ingress** is an object that manages **external access to the Services** of a cluster, typically **HTTP and HTTPS**. It defines the **routing rules** from outside to internal Services.
:::

It can give Services external URLs, balance the load, terminate **SSL/TLS** and offer **name-based virtual hosting**. It **does not expose other ports or protocols**: for those, NodePort or LoadBalancer is needed.

:::tip[Name-based virtual hosting]
Several websites on **a single IP address**. The server distinguishes them by the **domain name** requested, in the `Host` header of the HTTP request.
:::

### LoadBalancer or Ingress?

| | Service `LoadBalancer` | Ingress + controller |
| --- | --- | --- |
| **What it is** | A **type of Service** | A **separate API object** |
| **Level** | Usually **L4**: TCP/UDP | **L7**: HTTP/HTTPS |
| **Routing** | None: one Service for each load balancer | By **host and path**, to several Services |
| **Use** | A database, a TCP app, a single web service | **Several web apps/APIs** behind one entry point, TLS |
| **Cost on a cloud** | One load balancer for each Service | One for many Services |

They can work together: a LoadBalancer Service can expose the Ingress controller.

### Ingress Controller

:::caution[An Ingress alone does nothing]
An Ingress is just a set of rules. An **Ingress controller** is needed to apply them, and it is **not started automatically** with the cluster.
:::

![](../../../../assets/cloud-computing/k8s-ingress-controller.png)

- It evaluates the rules and is the **entry point** to the cluster.
- There are several, e.g. ingress-nginx. A cloud provider can offer its own.
- Options specific to each controller are set with **annotations** (e.g. `rewrite-target` for nginx). **Different controllers support different annotations.**

### Routing Rules

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: example-ingress
spec:
  rules:
    - host: hello-world.info        # optional
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 8080
```

- `host` is **optional**: without it, the rule applies to all HTTP traffic.
- Each `path` has a **backend**: name and port of a Service.
- **Both host and path must match** the request.

:::note[Beyond the slides: pathType]
`Prefix`: `/apple` also matches `/apple/red`. `Exact`: only `/apple`. If several paths match, the **longest** wins.
:::

**Two ways to publish several applications**:

![](../../../../assets/cloud-computing/k8s-ingress-fanout.png)

| | Multiple paths (*fanout*) | Multiple hosts |
| --- | --- | --- |
| **URL** | `base-url.info/analytics`, `base-url.info/shopping` | `analytics.base-url.info`, `shopping.base-url.info` |
| **In the YAML** | One rule, several `paths` | Several rules, one for each `host` |

```yaml
# multiple hosts
rules:
  - host: analytics.base-url.info
    http:
      paths:
        - path: /
          pathType: Prefix
          backend: { service: { name: analytics-svc, port: { number: 2939 } } }
  - host: shopping.base-url.info
    http:
      paths:
        - path: /
          pathType: Prefix
          backend: { service: { name: shopping-svc, port: { number: 3000 } } }
```

### Ingress in the Lab

![](../../../../assets/cloud-computing/lab-ingress-path.png)

- The **cloud** is the Ingress controller, like an AWS Application Load Balancer. The default class is `cloud`: there is nothing to install.
- Each Ingress gets **its own load balancer**. Its local address is in `lab services`.
- The backend Services must be **NodePort**, because the load balancer is outside the cluster and reaches Pods through the nodes.
- **HTTPS** and annotations such as `rewrite-target` are not supported.

### Ex. 6-7

```bash
kubectl create deployment web --image=gcr.io/google-samples/hello-app:1.0
kubectl expose deployment web --type=NodePort --port=8080
kubectl apply -f example-ingress.yaml
lab services                                    # find the PORT
```

| Command | Result | Why |
| --- | --- | --- |
| `curl http://127.0.0.1:PORT/` | **404** | The `Host` is `127.0.0.1`: no rule matches |
| `curl --resolve "hello-world.info:PORT:127.0.0.1" http://hello-world.info:PORT/` | Works | curl resolves the name to 127.0.0.1 and sends `Host: hello-world.info` |
| `curl -H 'Host: hello-world.info' http://127.0.0.1:PORT/` | Works | The right header is set by hand |

The three cases show that routing depends on the **Host header**, not on the IP address.

For a second application, add this path:

```yaml
          - path: /v2
            pathType: Prefix
            backend:
              service:
                name: web2
                port:
                  number: 8080
```

### Ex. 8 - Solution

`fruit-ingress.yaml`, with host `fruit.info` and the two paths (the Services listen on port 5678):

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: fruit-ingress
spec:
  rules:
    - host: fruit.info
      http:
        paths:
          - path: /apple
            pathType: Prefix
            backend:
              service:
                name: apple-service
                port:
                  number: 5678
          - path: /banana
            pathType: Prefix
            backend:
              service:
                name: banana-service
                port:
                  number: 5678
```

```bash
kubectl apply -f apple-pod-svc.yaml -f banana-pod-svc.yaml -f fruit-ingress.yaml
curl --resolve "fruit.info:PORT:127.0.0.1" http://fruit.info:PORT/apple      # apple
```

### End of the Lab

```bash
kubectl delete ingress fruit-ingress
cloud load-balancers list         # must be empty
cloud clusters delete lecture03
lab down                          # refuses if clusters or instances still exist
```

:::note[Beyond the slides: Gateway API]
The official successor of Ingress is the **Gateway API**, more expressive (e.g. traffic weights for canary releases) and not limited to HTTP. Ingress still works, but is no longer being extended.
:::

## Self-Test

**1.** What do the containers of the same Pod share?

<details>
<summary>Solution</summary>

Network (IP and `localhost`), volumes, node and life cycle.

</details>

**2.** Compare init container and sidecar.

<details>
<summary>Solution</summary>

The init container runs before the main one and ends. The sidecar runs alongside it for its whole life.

</details>

**3.** An application writes logs in its own format, and the monitoring system wants JSON. Which pattern?

<details>
<summary>Solution</summary>

Adapter: it normalizes the output of the main container.

</details>

**4.** An application must talk to a sharded database without knowing which node to contact. Which pattern?

<details>
<summary>Solution</summary>

Ambassador: the app talks to `localhost`, the proxy forwards the request to the right node.

</details>

**5.** How do you do a blue/green deployment in Kubernetes?

<details>
<summary>Solution</summary>

Two Deployments with the same `app` label and different `version`. The Service selects one version. After testing green, change the selector. To roll back, restore it.

</details>

**6.** What is the main advantage and the main cost of blue/green over a rolling update?

<details>
<summary>Solution</summary>

Advantage: immediate rollback, and no mix of versions. Cost: double resources during the release.

</details>

**7.** You create an Ingress on a bare cluster and nothing happens. Why?

<details>
<summary>Solution</summary>

There is no Ingress controller to apply the rules.

</details>

**8.** Ingress or LoadBalancer for (a) five REST APIs, (b) an MQTT broker?

<details>
<summary>Solution</summary>

(a) Ingress: HTTP, one entry point, routing by host or path. (b) LoadBalancer: it is TCP, not HTTP.

</details>

**9.** `curl` on the IP of the Ingress gives 404, but it works with the domain name. Why?

<details>
<summary>Solution</summary>

The rule has a `host`. With the IP, the Host header does not match any rule.

</details>

## Glossary

- **Init container** - Container that prepares the Pod and ends.
- **Sidecar** - Helper that extends the main container.
- **Ambassador** - Proxy from the main container to the outside.
- **Adapter** - Helper that normalizes the output.
- **emptyDir** - Temporary volume of the Pod.
- **Blue/green** - Release with two copies and a traffic switch.
- **Canary** - Release to a small share of the traffic.
- **Ingress** - HTTP routing rules to the Services.
- **Ingress controller** - Component that applies the rules.
- **IngressClass** - Indicates which controller handles an Ingress.
- **Virtual hosting** - Several sites on the same IP, distinguished by the host name.
- **TLS termination** - Decryption of HTTPS traffic at the entry point.
