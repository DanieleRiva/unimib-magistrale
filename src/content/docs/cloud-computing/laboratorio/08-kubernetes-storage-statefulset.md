---
title: "Kubernetes: Storage and StatefulSets"
description: Lab Topic 9 - Volumes, PersistentVolume, PersistentVolumeClaim, StorageClass, access modes, Secrets, StatefulSet, headless Services and multi-resource applications.
sidebar:
  order: 8
---

:::note[Source]
*Lab. Topic 9: Kubernetes 3*, files in `kubernetes/lecture02`. It answers the question: *how does Kubernetes handle applications that need persistent storage?*
:::

## The Problem

Deployments are perfect for **stateless** applications: Pods are interchangeable. A **replicated database** is different:

1. The instances must **communicate with each other**, so each needs a **stable name**.
2. Each instance has **its own storage**, which must find it again after a restart.

Kubernetes solves these with **persistent volumes** and **StatefulSets**.

## Volumes

:::tip[Definition]
A **volume** is storage tied to the **life cycle of the Pod**. It can be used by any container in the Pod.
:::

It survives the **restart of a container**. Whether it survives the **deletion of the Pod** depends on the type.

```yaml
spec:
  containers:
    - name: app
      image: nginx:stable
      volumeMounts:            # WHERE: in this container
        - name: data
          mountPath: /usr/share/nginx/html
  volumes:                     # WHAT: for the whole Pod
    - name: data
      emptyDir: {}
```

| Field | Meaning |
| --- | --- |
| `volumes` | List of the volumes of the Pod, each with a unique name |
| `volumeMounts` | For each container: which volume (`name`) and in which directory (`mountPath`) |

:::note[Beyond the slides: common volume types]
| Type | Content | After Pod deletion |
| --- | --- | --- |
| `emptyDir` | Empty directory, to share files between containers | **Lost** |
| `configMap`, `secret` | Files with configuration or secrets | They stay in the cluster |
| `hostPath` | A directory of the node | Stays **on that node** |
| `persistentVolumeClaim` | Persistent storage | **Stays** |
:::

## Persistent Storage

| Object | What it is | Scope | Created by |
| --- | --- | --- | --- |
| **PersistentVolume** (PV) | A **storage resource**, backed by a provider | **Cluster** | Administrator or provisioner |
| **PersistentVolumeClaim** (PVC) | A **request** for storage: size and access mode | **Namespace** | The user |
| **StorageClass** | **How** to create storage | Cluster | Administrator |

```text
Pod → PVC → PV → real storage (NFS, EBS, ...)
              ↑
         StorageClass (creates it on demand)
```

A Pod **cannot use a PV directly**: it always goes through a PVC.

:::note[Beyond the slides: an analogy]
The PVC is a **hotel booking** ("a double room for two nights"). The PV is the **room** assigned to you. The StorageClass is the **category** (standard, suite). You ask for what you need without knowing the room number: that is why the same manifest works on AWS, on Google Cloud and in the lab.
:::

### PersistentVolume

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-example
spec:
  capacity:
    storage: 10Gi
  volumeMode: Filesystem
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: slow
  nfs:
    server: 10.0.0.5
    path: /exports/data
```

| Field | Meaning |
| --- | --- |
| `capacity.storage` | Total space |
| `volumeMode` | `Filesystem` or `Block` |
| `accessModes` | Supported access modes |
| `persistentVolumeReclaimPolicy` | What happens **when the PVC is deleted** |

**Two ways to create it**:

- **Static**: an administrator creates the PV in advance.
- **Dynamic**: the PV does not exist and is created **on the fly** by a StorageClass. This is the normal choice in production.

### PersistentVolumeClaim

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pvc-sc-example
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
  storageClassName: slow
```

`accessModes` must be a **subset** of those of the PV. Kubernetes looks for a compatible PV by size, access mode and class: when it finds one, the PVC becomes **`Bound`**. A `selector` can also restrict the choice to PVs with certain labels.

![](../../../../assets/cloud-computing/k8s-pvc-provisioning.png)

### Access Modes

| Mode | Short | Scope | Access |
| --- | --- | --- | --- |
| **ReadWriteOnce** | RWO | **One node**, possibly several Pods | Read-write |
| **ReadOnlyMany** | ROX | Many nodes | Read-only |
| **ReadWriteMany** | RWX | Many nodes | Read-write |
| **ReadWriteOncePod** | RWOP | **One Pod** (requires CSI) | Read-write |

:::caution["Once" refers to the node]
`ReadWriteOnce` does **not** mean one Pod: several Pods **on the same node** can use the volume. For a single Pod you need `ReadWriteOncePod`. The supported modes depend on the storage driver.
:::

