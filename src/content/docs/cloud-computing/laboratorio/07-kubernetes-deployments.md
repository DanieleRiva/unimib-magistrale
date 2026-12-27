---
title: "Kubernetes: Deployments and Scheduling"
description: Lab Topic 8 - Deployment, ReplicaSet, probes, requests and limits, reconciliation, scaling, scheduling and placement, rolling update and rollback, drain and DaemonSet.
sidebar:
  order: 7
---

:::note[Source]
*Lab. Topic 8: Kubernetes 2*. The exercise files are in `kubernetes/lecture02` of the course repository. The basics (Pod, Service, manifest, desired state) are on the [previous page](../06-kubernetes/).
:::

## Deployment and ReplicaSet

A **standalone Pod** has nobody to replace it: if it disappears, it is gone. This is why Pods are almost never created directly.

:::tip[Definitions]
- **ReplicaSet**: ensures that a specified **number of identical Pod replicas** is always running, by creating or deleting Pods.
- **Deployment**: declares the desired state of an application and **manages ReplicaSets** to scale Pods, **roll out updates** and **roll back** changes.
:::

![](../../../../assets/cloud-computing/k8s-deployment-replicaset.png)

| | ReplicaSet | Deployment |
| --- | --- | --- |
| **Role** | *Desired Pods = current Pods* | Versions of the application |
| **Offers** | Self-healing, scalability | + **rolling updates and rollbacks** |
| **Use** | Almost never directly | **Always recommended**, for **stateless** workloads |

