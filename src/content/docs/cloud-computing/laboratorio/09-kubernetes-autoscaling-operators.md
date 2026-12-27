---
title: "Kubernetes: Autoscaling and Operators"
description: Lab Topic 10 - Horizontal, Vertical and Cluster Autoscaler, KEDA, custom resources, custom controllers, reconciliation loop and the operator pattern.
sidebar:
  order: 9
---

:::note[Source]
*Lab. Topic 10: Kubernetes 4*, files in `kubernetes/lecture03`.
:::

## Elasticity

:::tip[Definition]
**Elasticity** means **adjusting resources at runtime to match changing demand**. The goal is to meet the **Quality of Service** targets (e.g. response time) **without wasting resources**.
:::

- **Scale-out**: add replicas when demand grows.
- **Scale-in**: remove them when it falls.

### Four Autoscalers

| | What it changes | Based on | To zero? |
| --- | --- | --- | --- |
| **HPA** | **Number of Pods** | CPU, memory, custom metrics | No (min 1) |
| **VPA** | **CPU and memory requests** of each Pod | Usage history | No |
| **KEDA** | Number of Pods, *through an HPA* | **External events** and schedules | **Yes** |
| **Cluster Autoscaler** | **Number of nodes** | `Pending` Pods, underused nodes | - |

:::note[Beyond the slides: an analogy with a restaurant]
HPA: more waiters. VPA: a bigger tray for each waiter. KEDA: waiters are called according to the bookings, and nobody comes in when the restaurant is closed. Cluster Autoscaler: another dining room is opened when there is no space for more waiters.
:::

## Horizontal Pod Autoscaler

:::tip[Definition]
The **HPA** automatically changes the **number of Pods** of a Deployment, ReplicaSet or StatefulSet, so that the observed **average utilization** matches the **target**.
:::

![](../../../../assets/cloud-computing/k8s-hpa.png)

- It is a Kubernetes **controller**: it periodically reads the metrics from the **Metrics Server** and changes the replicas.
- It does not work with objects that cannot be scaled, such as **DaemonSets**.

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: php-apache
spec:
  scaleTargetRef:                       # what to scale
    apiVersion: apps/v1
    kind: Deployment
    name: php-apache
  minReplicas: 1
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50          # 50% of the REQUEST
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 60    # wait before reducing
```

:::note[Beyond the slides: the formula]
$$
desiredReplicas = \left\lceil currentReplicas \times \frac{currentMetric}{targetMetric} \right\rceil
$$

**Example**: in the lab each Pod requests 200m of CPU, so the 50% target is 100m. With 1 Pod using 250m, utilization is 125%: $\lceil 1 \times 125/50 \rceil = 3$ replicas. If the load is then spread over 3 Pods at 83m each (42%), $\lceil 3 \times 42/50 \rceil = 3$: stable.

If the ratio is close to 1 (tolerance 10% by default), nothing changes, to avoid continuous oscillations.
:::

:::caution[Without requests, the HPA does not work]
The percentage is calculated on the **`requests`** of the container. If they are missing, the HPA shows `<unknown>` and does not scale. It is one of the most common mistakes.
:::

### Ex. 1

```bash
kubectl apply -f php-apache.yml
kubectl apply -f hpa.yml
kubectl run -i --tty load-generator --rm --image=busybox:1.28 --restart=Never -- \
  /bin/sh -c "while sleep 0.01; do wget -q -O- http://php-apache; done"
kubectl get hpa php-apache --watch       # in another terminal
```

Under load, the replicas increase within a minute or so. After Ctrl+C, they go back to 1, but **more slowly**: scale-down waits for the stabilization window (60 s here, 300 s by default), so that a short pause does not remove Pods needed immediately afterwards.

## Vertical Pod Autoscaler

:::tip[Definition]
The **VPA** adjusts the **CPU and memory requests** of the Pods, based on current and past consumption.
:::

![](../../../../assets/cloud-computing/k8s-vpa.png)

| Component | Role |
| --- | --- |
| **Recommender** | Observes current and past consumption, and calculates the **recommendations** |
| **Updater** | If a Pod has wrong resources, it **evicts** it, so that its controller recreates it |
| **Admission controller** | **Sets the right requests** on new Pods as they are created |

**Why three pieces?** The Updater only deletes the Pod. The Deployment recreates it with the original values of the template, and the Admission controller intercepts it and corrects the requests on the fly. The Deployment **does not change**: in the lab it still declares 50m, while the Pods have up to 500m.

| Mode | Behavior |
| --- | --- |
| **Off** | It only writes recommendations. Useful to find the right values |
| **Recreate** | It applies them by **replacing** the Pods |

:::note[Beyond the slides: other modes]
There is also `Initial` (requests set only at creation, never evicting) and `InPlaceOrRecreate`, which tries to change the resources **without recreating** the Pod.
:::

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: vpa-demo
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: vpa-demo
  updatePolicy:
    updateMode: "Off"                     # then: Recreate
  resourcePolicy:
    containerPolicies:
      - containerName: worker
        controlledResources: [cpu]
        controlledValues: RequestsOnly    # limits do not change
        minAllowed: { cpu: 100m }
        maxAllowed: { cpu: 500m }
```