### StorageClass

:::tip[Definition]
A **StorageClass** lets users request storage **without knowing the infrastructure**. Administrators describe the *classes* they offer (quality of service, backup policies). Each class has a **provisioner**, the controller that actually creates the volumes.
:::

![](../../../../assets/cloud-computing/k8s-storageclass.png)

In the picture, the first two classes create PVs **dynamically**. In the third, an administrator has created them **in advance**.

### Deletion and Reclaim Policy

| What you delete | What happens |
| --- | --- |
| The **Pod** | The PVC stays: the new Pod finds its data again |
| The **PVC** | The PV is released, and the **reclaim policy** decides |

| Policy | Effect |
| --- | --- |
| **Delete** | The PV **and the real storage** are deleted |
| **Retain** | The PV becomes `Released` and the data stay, for **manual** recovery or cleanup |

In the lab: `cloud-standard` for MongoDB, `cloud-retain` for the final applications.

:::caution
**Persistent does not mean highly available.** A single database Pod with a PVC does not lose data, but while it restarts the service is down.
:::

## Secrets

:::tip[Definition]
A **Secret** is an object that contains a **small amount of sensitive data**: a password, a token, a key. It is safer and more flexible than writing it in the Pod definition or in the image.
:::

**Two uses**:

1. In the Pod, as **mounted files** or **environment variables**.
2. By the kubelet, to download images from a **private registry**.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-credentials
type: Opaque
stringData:                   # plain text, encoded by Kubernetes
  password: student-lab-only
---
# in the container
env:
  - name: MARIADB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: db-credentials
        key: password
```

| | ConfigMap | Secret |
| --- | --- | --- |
| **Data** | Ordinary configuration | Sensitive values |
| **In YAML** | Plain text | **base64** (`data`) or plain text (`stringData`) |

:::caution[base64 is not encryption]
Anyone can decode it: `echo c3R1ZGVudA== | base64 -d`. To really protect Secrets: restrict access with **RBAC**, enable **encryption at rest** in etcd, and **never commit them to Git**. TLS protects communication with the API, but Pod-to-Pod traffic is not encrypted by default.
:::

## StatefulSet

:::tip[Definition]
A **StatefulSet** manages multiple replicas of the same Pod, but for **stateful** applications: each Pod keeps a **persistent identity**, made of hostname, network name and storage.
:::

![](../../../../assets/cloud-computing/k8s-statefulset-identity.png)

If Pod A-1 is deleted, the new one is **still called A-1** and gets **PVC-1** back.

**Use it when you need**: stable and unique network names, stable persistent storage, ordered deployment and scaling, ordered rolling updates.

| | Deployment | StatefulSet |
| --- | --- | --- |
| **Application** | Stateless | **Stateful**: databases, brokers |
| **Pod names** | Random: `web-6d4b9-x7k2p` | **Ordinal**: `mongo-0`, `mongo-1` |
| **Pods are** | Interchangeable | Each with **its own identity** |
| **Storage** | The same PVC for all, if any | **One PVC per Pod** |
| **Creation** | In parallel | **In order**: 0, 1, 2 |
| **Service** | Normal | **Headless** |

### Ordering Guarantees

With the default policy, `OrderedReady`:

- Pods **start in order** 0, 1, 2. Each waits for the previous one to be *Running and Ready*.
- When scaling down, they are removed **in reverse order**.

With `podManagementPolicy: Parallel`, scaling operations do not wait.

:::caution[Kubernetes does not replicate data]
The ordinal is a stable identity, **not** a leader assignment. Replication, leader election and consistency are the **application's** responsibility. With three `mysql` Pods in a StatefulSet and nothing else, you get three **independent** databases. This is where [operators](../09-kubernetes-autoscaling-operators/#operators) help.
:::

### The Manifest

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: mongo
spec:
  serviceName: mongo              # the headless Service
  replicas: 3
  selector:
    matchLabels:
      app.kubernetes.io/name: mongo
  template:
    metadata:
      labels:
        app.kubernetes.io/name: mongo
    spec:
      containers:
        - name: mongod
          image: mongo:4.2
          command: ["mongod", "--bind_ip", "0.0.0.0", "--replSet", "MainRepSet"]
          ports:
            - containerPort: 27017
          volumeMounts:
            - name: data-db
              mountPath: /data/db
  volumeClaimTemplates:           # one PVC for each Pod
  - metadata:
      name: data-db
    spec:
      accessModes: ["ReadWriteOnce"]
      storageClassName: cloud-standard
      resources:
        requests:
          storage: 0.5Gi
```

This is a simplified version of `01_es03_mongo_statefulset.yml`: the original also has authentication, with a key file mounted from a Secret.