A Deployment can be scaled manually or automatically, with the [HPA](../09-kubernetes-autoscaling-operators/#horizontal-pod-autoscaler).

### The Manifest

![](../../../../assets/cloud-computing/k8s-deployment-yaml.png)

The manifest contains **three nested objects**. With `replicas: 4`, creating it gives **1 Deployment, 1 ReplicaSet, 4 Pods** and 4 running containers.

This is the file used in the lab (`02-web.yaml`):

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: default
spec:
  replicas: 3                 # desired number of Pods
  selector:
    matchLabels:
      app: web                # which Pods belong to it
  template:                   # template of the Pods to create
    metadata:
      labels:
        app: web              # MUST match the selector
        course-lab: lecture02
    spec:
      containers:
      - name: web
        image: nginx:1.28.0
        resources:
          requests:
            cpu: 50m
            memory: 32Mi
          limits:
            memory: 128Mi
        ports:
        - containerPort: 80
        readinessProbe:
          httpGet:
            path: /
            port: 80
          periodSeconds: 3
---
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: default
spec:
  type: ClusterIP
  selector:
    app: web                  # same label: the Service finds the Pods
  ports:
  - port: 80
    targetPort: 80
```

| Field | Meaning |
| --- | --- |
| `spec.replicas` | Desired number of Pods. *Scaling* means changing this value |
| `spec.selector` | Labels of the Pods to manage |
| `spec.template` | The Pod to create. **Changing it triggers a new rollout** |

:::caution[The same label in three places]
`selector.matchLabels` of the Deployment, `template.metadata.labels` of the Pod and `selector` of the Service must agree. If the first two differ, the API **rejects** the manifest. If the Service differs, no error appears, but it has **no endpoints** and does not work: it is a classic mistake.
:::

:::note[Slide 7: "ALL Pod instances"]
A ReplicaSet manages **all** the Pods that match its selector, *whether it is desired or not*. If you create by hand a Pod with the label `app: web`, and it has no other owner, the ReplicaSet counts it as its own and deletes one Pod too many. Deployments avoid conflicts between their own ReplicaSets by adding the label `pod-template-hash`.
:::

## Pod Life Cycle

- A Pod is assigned to **one node for its whole life**: it is never moved.
- If a container fails, the **kubelet restarts it inside the same Pod**, according to `restartPolicy`.
- If a managed Pod disappears, its controller creates a **new one, with a different name and UID**.

### Running Is Not Ready

Containers may be running while the application is still starting and cannot serve requests. **Probes** check this:

| Probe | Question | If it fails |
| --- | --- | --- |
| **readinessProbe** | Can it **receive traffic**? | The Pod is **removed from the Service** traffic, but not restarted |
| **livenessProbe** | Is it still **alive**? | The container is **restarted** |

:::note[Beyond the slides: types of probes]
A probe can be an HTTP request (`httpGet`: success with codes 200-399), a TCP connection (`tcpSocket`) or a command (`exec`: success with exit code 0). There is also the **startupProbe**, for slow applications: until it succeeds, the others are suspended.

Do not check an external database in the liveness probe. If the database goes down, all Pods would be restarted for no reason, making things worse. Put that check in the readiness probe.
:::

### Requests and Limits

| | `requests` | `limits` |
| --- | --- | --- |
| **What it is** | Resources **reserved** for the container | **Maximum** at runtime |
| **Used by** | The **scheduler**, to choose a node | The node, during execution |
| **CPU exceeded** | Allowed, if there is some free | **Throttled**: slowed down |
| **Memory exceeded** | Allowed, if there is some free | The container can be **terminated** (`OOMKilled`) |

Units: `50m` = 50 millicores = **0.05 CPU**. `32Mi` = 32 MiB.

:::caution[Requests count, not actual use]
The scheduler looks at the **sum of the requests**, not at the real load. A node with idle CPU can be "full" if its Pods have reserved everything.
:::

## Lab Setup

```bash
source scripts/configure.sh          # in every new terminal, from the project root
labcompose up -d cloud               # starts the simulated cloud
cloud clusters create lecture02 --machine-type lab-small --min-nodes 1 --max-nodes 3
cloud clusters get-credentials lecture02
kubectl get nodes
kubectl config current-context
```

## Exercises 1-4: Deploying, Scaling, Reconciling

### Ex. 1 - Create and Expose

```bash
kubectl apply -f hello-go-deployment.yml
kubectl get deployment
kubectl create service clusterip hello-go --tcp=8080:8180     # port:targetPort
kubectl port-forward svc/hello-go 18080:8080                  # http://127.0.0.1:18080

kubectl scale deployment hello-go --replicas=4
kubectl get endpointslices -l kubernetes.io/service-name=hello-go
```

`kubectl get deployment hello-go -o yaml` shows the object **as stored in the cluster**: your manifest, plus default values and `status`.

:::tip[EndpointSlice]
Kubernetes objects that group the **IPs, ports and readiness** of the backends of a Service. For Services with a selector they are updated automatically. A Service can have several, to handle long lists.
:::

### Ex. 2-3 - Reconciliation

```bash
kubectl apply -f 02-web.yaml
kubectl rollout status deployment/web --timeout=3m
kubectl get deploy,rs,pods,svc -o wide

POD=$(kubectl get pods -l app=web -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "$POD"
kubectl get pods -l app=web -w
```

After the deletion there are three Pods again, but one has a **new name and UID**: the controller created a replacement, it did not move the old one.

### Ex. 4 - 60 Replicas: What Happens and Why?

```bash
kubectl scale deployment/web --replicas=60
kubectl get pods -l app=web -o wide
```

Some Pods stay **`Pending`**. Each one requests 50m of CPU: 60 × 50m = **3 CPUs**, but a `lab-small` node has 2, and part of them is used by system Pods. The scheduler finds no space. Kubernetes **does not add nodes on its own**: this is the task of the [Cluster Autoscaler](../09-kubernetes-autoscaling-operators/#cluster-autoscaler).

To find out why a Pod is `Pending`, use `kubectl describe pod <name>` and look at the events: `FailedScheduling ... Insufficient cpu`.

## Scheduling and Placement

The scheduler chooses a node in two steps: it considers only the **eligible** nodes (labels, taints), then checks that they have **enough requested capacity**. If either fails, the Pod stays `Pending`.

| Mechanism | Effect |
| --- | --- |
| **nodeSelector** | Only nodes with **all** the specified labels |
| **Required node affinity** | Like nodeSelector, but with richer expressions |
| **Preferred node affinity** | A **preference**, not a guarantee |
| **Pod anti-affinity / topology spread** | **Distribute** Pods across nodes or zones |
| **Taints and tolerations** | A taint **repels** Pods without the matching toleration. A toleration *allows*, but **does not force**, placement on that node |

:::note[Beyond the slides: selector or taint?]
They work in opposite directions. With `nodeSelector` the **Pod chooses the node** ("I want an SSD"). With a taint the **node rejects Pods** ("GPU workloads only"). To dedicate a node to an application you need both: the taint keeps others out, the selector brings the right Pods in. This is also how the control plane usually stays free of ordinary Pods.
:::

### Three Nodes

```bash
cloud clusters resize lecture02 --nodes 3        # 1 control plane + 2 workers
kubectl wait --for=condition=Ready nodes --all --timeout=5m
kubectl get nodes -l '!node-role.kubernetes.io/control-plane'    # workers only
```

### Ex. 5 - nodeSelector

```bash
source ex03/prepare.sh                           # labels the workers: frontend, backend
WORKER=$(kubectl get nodes -l lecture02-role=frontend -o jsonpath='{.items[0].metadata.name}')
kubectl label node "$WORKER" lecture02-storage=ssd --overwrite
kubectl apply -f constraints.yaml
kubectl get pods -l app=constrained -o wide      # all on the same node

kubectl delete -f constraints.yaml
kubectl label node "$WORKER" lecture02-storage-  # the final "-" removes the label
```

The relevant part of `constraints.yaml`:

```yaml
spec:
  nodeSelector:
    lecture02-storage: ssd
```

The label is just a string that guides the scheduler: it does not install or detect an SSD.

### Ex. 6 - Services Across Nodes

`redis-backend` and `redis-client` are placed on two different workers, with `nodeSelector`.

```bash
kubectl apply -f ex03/network.yaml
kubectl exec deployment/redis-client -- redis-cli -h redis-backend ping              # PONG
kubectl exec deployment/redis-client -- redis-cli -h redis-backend set course k8s    # OK
kubectl exec deployment/redis-client -- redis-cli -h redis-backend get course        # "k8s"
```

Three components make it work:

1. The **CNI** plugin connects Pods on different nodes.
2. **CoreDNS** resolves `redis-backend` to the stable ClusterIP of the Service.
3. The **Service data plane** forwards the connection to a ready endpoint.

In Docker this required an [overlay network](../04-docker-networking/) between hosts. Here nothing has to be created by hand.

:::note[The cluster domain of the lab]
Slide 23 gives the full name `redis-backend.default.svc.cluster.local`. `cluster.local` is the default domain of Kubernetes, but in minikube-cloud-lab it is **`cloudlab.internal`**, as in the [MongoDB exercise](../08-kubernetes-storage-statefulset/#headless-service). The short name `redis-backend` works in both cases.
:::

## Updating a Deployment

`spec.strategy.type` has two values:

| Strategy | How | When |
| --- | --- | --- |
| **RollingUpdate** (default) | Pods are replaced **a few at a time** | No downtime, when two versions can coexist |
| **Recreate** | **All** the old Pods are killed, then the new ones are created | Two versions cannot coexist, e.g. a database on the same volume. There is **downtime** |

### Rolling Update

When the **Pod template** changes, the Deployment creates a **new ReplicaSet** and shifts the replicas from the old one to the new one.

![](../../../../assets/cloud-computing/k8s-rolling-update.png)

| Parameter | Meaning |
| --- | --- |
| **maxSurge** | How many Pods **above** the desired number can run during the update |
| **maxUnavailable** | How many Pods can be **unavailable** (not running or not ready) |

$$
replicas - maxUnavailable \;\le\; Pods \;\le\; replicas + maxSurge
$$

**Step by step**, with `replicas: 3`, `maxSurge: 1`, `maxUnavailable: 0`:

| Step | Old Pods (R1) | New Pods (R2) | Total |
| --- | --- | --- | --- |
| Start | 3 | 0 | 3 |
| Create one new | 3 | 1 | **4** (maximum) |
| New one Ready → delete one old | 2 | 1 | 3 |
| Create one new | 2 | 2 | 4 |
| Ready → delete one old | 1 | 2 | 3 |
| Create one new | 1 | 3 | 4 |
| Ready → delete the last old | 0 | 3 | 3 |

There are always at least 3 available Pods. The old ReplicaSet stays, with **0 replicas**: it is needed for the rollback. `revisionHistoryLimit` says how many to keep (10 by default).

:::note[Beyond the slides: percentages and the role of readiness]
Both parameters accept a number or a percentage, and the default is **25%**. Percentages are rounded **up** for `maxSurge` and **down** for `maxUnavailable`. With 10 replicas: maxSurge = 3, maxUnavailable = 2, so between 8 and 13 Pods.

They cannot both be 0: the update could never start.

The rollout moves forward only when the new Pods are **Ready**. If the new version is broken and there is a readiness probe, the rollout **stops** and the old Pods keep serving users. Without a probe, a Pod is considered ready as soon as it starts, and the broken version replaces everything.
:::

### Ex. 8 - Update and Rollback

```bash
kubectl apply -f 00_es01_nginx_deployment.yml            # nginx:stable
kubectl apply -f 00_es02_nginx_deployment.yml            # nginx:1.19
kubectl rollout status deployment/nginx --timeout=120s
kubectl rollout history deployment/nginx
kubectl rollout undo deployment/nginx                    # rollback
kubectl apply -f 00_es01_nginx_deployment.yml            # realigns files and cluster
```

:::caution[After undo, realign the files]
`rollout undo` is **imperative**: it changes the cluster but not your YAML file. If you applied the es02 file again, the broken version would come back. That is why the exercise ends with an `apply` of the correct file.
:::

`kubectl scale` **does not create a new revision**, because it does not change the Pod template.

### Ex. 9 - Drain a Node

For maintenance, a node must be emptied:

```bash
kubectl drain "$WORKER" --ignore-daemonsets --timeout=3m
kubectl get pods -o wide          # Pods recreated elsewhere
kubectl uncordon "$WORKER"
```

| Command | Effect |
| --- | --- |
| **cordon** | The node accepts no new Pods. The existing ones stay |
| **drain** | cordon + **eviction** of the Pods. Controllers recreate them on other nodes |
| **uncordon** | The node accepts new Pods again. It **does not bring back** the old ones |

Kubernetes has no command to rebalance Pods: there is a separate project, the *Descheduler*.

`--ignore-daemonsets` is needed because the DaemonSet controller would immediately recreate its Pods on the node.

## DaemonSet

:::tip[Definition]
A **DaemonSet** runs **one Pod on each eligible node**, and adds one when a new node joins the cluster.
:::

Typical uses: **node monitoring, log collection**, network plugins. `kube-proxy` itself is usually a DaemonSet.

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-agent
spec:                          # no "replicas" field
  selector:
    matchLabels:
      app: node-agent
  template:
    metadata:
      labels:
        app: node-agent
    spec:
      containers:
      - name: node-agent
        image: busybox:1.37.0
        command: ["sh", "-c", "while true; do echo \"agent on $NODE_NAME\"; sleep 30; done"]
        env:
        - name: NODE_NAME
          valueFrom:
            fieldRef:
              fieldPath: spec.nodeName      # the Pod learns the name of its node
```

| | Deployment | DaemonSet |
| --- | --- | --- |
| **Goal** | A **total number** of replicas | One Pod **per node** |
| **`replicas`** | Yes | No: it depends on the number of nodes |
| **HPA** | Yes | No |
| **Example** | Web server | Log collector |

Selectors and taints influence which nodes are eligible.

### End of the Lab

```bash
kubectl delete -f 02-web.yaml -f 00_es01_nginx_deployment.yml
kubectl delete deployment,service hello-go
cloud clusters delete lecture02     # wait for it to finish
labcompose down -v
```

## Self-Test

**1.** What is the relationship between Deployment, ReplicaSet and Pod?

<details>
<summary>Solution</summary>

The Deployment manages ReplicaSets, one for each version of the Pod template. Each ReplicaSet keeps the desired number of Pods running. The Deployment adds rolling updates and rollbacks.

</details>

**2.** Distinguish readiness and liveness probes.

<details>
<summary>Solution</summary>

Readiness: can the Pod receive traffic? If it fails, it is removed from the Service. Liveness: is the container alive? If it fails, it is restarted.

</details>

**3.** What happens if a container exceeds its CPU limit? And its memory limit?

<details>
<summary>Solution</summary>

CPU: it is throttled. Memory: it can be terminated (OOMKilled).

</details>

**4.** A Pod is `Pending`. What are the possible causes?

<details>
<summary>Solution</summary>

No node has enough requested capacity, no node satisfies nodeSelector or affinity, or there are taints without tolerations. (Also: a PVC that is not bound.) `kubectl describe pod` shows the reason.

</details>

**5.** `replicas: 5`, `maxSurge: 2`, `maxUnavailable: 1`. How many Pods can there be during an update?

<details>
<summary>Solution</summary>

In total at most 5 + 2 = 7, and at least 5 - 1 = 4 available.

</details>

**6.** Which changes to a Deployment create a new ReplicaSet?

<details>
<summary>Solution</summary>

Only those to `spec.template` (image, variables, labels, resources of the Pod). Changing `replicas` does not.

</details>

**7.** When is `Recreate` preferable?

<details>
<summary>Solution</summary>

When two versions cannot run together, e.g. a database that writes to a single volume. The price is some downtime.

</details>

**8.** What does `uncordon` do to the Pods that were moved?

<details>
<summary>Solution</summary>

Nothing. The node becomes schedulable again, but only new Pods can go there.

</details>

**9.** Why does a DaemonSet have no `replicas`?

<details>
<summary>Solution</summary>

The number of Pods is determined by the number of eligible nodes: one each.

</details>

## Glossary

- **Deployment** - Manages the versions and replicas of a stateless application.
- **ReplicaSet** - Keeps the number of identical Pods constant.
- **Pod template** - Description of the Pods to create.
- **Readiness / liveness probe** - Check for traffic / check for restart.
- **Requests / limits** - Reserved resources / maximum resources.
- **Millicore (m)** - Thousandth of a CPU.
- **EndpointSlice** - List of the backends of a Service.
- **nodeSelector** - Constraint on the labels of the node.
- **Taint / toleration** - Mark that repels Pods / permission to ignore it.
- **Rolling update** - Gradual replacement of Pods.
- **maxSurge / maxUnavailable** - Extra Pods / unavailable Pods allowed.
- **Rollback** - Return to a previous revision.
- **Cordon / drain** - Block new Pods / also evict existing ones.
- **DaemonSet** - One Pod per node.