The VPA is not included in Kubernetes: in Ex. 2 it is installed with its CRDs, RBAC permissions and a TLS certificate, needed because the API server calls the admission controller only over HTTPS.

### HPA and VPA Together

**Do not use both on CPU and memory.** They would work against each other: the VPA raises the request, the utilization percentage falls, the HPA removes Pods, the load per Pod rises, and so on.

**The right approach**: the HPA scales on the **bottleneck resource**, the VPA handles the **others**.

| Workload | HPA on | VPA on |
| --- | --- | --- |
| **CPU-bound** | CPU | Memory |
| **I/O-bound** | I/O throughput | CPU and memory |

## KEDA

:::tip[Definition]
**KEDA** (*Kubernetes Event-Driven Autoscaling*) is an add-on that scales a workload on **events outside the cluster**: queue length, Kafka lag, a schedule. It **does not replace the HPA**: it feeds it with event metrics and adds **scale to zero**.
:::

![](../../../../assets/cloud-computing/k8s-keda.png)

**Why not just the HPA?**

| | HPA | KEDA |
| --- | --- | --- |
| **Reacts to** | The **effect**: Pods are already busy | The **cause**: messages are waiting |
| **Minimum** | 1 replica | **0** |
| **External metrics** | Need an adapter to build and run | **Ready-made scalers** |

:::note[Beyond the slides: an example]
A service converts videos taken from a queue. 1,000 videos arrive: with the HPA, the only Pod goes to 100% CPU and replicas double little by little. With KEDA the rule is "one Pod for every 10 messages": the maximum is reached much sooner. At night the queue is empty, and there are 0 Pods.
:::

**Three components**:

| Component | Role |
| --- | --- |
| **Operator** | Watches `ScaledObject`s, creates the HPA and switches between **0 and 1** replica |
| **Metrics adapter** | Provides event values to the HPA, via the `external.metrics.k8s.io` API |
| **Scalers** | One for each source (Kafka, RabbitMQ, Prometheus, Cron). They query it every `pollingInterval` |

**Who decides the number of replicas?**

- **0 ↔ 1** (activation): **KEDA**. Without events for `cooldownPeriod`, it goes back to 0.
- **1 ↔ max**: the **HPA** created by KEDA.

### Ex. 3 - Scheduled Scaling

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: keda-http-window
spec:
  pollingInterval: 5
  cooldownPeriod: 20
  scaleTargetRef:
    name: keda-http
  minReplicaCount: 0
  maxReplicaCount: 2
  triggers:
    - type: cron
      metadata:
        timezone: Etc/UTC
        start: "52 10 * * *"       # minute hour day month weekday
        end: "54 10 * * *"
        desiredReplicas: "2"
```

The Deployment goes **0 → 2 → 0**: two replicas from 10:52 to 10:54 UTC. The `ScaledObject` is a [custom resource](#custom-resources).

:::note[`kubectl apply --server-side`]
KEDA's installation file is too big for the normal `apply`, which saves a copy of each object in an annotation with a size limit (`Too long` error). With `--server-side`, the cluster applies it without that copy.
:::

:::note[Beyond the slides: KEDA and serverless]
Scale to zero is the typical feature of [serverless](../../teoria/07-serverless/). **Knative** offers it for HTTP services, and it is one of the ideas for [proposal 2 of the project](../../progetto/).
:::

## Cluster Autoscaler

:::tip[Definition]
The **Cluster Autoscaler** adds and removes **nodes**. It watches for **Pods that cannot be scheduled** and for **underutilized nodes**, and **simulates** the change before applying it.
:::

![](../../../../assets/cloud-computing/k8s-cluster-autoscaler.png)

1. A Pod is `Pending` for lack of resources.
2. The Cluster Autoscaler increases the size of the node group.
3. The cloud provider creates a new node.
4. The scheduler places the Pod on it.

It must be **integrated with the specific cloud provider**, because only the provider can create machines.

### Ex. 4

The `lab-load` Deployment runs containers that do nothing but **request 600m** of CPU, on nodes with 2 CPUs:

```bash
cloud clusters create lecture03 --machine-type lab-small --min-nodes 1 --max-nodes 3
kubectl apply -f autoscaler/
kubectl apply -f load.yaml                                    # 0 replicas

