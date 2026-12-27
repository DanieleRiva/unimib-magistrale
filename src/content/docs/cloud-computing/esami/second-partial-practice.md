---
title: Second Partial Practice
description: Practice for the second partial exam - multiple-choice questions, open questions with model answers and commented Kubernetes manifests.
sidebar:
  order: 5
---

:::note[These are not official questions]
No second partial of a previous year has been published. The questions on this page were **written for these notes**, following the format of the [past partial](../past-partial-exam/) and the slides of the second part. The answers are based on the slides.
:::

**How to use it**: do the multiple-choice questions in 25 minutes, then **write** an open answer by hand before reading the model.

## Multiple-Choice Questions

One correct answer, unless stated otherwise.

### Microservices and DevOps

**1.** In a microservices architecture, *database per service* means that:

- a. Each service must run its own database server
- b. A service's data can be accessed by the others only through its API
- c. All services must use the same type of database
- d. Each service has a copy of the whole database

<details>
<summary>Solution</summary>

**b.** The point is **private data**, not the number of servers: separate schemas or tables on one server are also acceptable. Different types of database are allowed (c is false). See [Data Patterns](../../teoria/10-microservices-patterns/#data-patterns).

</details>

**2.** A saga is:

- a. A distributed transaction with two-phase commit
- b. A sequence of local transactions, with compensating transactions in case of failure
- c. A pattern to replicate a read-only view of the data
- d. A message broker

<details>
<summary>Solution</summary>

**b.** a is the alternative that sagas avoid, c describes CQRS. See [Saga](../../teoria/10-microservices-patterns/#saga).

</details>

**3.** What does a circuit breaker do when it is *open*?

- a. It lets all requests through
- b. It sends requests to another service
- c. It makes requests fail immediately, without calling the service
- d. It restarts the service that failed

<details>
<summary>Solution</summary>

**c.** *Open* as in an electrical circuit: nothing passes. After a timeout some requests are tried again (half-open). See [Circuit Breaker](../../teoria/10-microservices-patterns/#circuit-breaker).

</details>

**4.** What is the difference between continuous delivery and continuous deployment?

- a. Continuous delivery does not include automated tests
- b. In continuous deployment every change that passes the tests goes to production without manual approval
- c. Continuous deployment is only for microservices
- d. They are synonyms

<details>
<summary>Solution</summary>

**b.** In continuous delivery the release is *ready*, but someone decides when to publish it. See [DevOps](../../teoria/11-devops/#continuous-delivery-vs-continuous-deployment).

</details>

**5.** Which is NOT a typical characteristic of microservices?

- a. Decentralized data management
- b. Organization around business capabilities
- c. Smart pipes and dumb endpoints
- d. Infrastructure automation

<details>
<summary>Solution</summary>

**c.** It is the other way round: **smart endpoints and dumb pipes**. The logic is in the services, not in the communication channel as with an ESB. See [Characteristics](../../teoria/09-microservices/#characteristics).

</details>

**6.** A machine learning model gets worse because users' behavior has changed over time. This is:

- a. A bug in the pipeline
- b. Drift
- c. Overfitting
- d. A rollback

<details>
<summary>Solution</summary>

**b.** The code is the same, the world has changed: monitoring and retraining are needed. See [Model Drift and Data Drift](../../teoria/12-dataops-mlops/#issues-model-drift-and-data-drift).

</details>

### Edge and Web of Things

**7.** Which is NOT a good reason to move processing to the edge?

- a. Reducing latency
- b. Reducing the traffic to the cloud
- c. Having virtually unlimited computing resources
- d. Continuing to work without a connection

<details>
<summary>Solution</summary>

**c.** Resources at the edge are **limited**: this is the advantage of the cloud. See [Edge Computing](../../teoria/13-edge-fog-computing/#edge-computing).

</details>

**8.** How does the Web of Things relate to the Internet of Things?

- a. It is a new network protocol for sensors
- b. It is an application layer based on Web standards, on top of the IoT
- c. It replaces the IoT
- d. It only concerns things with a browser

<details>
<summary>Solution</summary>

**b.** The IoT deals with **connecting** things, the WoT with making them **interoperable** at the application level, with URLs, HTTP and JSON. See [Web of Things](../../teoria/14-web-of-things/#web-of-things).

</details>

**9.** A battery-powered sensor only supports Bluetooth. How can it be integrated into the Web of Things?

- a. Direct integration
- b. Through a gateway
- c. It is impossible
- d. By installing Kubernetes on the sensor

<details>
<summary>Solution</summary>

**b.** The gateway translates between the sensor's protocol and HTTP. See [Gateway Integration](../../teoria/14-web-of-things/#gateway-integration).

</details>

### Kubernetes

**10.** A Deployment has 3 replicas. A Pod is deleted by hand. What happens?

- a. The Deployment goes to 2 replicas
- b. The same Pod is restarted
- c. A new Pod is created, with a different name
- d. The Deployment goes into an error state

<details>
<summary>Solution</summary>

**c.** The ReplicaSet restores the desired number with a **new** Pod. See [Reconciliation](../../laboratorio/07-kubernetes-deployments/#ex-2-3---reconciliation).

</details>

**11.** The readiness probe of a Pod fails. What happens?

- a. The container is restarted
- b. The Pod is deleted
- c. The Pod no longer receives traffic from the Service
- d. The node is drained

<details>
<summary>Solution</summary>

**c.** Restarting (a) is the effect of the **liveness** probe. See [Running Is Not Ready](../../laboratorio/07-kubernetes-deployments/#running-is-not-ready).

</details>

**12.** `replicas: 10`, `maxSurge: 2`, `maxUnavailable: 3`. During the update, the number of Pods is:

- a. Always 10
- b. Between 7 and 12
- c. Between 8 and 13
- d. Between 0 and 12

<details>
<summary>Solution</summary>

**b.** At least 10 - 3 = 7, at most 10 + 2 = 12. See [Rolling Update](../../laboratorio/07-kubernetes-deployments/#rolling-update).

</details>

**13.** A PersistentVolumeClaim is:

- a. A physical disk of the cluster
- b. A user's request for storage
- c. A controller that creates disks
- d. A volume that is deleted with the Pod

<details>
<summary>Solution</summary>

**b.** a is the PersistentVolume, c the provisioner, d an `emptyDir`. See [Persistent Storage](../../laboratorio/08-kubernetes-storage-statefulset/#persistent-storage).

</details>

**14.** Which statement about StatefulSets is FALSE?

- a. Pods have stable names with a progressive number
- b. Each Pod can have its own PVC
- c. They automatically replicate data between Pods
- d. By default Pods are created in order

<details>
<summary>Solution</summary>

**c.** Replication is up to the application, or to an operator. See [Ordering Guarantees](../../laboratorio/08-kubernetes-storage-statefulset/#ordering-guarantees).

</details>

**15.** What triggers the Cluster Autoscaler to add a node?

- a. The CPU of the nodes above 80%
- b. Pods that cannot be scheduled for lack of resources
- c. The number of HTTP requests
- d. The length of a queue

<details>
<summary>Solution</summary>

**b.** d is a typical case for KEDA. See [Cluster Autoscaler](../../laboratorio/09-kubernetes-autoscaling-operators/#cluster-autoscaler).

</details>

**16.** You create a CRD and a custom resource, but no controller. What happens?

- a. The API rejects the resource
- b. The resource is stored, but nothing else happens
- c. Kubernetes creates a default controller
- d. The Pod stays `Pending`

<details>
<summary>Solution</summary>

**b.** See [Custom Resources](../../laboratorio/09-kubernetes-autoscaling-operators/#custom-resources).

</details>

**17.** A container converts the metrics of the main container into a standard format for the monitoring system. Which pattern is it?

- a. Ambassador
- b. Adapter
- c. Init container
- d. Blue/green

<details>
<summary>Solution</summary>

**b.** The adapter normalizes the **output**. The ambassador handles calls **to the outside**. See [Adapter](../../laboratorio/10-kubernetes-patterns-ingress/#adapter).

</details>

**18.** Which statements about Ingress are correct? (two answers)

- a. It works at level 4
- b. It routes HTTP requests by host and path
- c. It needs an Ingress controller
- d. It is a type of Service

<details>
<summary>Solution</summary>

**b and c.** It works at level 7, and is a separate object from Services. See [Ingress](../../laboratorio/10-kubernetes-patterns-ingress/#ingress).

</details>

## Open Questions

A good answer worth 4 points has: a **definition**, the **mechanism**, a **comparison or example**, and **advantages and disadvantages**.

### 1. Data Management in Microservices

> Explain the problems of data management in a microservices architecture, and describe two patterns that address them.

<details>
<summary>Model answer</summary>

In a monolith there is a single database: a transaction can update several tables with ACID guarantees, and a join reads data of different modules.

With microservices, the **database per service** pattern is used: the data of a service are private and can be accessed only through its API. Services are loosely coupled and each can choose the most suitable technology. But two problems arise: **transactions** that involve several services, and **queries** that combine their data.

**Saga** (transactions). A sequence of **local transactions**. Each updates its own database and publishes an event or message that starts the next. If a step fails, **compensating transactions** undo the previous ones. Example: create order → reserve credit. If the credit is insufficient, the order is rejected. It can be coordinated by *choreography* (services react to each other's events) or *orchestration* (a coordinator tells them what to do). It lacks isolation, and consistency is **eventual**.

**CQRS** (queries). Commands, which modify data, are separated from queries. A read-only **view**, updated by the events of the services, answers complex queries. It is efficient, but the view can be slightly out of date, and there is more code.

**Conclusion**: autonomy and scalability are gained, in exchange for eventual consistency and higher complexity.

</details>

### 2. CI/CD

> Describe the DevOps life cycle and explain the difference between continuous integration, continuous delivery and continuous deployment.

<details>
<summary>Model answer</summary>

**DevOps** brings development and operations together, with a culture of collaboration and automation, to release software **quickly and reliably**. The life cycle is a loop: plan, code, build, test, release, deploy, operate, monitor. Monitoring gives the feedback for the next cycle.

- **Continuous integration**: developers integrate their changes often into a shared repository. Each change triggers an automatic **build and tests**, so errors are found early.
- **Continuous delivery**: after CI, the software is always **ready to be released**, but production requires a **manual decision**.
- **Continuous deployment**: that last step is automatic too. Every change that passes the tests reaches production. It requires reliable tests, monitoring and quick rollback.

**Enabling techniques**: infrastructure as code, configuration management, containers, monitoring.

**Link with microservices**: small, independent services can be released separately, but there are many of them, and without automation they could not be managed.

</details>

### 3. Edge Computing

> Compare cloud, fog and edge computing. In which cases is it worth moving computation towards the edge?

<details>
<summary>Model answer</summary>

They are levels of the **computing continuum**, from the device to the data center.

| | Edge | Fog | Cloud |
| --- | --- | --- | --- |
| **Where** | On or next to the devices | Between devices and cloud | Remote data centers |
| **Latency** | Minimum | Low | High |
| **Resources** | Limited | Medium | Practically unlimited |
| **View** | Local | Of an area | Global |

It is worth moving to the edge when: **latency** is critical (autonomous vehicles, industrial control), the **volume of data** is too large to be sent (video), data are **private**, or the system must work **without a connection**.

**Example**: a camera analyzes the video locally and sends the cloud only the event "person detected". The cloud keeps the history and trains the model.

**Disadvantages**: limited and heterogeneous resources, harder management and updates, physical security. Edge and cloud are therefore **complementary**: real-time decisions at the edge, heavy and long-term processing in the cloud.

</details>

### 4. From IoT to the Web of Things

> What limits of the IoT does the Web of Things address, and how? What is a Thing Description?

<details>
<summary>Model answer</summary>

The IoT connects objects to the network, but with many incompatible protocols and platforms: isolated **silos**. An application that uses devices of several manufacturers must integrate each of them separately.

The **Web of Things** reuses the **standards of the Web** at the application level: things are resources with a **URL**, accessible with **HTTP** and WebSocket, and described in **JSON**. Developers can use tools they already know.

A device can be integrated in three ways: **directly**, if it can run a web server; through a **gateway**, which translates its protocol; through the **cloud**.

The **Thing Description** is a W3C standard, a JSON-LD document that describes a thing: metadata, **properties** (state, e.g. temperature), **actions** (e.g. switch on), **events** (e.g. overheating), links and security. A client can read it and discover **how to interact** with the thing without knowing it in advance. It is the "index.html" of a thing.

</details>

### 5. Autoscaling

> Compare the Horizontal Pod Autoscaler, the Vertical Pod Autoscaler and the Cluster Autoscaler. How do they work together?

<details>
<summary>Model answer</summary>

- **HPA**: changes the **number of Pods** according to metrics such as average CPU, compared with a target. `desired = ceil(current × metric / target)`. The percentage is calculated on the `requests`, so they are mandatory.
- **VPA**: changes the **requests** of the Pods based on their usage. It has three components: recommender, updater, admission controller. It usually recreates Pods.
- **Cluster Autoscaler**: changes the **number of nodes**. It adds them when Pods are `Pending` for lack of resources, removes underused ones, and needs the cloud provider.

**Together**: HPA and Cluster Autoscaler complement each other. Load increases → the HPA creates Pods → there is no space → the Cluster Autoscaler adds a node. **HPA and VPA must not work on the same metric** (CPU or memory), as they would interfere: the HPA scales on the bottleneck, the VPA adjusts the other resources.

**KEDA** extends the HPA with external events, such as the length of a queue, and allows scaling to **zero**.

</details>

## Commented Manifests

> Comment adequately on the following Kubernetes manifest.

The method is on the [Exam Preparation](../#how-to-comment-on-a-kubernetes-manifest) page.

### Manifest 1: Web Application

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 4
  selector:
    matchLabels:
      app: shop
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 1
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: shop
          image: registry.example.com/shop:2.3
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: shop-config
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
          readinessProbe:
            httpGet:
              path: /ready
              port: 8080
          livenessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 15
---
apiVersion: v1
kind: Service
metadata:
  name: shop
spec:
  type: LoadBalancer
  selector:
    app: shop
  ports:
    - port: 80
      targetPort: 8080
```

<details>
<summary>Model answer</summary>

There are two objects: a Deployment and the Service that exposes it. In total: 1 Deployment, 1 ReplicaSet, 4 Pods, 1 Service.

| Element | Comment |
| --- | --- |
| `replicas: 4` | Desired state. If a Pod dies, the ReplicaSet creates a new one |
| `matchLabels` | Manages the Pods with `app: shop`. It matches the labels of the template, as it must |
| `strategy` | Gradual update: with 4 replicas, at least 3 available and at most 5 in total |
| `image` | Fixed version, `2.3`, from a private or custom registry. Changing it starts a rollout |
| `containerPort` | **Documents** the port, does not publish it |
| `envFrom` | All the keys of the ConfigMap `shop-config` become environment variables. **It is not in the file**: if it does not exist, the containers do not start |
| `requests` | The scheduler looks for a node with 0.1 CPU and 128 MiB free, for each Pod |
| `limits` | Above 256 MiB the container is terminated. There is no CPU limit, so it can use whatever is free |
| `readinessProbe` | Until `/ready` answers, the Pod receives no traffic |
| `livenessProbe` | If `/health` fails, the container is restarted. The first check is after 15 seconds |
| `type: LoadBalancer` | External access through a load balancer of the cloud provider |
| `port` / `targetPort` | Clients use port 80, forwarded to 8080 of the Pods |

**Points of attention**: it is suitable for a **stateless** application, since there are no volumes. The number of replicas is fixed: an HPA could be added, because the requests are there.

</details>

### Manifest 2: Database

```yaml
apiVersion: v1
kind: Service
metadata:
  name: pg
spec:
  clusterIP: None
  selector:
    app: pg
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: pg
spec:
  serviceName: pg
  replicas: 3
  selector:
    matchLabels:
      app: pg
  template:
    metadata:
      labels:
        app: pg
    spec:
      containers:
        - name: postgres
          image: postgres:16
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: pg-secret
                  key: password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: fast
        resources:
          requests:
            storage: 10Gi
```

<details>
<summary>Model answer</summary>

| Element | Comment |
| --- | --- |
| `clusterIP: None` | **Headless** Service: no virtual IP, the DNS returns the addresses of the Pods. Without `targetPort`, it is equal to `port` |
| `kind: StatefulSet` | For stateful applications: Pods `pg-0`, `pg-1`, `pg-2`, with stable names, created **in order** and removed in reverse order |
| `serviceName: pg` | Gives each Pod a DNS name: `pg-0.pg.<namespace>.svc.cluster.local` |
| `secretKeyRef` | The password comes from the Secret `pg-secret`, which must already exist. It is not written in the file |
| `PGDATA` | Subdirectory for the data, because the root of a new volume may not be empty (`lost+found`) |
| `volumeMounts` | Mounts the volume `data` where PostgreSQL writes |
| `volumeClaimTemplates` | One PVC **for each Pod**: `data-pg-0`, `data-pg-1`, `data-pg-2`, 10 GiB each |
| `ReadWriteOnce` | Read-write from one node at a time |
| `storageClassName: fast` | Dynamic provisioning by the provisioner of that class |

**Points of attention**:

- **The three databases are independent**: nothing configures replication. A row written on `pg-0` is not on `pg-1`. An operator is needed, or an image with replication.
- If a Pod is deleted, it comes back with the **same name and the same PVC**. By default the PVCs also stay after the StatefulSet is deleted.
- There are no resources or probes: "Ready" only means that the container has started.

</details>

### Manifest 3: Multi-Container Pod and Ingress

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: blog
  labels:
    app: blog
spec:
  initContainers:
    - name: download
      image: alpine/git
      args: ["clone", "--depth=1", "https://example.com/blog.git", "/site"]
      volumeMounts:
        - name: site
          mountPath: /site
  containers:
    - name: web
      image: nginx
      volumeMounts:
        - name: site
          mountPath: /usr/share/nginx/html
          readOnly: true
        - name: logs
          mountPath: /var/log/nginx
    - name: log-reader
      image: busybox:1.37.0
      command: ["sh", "-c", "tail -F /logs/access.log"]
      volumeMounts:
        - name: logs
          mountPath: /logs
  volumes:
    - name: site
      emptyDir: {}
    - name: logs
      emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: blog
spec:
  selector:
    app: blog
  ports:
    - port: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: blog
spec:
  rules:
    - host: blog.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: blog
                port:
                  number: 80
```

<details>
<summary>Model answer</summary>

Three objects: a Pod with several containers, the Service and the Ingress that publishes it. There are two container patterns.

| Element | Comment |
| --- | --- |
| `initContainers` | **Initializer pattern**: clones the site into the volume and ends. nginx starts only if it succeeds |
| `web` | Main container. It serves the files prepared by the init container, mounted **read-only** |
| `log-reader` | **Sidecar pattern**: it reads the log file written by nginx and sends it to its standard output, where `kubectl logs blog -c log-reader` can read it |
| `site`, `logs` | `emptyDir` volumes shared between the containers. The **same volume** has different paths in each container |
| Service | No `type`, so `ClusterIP`: reachable only from inside the cluster |
| Ingress | HTTP requests for `blog.example.com` go to the Service `blog`, port 80 |
| `pathType: Prefix` with `/` | All the paths |

**Points of attention**:

- It is a **standalone Pod**: if the node fails, nobody recreates it. A Deployment is better.
- `emptyDir` is deleted with the Pod: the logs are lost, the site is cloned again.
- `nginx` and `alpine/git` have no tag, so `latest`: not reproducible.
- The site is not updated after the start: a sidecar such as `git-sync` would be needed.
- An **Ingress controller** is required, otherwise the Ingress has no effect. There is no `tls` section, so HTTPS is not configured.

</details>

## Find the Error

**1.** The Service has no endpoints. Why?

```yaml
kind: Deployment
# ...
spec:
  template:
    metadata:
      labels:
        app: backend
---
kind: Service
# ...
spec:
  selector:
    app: back-end
```

<details>
<summary>Solution</summary>

The labels are different: `backend` and `back-end`. Kubernetes gives no error, the Service simply finds no Pods.

</details>

**2.** The HPA shows `<unknown>/70%`. The container is this:

```yaml
containers:
  - name: api
    image: api:1.0
    resources:
      limits:
        memory: 256Mi
```

<details>
<summary>Solution</summary>

The CPU `request` is missing, and the percentage is calculated on it.

</details>

**3.** With two replicas on two different nodes, one of the two Pods stays in `ContainerCreating`:

```yaml
kind: Deployment
spec:
  replicas: 2
  template:
    spec:
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: shared-data      # accessModes: [ReadWriteOnce]
```

<details>
<summary>Solution</summary>

`ReadWriteOnce` allows only **one node** to mount the volume. You need `ReadWriteMany`, if the storage supports it, or a StatefulSet with one PVC per Pod.

</details>

**4.** After the update, users see errors for a few seconds, even with `RollingUpdate`. The Pods have no probes.

<details>
<summary>Solution</summary>

Without a readiness probe, a Pod is considered ready as soon as its container starts, and it gets traffic while the application is still loading.

</details>