| Field | Meaning |
| --- | --- |
| `serviceName` | The associated **headless Service** |
| `volumeClaimTemplates` | Template of the PVCs: here `data-db-mongo-0`, `data-db-mongo-1`, `data-db-mongo-2` |
| `updateStrategy` | `RollingUpdate`: Pods updated in **reverse order**, waiting for each to be Ready. With `partition`, only those with ordinal ≥ partition. `OnDelete`: only when you delete the Pods by hand |
| `revisionHistoryLimit` | How many old revisions to keep |

### Headless Service

A normal Service has a virtual IP and **chooses a Pod for you**. But a client that must write to the primary of a database has to reach **that specific Pod**.

:::tip[Definition]
A **headless Service** has `clusterIP: None`. It has no virtual IP and no load balancing: the DNS returns **the addresses of the Pods**.
:::

```yaml
apiVersion: v1
kind: Service
metadata:
  name: mongo
spec:
  clusterIP: None
  selector:
    app.kubernetes.io/name: mongo
  ports:
  - port: 27017
    targetPort: 27017
```

Each Pod gets a **stable DNS name**:

```text
<pod-name>.<service>.<namespace>.svc.<cluster-domain>
mongo-0.mongo.default.svc.cloudlab.internal
```

| Query | Answer |
| --- | --- |
| Normal Service | One IP: the ClusterIP |
| Headless Service `mongo` | The IPs of **all** the Pods |
| `mongo-0.mongo` | The IP of **that** Pod |

The IP can change, the name cannot. The headless Service must be created **before** the StatefulSet.

:::caution[Slide 30: two different domains]
The formula on the slide ends with `svc.cluster.local`, the default of Kubernetes. The commands use `svc.cloudlab.internal`, because the lab cluster is configured with another domain. In an exam answer, `cluster.local` is the general rule.
:::

## Exercise 13: MongoDB

```bash
kubectl apply -f 00_es03_mongo-keyfile_secret.yml     # 1. Secret
kubectl apply -f 02_es03_mongo_svc.yml                # 2. headless Service
kubectl apply -f 01_es03_mongo_statefulset.yml        # 3. StatefulSet
kubectl rollout status statefulset/mongo --timeout=180s

for i in 0 1 2; do kubectl exec mongo-$i -- hostname -f; done
kubectl get pvc                                       # three Bound claims
```

The Pods are ready, but the replica set **must be initialized by hand**, once, on one member:

```js
// kubectl exec -it mongo-0 -- mongo
rs.initiate({ _id: "MainRepSet", members: [
  { _id: 0, host: "mongo-0.mongo.default.svc.cloudlab.internal:27017" },
  { _id: 1, host: "mongo-1.mongo.default.svc.cloudlab.internal:27017" },
  { _id: 2, host: "mongo-2.mongo.default.svc.cloudlab.internal:27017" }
] })
rs.status().members.map(m => ({name: m.name, state: m.stateStr}))
// one PRIMARY, two SECONDARY
```

The configuration uses **names, not IPs**: it stays valid when Pods are recreated. Then the first administrator is created on the PRIMARY, which closes the initial access without a password.

**Cleanup**: `kubectl delete -f` of the three files **does not delete the PVCs**, by default. Data are safe until you delete them explicitly:

```bash
kubectl delete pvc data-db-mongo-0 data-db-mongo-1 data-db-mongo-2
```

## Multi-Resource Applications

An application combines Deployments, Services, ConfigMaps, Secrets and PVCs. They can go in **one YAML file, separated by `---`**.

:::caution
`kubectl apply` **sends** the resources, but does not wait for the dependencies to be usable. There is no equivalent of the `depends_on` of [Compose](../05-docker-compose/): applications need **retries** and **readiness probes**.
:::

### Ex. 15 - Adminer and MariaDB

Architecture of `ex06/app.yaml`:

| Component | Objects | Notes |
| --- | --- | --- |
| **Frontend** (Adminer) | Deployment with 3 replicas + Service | Stateless |
| **Database** (MariaDB) | Deployment with 1 replica + Service + PVC | `strategy: Recreate` |
| **Configuration** | ConfigMap with the initialization SQL, Secret with the password | |

The frontend finds the database by the **name** of its Service, `mariadb`.

:::tip[Why Recreate for the database?]
With a rolling update, the new Pod would start **before** the old one ends: two MariaDB processes on the same data directory, with the risk of corrupting it. `Recreate` stops the old one first.
:::

**Proving persistence**:

```bash
kubectl apply -f ex06/app.yaml
kubectl port-forward service/adminer 18080:80     # insert a row
kubectl delete pod -l app=mariadb                 # destroy the database Pod
kubectl rollout status deployment/mariadb
# log in again: the row is still there
```