kubectl scale deployment/lab-load --replicas=4                # 4 × 600m = 2.4 CPUs
kubectl get events --field-selector reason=FailedScheduling   # Insufficient cpu
kubectl get nodes -w                                          # new nodes arrive

kubectl scale deployment/lab-load --replicas=0                # nodes are removed, one at a time
```

It is triggered by **requests**, not by actual use: the containers use almost no CPU.

:::tip[HPA and Cluster Autoscaler work together]
More users → CPU rises → the **HPA** asks for more Pods → no space, `Pending` Pods → the **Cluster Autoscaler** adds a node → the Pods start. When the load falls, the opposite happens.
:::

## Extending Kubernetes

Kubernetes natively handles general concepts: applications, services, networks. To manage something specific, such as a database or a data pipeline, it can be **extended**:

$$
\text{Custom Resource} + \text{Custom Controller} = \text{Extensible API}
$$

### Custom Resources

:::tip[Definition]
A **custom resource** is a **new type of object** added to the Kubernetes API. It is defined with a **CustomResourceDefinition** (CRD).
:::

They can be added and removed in a running cluster. Many core functions of Kubernetes are now built this way, for modularity. Examples: a database, a data processing workflow, a backup service.

**Ex. 5** - The CRD defines the new type:

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: crontabs.stable.example.com    # <plural>.<group>
spec:
  group: stable.example.com
  scope: Namespaced
  names:
    plural: crontabs
    singular: crontab
    kind: CronTab
    shortNames: [ct]
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                cronSpec: { type: string }
                image: { type: string }
                replicas: { type: integer }
```

Now objects of this type can be created, like any other:

```yaml
apiVersion: stable.example.com/v1      # <group>/<version>
kind: CronTab
metadata:
  name: my-new-cron-object
spec:
  cronSpec: "* * * * */5"
  image: my-awesome-cron-image
```

`kubectl get crontabs` works, but **nothing is executed**: the object is only stored in etcd. A controller is missing.

| | CRD | Custom resource |
| --- | --- | --- |
| **What it is** | The **definition** of the type | An **instance** of the type |
| **Analogy** | Class, or table schema | Object, or row |

### Custom Controllers

:::tip[Definition]
A **custom controller** is a program that **watches custom resources and acts** to keep them in the desired state.
:::

![](../../../../assets/cloud-computing/k8s-reconciliation-loop.png)

1. **Observe**: watch the changes to the resource.
2. **Diff**: compare current and desired state, and decide what to do.
3. **Act**: configure, scale, back up.

It is the same **reconciliation loop** as the built-in controllers.

### Operators

:::tip[Definition]
An **operator** is a **custom controller** that extends Kubernetes to run a **specific application**. It encodes in software the **know-how of a human operator**: deploying, scaling, backing up, upgrading, recovering.
:::

**Typical tasks**: deploying an application on demand, taking and restoring backups, handling upgrades with changes to the database schema, choosing a leader for an application that cannot do it alone.

**Example** (`SampleDB`):

| You do this | The operator does this |
| --- | --- |
| **Create** a SampleDB | Creates PVCs for the storage, a StatefulSet for the database, a Job for the initial configuration |
| **Delete** it | Takes a snapshot, then removes StatefulSet and volumes |
| Nothing (over time) | Makes regular backups, checks the version and upgrades it |

:::note[Beyond the slides: StatefulSet or operator?]
In the [MongoDB exercise](../08-kubernetes-storage-statefulset/#exercise-13-mongodb) you had to run `rs.initiate()` by hand: the StatefulSet knows nothing about MongoDB. An operator would do it for you. The StatefulSet gives **generic** guarantees (names, order, volumes), the operator adds knowledge of the **application**.
:::

### Ex. 6 - MySQL Operator

![](../../../../assets/cloud-computing/mysql-innodb-cluster.png)

```bash
# two lab-medium nodes: a lab-small is not enough
cloud clusters create lecture03 --machine-type lab-medium --min-nodes 2 --max-nodes 2

# 1. CRDs, 2. operator (URLs on slide 34)
kubectl apply -f .../deploy-crds.yaml
kubectl apply -f .../deploy-operator.yaml
kubectl get deployment -n mysql-operator mysql-operator

# 3. Secret with the root credentials, 4. the cluster
kubectl create secret generic mypwds --from-literal=rootUser=root \
  --from-literal=rootHost=% --from-literal=rootPassword="cloud"
kubectl apply -f mycluster.yml
kubectl get innodbcluster --watch
```

The whole manifest of a highly available MySQL cluster:

```yaml
apiVersion: mysql.oracle.com/v2
kind: InnoDBCluster
metadata:
  name: mycluster
spec:
  secretName: mypwds
  tlsUseSelfSigned: true
  instances: 3          # 1 primary (R/W) + 2 secondaries (R/O)
  router:
    instances: 1        # directs clients to the right instance
```

From these few lines, the operator creates the instances, configures **group replication**, chooses the primary and starts the **MySQL Router**, the entry point for clients. If the primary fails, a secondary takes its place.

:::caution[Slide 36: cluster name]
The cleanup slide deletes `lecture02`, but in this lab the cluster is called **`lecture03`**.
:::

## Self-Test

**1.** What is the difference between HPA, VPA and Cluster Autoscaler?

<details>
<summary>Solution</summary>

HPA changes the number of Pods, VPA the resource requests of each Pod, Cluster Autoscaler the number of nodes.

</details>

**2.** 4 replicas, CPU target 60%, average utilization 90%. How many replicas does the HPA want?

<details>
<summary>Solution</summary>

⌈4 × 90/60⌉ = 6.

</details>

**3.** The HPA shows `<unknown>/50%`. What do you check?

<details>
<summary>Solution</summary>

That the containers have CPU `requests`, and that the Metrics Server works (`kubectl top pods`).

</details>

**4.** Why should HPA and VPA not both work on CPU?

<details>
<summary>Solution</summary>

They influence each other: the VPA changes the requests on which the HPA calculates the percentage, with unstable behavior.

</details>

**5.** Describe the three components of the VPA.

<details>
<summary>Solution</summary>

Recommender (calculates the recommendations), Updater (evicts Pods with wrong resources), Admission controller (sets the right requests on new Pods).

</details>

**6.** What does KEDA add to the HPA?

<details>
<summary>Solution</summary>

Scaling on external events, with ready-made scalers, and scale to zero. KEDA handles 0 ↔ 1, the HPA it creates handles 1 ↔ max.

</details>

**7.** What triggers the Cluster Autoscaler?

<details>
<summary>Solution</summary>

`Pending` Pods for lack of requested resources (scale-up), underutilized nodes (scale-down). Not actual CPU use.

</details>

**8.** What happens if you create a custom resource without a controller?

<details>
<summary>Solution</summary>

It is stored and can be read with kubectl, but nothing happens.

</details>

**9.** What is an operator? Give an example of something it does that a StatefulSet cannot.

<details>
<summary>Solution</summary>

A custom controller with the operational knowledge of a specific application. For example it initializes replication, chooses the primary, makes backups, upgrades the database schema.

</details>

**10.** Describe the reconciliation loop.

<details>
<summary>Solution</summary>

Observe the current state and changes to the desired state, find the differences, act to eliminate them, repeat.

</details>

## Glossary

- **Elasticity** - Adapting resources to demand at runtime.
- **HPA** - Autoscaler of the number of Pods.
- **VPA** - Autoscaler of the requests of Pods.
- **Cluster Autoscaler** - Autoscaler of the number of nodes.
- **Metrics Server** - Component that collects CPU and memory usage.
- **Stabilization window** - Time to wait before scaling down.
- **KEDA** - Event-driven autoscaling, down to zero.
- **ScaledObject** - Custom resource of KEDA with the scaling rules.
- **Admission controller** - Intercepts requests to the API and can modify them.
- **CRD** - Definition of a new type of object.
- **Custom resource** - Object of a type defined by a CRD.
- **Custom controller** - Program that reconciles custom resources.
- **Operator** - Custom controller dedicated to one application.
- **Lease** - Renewable, time-limited record used for leader election.