The Pod has changed, the PVC and the data have not. Changing the SQL of the ConfigMap later has **no effect**: it is run only on an empty database.

### Ex. 16 - Voting App

![](../../../../assets/cloud-computing/voting-app.png)

| Service | Role | Exposed? |
| --- | --- | --- |
| **vote** (Python) | Sends the vote to Redis | Yes |
| **redis** | Queue. **Ephemeral**: votes in the queue can be lost on restart | No |
| **worker** (.NET) | Moves votes from Redis to PostgreSQL | No |
| **db** (PostgreSQL) | Stores the results, with a **PVC** | No |
| **result** (Node.js) | Reads the database and updates the browser | Yes |

It is a small [microservices architecture](../../teoria/09-microservices/): different languages, two data technologies, asynchronous communication through a queue. A useful model for the [final project](../../progetto/).

`vote-update.yaml` only changes an **annotation of the Pod template** and the number of replicas: this is enough to trigger a rollout, even with the same image.

### End of the Lab

With `cloud-retain` storage remains after the PVC is deleted, so it must be removed deliberately:

```bash
kubectl get pvc db-data -o jsonpath='{.spec.volumeName}{"\n"}'   # write down the PV name
kubectl delete -f ex07/voting.yaml
kubectl get pv PV_NAME                                           # Released
kubectl delete pv PV_NAME                                        # does not delete the data
cloud volumes delete PV_NAME                                     # deletes the data
```

## Which Object for Which Need?

| Need | Object |
| --- | --- |
| Stateless web application | **Deployment** |
| Replicated database | **StatefulSet** + headless Service |
| Agent on every node | **DaemonSet** |
| Task that ends | **Job** |
| Periodic task | **CronJob** |
| Temporary files shared between containers | `emptyDir` |
| Data that must survive the Pod | **PVC** |
| Configuration / password | **ConfigMap** / **Secret** |

## Self-Test

**1.** What is the difference between PV, PVC and StorageClass?

<details>
<summary>Solution</summary>

The PV is the storage resource, at cluster level. The PVC is a namespaced request for storage by a user. The StorageClass describes how to create PVs on demand, through a provisioner.

</details>

**2.** What are static and dynamic provisioning?

<details>
<summary>Solution</summary>

Static: an administrator creates the PVs in advance. Dynamic: when a PVC is created, the provisioner of the StorageClass creates the PV.

</details>

**3.** Can two Pods use the same `ReadWriteOnce` volume?

<details>
<summary>Solution</summary>

Yes, if they are on the same node. The restriction is on the node, not on the Pod.

</details>

**4.** You delete a PVC. What happens to the data?

<details>
<summary>Solution</summary>

It depends on the reclaim policy of the PV. `Delete`: also the storage is deleted. `Retain`: the PV becomes Released and the data stay.

</details>

**5.** List three differences between StatefulSet and Deployment.

<details>
<summary>Solution</summary>

Stable ordinal names instead of random ones. One PVC per Pod instead of a shared one. Ordered start, stop and update instead of parallel.

</details>

**6.** Why does a StatefulSet use a headless Service?

<details>
<summary>Solution</summary>

To give each Pod its own stable DNS name. Clients and replicas must reach a specific instance, e.g. the primary, and not any one of them.

</details>

**7.** Is a password in a Secret safe?

<details>
<summary>Solution</summary>

Only partly. It is base64-encoded, not encrypted. RBAC, encryption at rest and care not to commit it to Git are needed.

</details>

**8.** You create a StatefulSet with 3 PostgreSQL Pods. Do you have a replicated database?

<details>
<summary>Solution</summary>

No. There are three independent databases, each with its own volume. Replication and leader election must be configured in the application, or by an operator.

</details>

**9.** Why does the MariaDB Deployment use `Recreate`?

<details>
<summary>Solution</summary>

To prevent two Pods from writing to the same data directory during an update.

</details>

## Glossary

- **Volume** - Storage available to the containers of a Pod.
- **PV** - Storage resource of the cluster.
- **PVC** - Request for storage.
- **StorageClass** - Type of storage with its provisioner.
- **Provisioner** - Controller that creates volumes.
- **Bound / Released** - PVC linked to a PV / PV whose PVC was deleted.
- **Reclaim policy** - What to do with the PV after the PVC is deleted.
- **CSI** - Standard interface for storage drivers.
- **Secret** - Object for sensitive data.
- **StatefulSet** - Replicas with a stable identity.
- **Ordinal** - Progressive number of the Pod.
- **Headless Service** - Service without a virtual IP.
- **volumeClaimTemplates** - Template to create one PVC per Pod.
