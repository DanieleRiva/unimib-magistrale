---
title: Proposal 2 - Kubernetes Technology
description: Requirements for the project on a Kubernetes-related technology, ideas compared by difficulty and demo, worked examples with Knative, Airflow and KEDA, and checklist.
sidebar:
  order: 3
---

:::note[Source]
The requirements come from the PDF *Exploring a Kubernetes Technology*, 2026-27. Knative and Airflow are ideas from the document, together with Helm, Kustomize and the extension of a lab exercise. The other ideas, the code and the advice are **mine**.
:::

:::tip[Our choice: Airflow]
This page explains the requirements and compares the ideas. The project we are doing has its own step-by-step guide: **[Our Project: Air Quality with Airflow](../00-air-quality-airflow/)**.
:::

**Goal**: explore a **Kubernetes-related technology** by building a **small application** that uses it, and **demonstrate one of its features**.

## Requirements

| Requirement | What it means in practice |
| --- | --- |
| **Proposal agreed with the instructor** | **Before starting**: discuss the idea and agree on **what you will demonstrate** |
| **Small application** | It must use the technology and make the feature **observable** during the demo |
| **Kubernetes** | The application is deployed on a cluster |
| **CI/CD** | A pipeline that **builds and deploys** the application |
| **Git repository** | Code **and** configuration, open-source license |
| **README** | Short instructions, so that **another student** can install the application and try the feature |
| **Few slides** | The **problem** and **why you chose** the technology |
| **Demo** | The application running and the feature in action |
| **Discussion** | Be ready to talk about a **design choice** or a **difficulty** you met |

The key word is **observable**. It is not enough for the tool to be installed: the audience must *see* something happen because of it.

## Choosing the Technology

**Ideas from the document:**

| Technology | What it does | What to show | Difficulty |
| --- | --- | --- | --- |
| **Knative** | Serverless on Kubernetes | An idle function has **no Pods**. A request arrives, and a Pod appears | Medium |
| **Airflow** | Orchestrates workflows (DAGs) | Download → process → report. The download **fails**, and you rerun **only that step** | Medium-high: heavy to install |
| **Helm** | Package manager | The same chart installed as *dev* and *prod*, upgrade and rollback | Low |
| **Kustomize** | Variants of manifests without templates | One base, two overlays | Low |
| **Lab exercise** | Extends one done in class | E.g. Voting App + autoscaling | Low-medium |

**Other possible technologies:**

| Technology | What it does | What to show | Difficulty |
| --- | --- | --- | --- |
| **KEDA** | Scaling on events | Messages in a queue: workers go **0 → N → 0** | Low-medium: already seen in the lab |
| **Argo CD** | GitOps: the cluster follows Git | You change a file in Git and the cluster updates. You delete something by hand and it **comes back** | Medium |
| **Argo Rollouts** | Canary and blue/green | A faulty version receives 20% of the traffic and is **rolled back automatically** | Medium |
| **Linkerd / Istio** | Service mesh | mTLS, retries, traffic split **without touching the code** | High |
| **Prometheus + Grafana** | Monitoring | Load arrives, the graph rises, an alert is triggered | Medium |
| **CloudNativePG** | PostgreSQL operator | You kill the primary and a replica **takes its place** | Medium |

:::tip[Three questions to choose]
1. **Can the effect be seen in less than 2 minutes?** If not, the demo will be boring.
2. **Does it solve a problem that you can explain in one sentence?** "Without KEDA, the workers stay on even with an empty queue."
3. **Can it be installed on your laptop?** Try it **before** proposing it.
:::

**The fastest alternatives to Airflow** are **KEDA with a queue** and **Knative**. Both have a very clear visual effect (Pods that appear and disappear), are linked to what was done in class ([autoscaling](../../laboratorio/09-kubernetes-autoscaling-operators/#keda), [serverless](../../teoria/07-serverless/)) and leave time for the pipeline. *Helm* and *Kustomize* alone are easy but show little: they work better as an **addition**.

## Example A: KEDA and a Queue

**Problem**: a service generates PDF reports. There are many requests at certain moments, none for hours. Fixed workers are either too many or too few, and the HPA on CPU reacts late and never goes to zero.

```text
browser → api (Deployment) → RabbitMQ → worker (0..10 Pods) → result
                                 ▲            ▲
                                 └── KEDA ────┘  reads the queue length, scales
```

**Application**: an `api` with one page and one endpoint that puts N messages in the queue, and a `worker` that takes one, simulates 5 seconds of work and confirms it (*ack*).

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: rabbitmq-conn
stringData:                 # example only: do not commit real credentials
  host: amqp://user:CHANGE_ME@rabbitmq.default.svc:5672/
---
apiVersion: keda.sh/v1alpha1
kind: TriggerAuthentication
metadata:
  name: rabbitmq-auth
spec:
  secretTargetRef:
    - parameter: host
      name: rabbitmq-conn
      key: host
---
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: worker
spec:
  scaleTargetRef:
    name: worker            # the Deployment
  minReplicaCount: 0
  maxReplicaCount: 10
  pollingInterval: 5
  cooldownPeriod: 30
  triggers:
    - type: rabbitmq
      metadata:
        queueName: jobs
        mode: QueueLength
        value: "5"          # one Pod for every 5 messages
      authenticationRef:
        name: rabbitmq-auth
```

**Demo**:

1. `kubectl get pods -w` in one terminal: **no worker**.
2. From the page, send 50 jobs.
3. The workers appear: 1, then up to 10 (50 / 5).
4. The queue empties. After about 30 seconds the workers are back to **zero**.
5. Comparison: the same with the HPA alone, which stays at 1 replica.

**Points for the discussion**:

- *Who decides 0 → 1 and who 1 → 10?* KEDA the first, the HPA it creates the second.
- *What happens to a job if its Pod is removed halfway?* Without ack, RabbitMQ redelivers it: the worker must be **idempotent**, and handle `SIGTERM`.
- *Why 5 messages per Pod?* It depends on the processing time and on the acceptable waiting time.

## Example B: Knative

**Problem**: a rarely used function keeps a Pod always on, wasting resources.

```yaml
apiVersion: serving.knative.dev/v1
kind: Service                         # not the ordinary Kubernetes Service
metadata:
  name: thumbnail
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/min-scale: "0"
        autoscaling.knative.dev/max-scale: "5"
        autoscaling.knative.dev/target: "10"   # concurrent requests per Pod
    spec:
      containers:
        - image: ghcr.io/YOUR_USER/thumbnail:TAG
          ports:
            - containerPort: 8080
```

This single object creates everything: Deployment, route, revisions, autoscaling.

**Demo**:

1. No Pod: the function has been idle for more than a minute.
2. Send a request, measuring the time: the Pod appears and the first answer is slow, the **cold start**.
3. A second request: fast, because the Pod is already on.
4. Many requests in parallel: more Pods.
5. Wait: back to zero.

**What to measure**: the cold start with a heavy image and with a light one. It is an original result, to put in a slide.

**Points for the discussion**: who receives the request when there are no Pods (the **activator**, which holds it while the Pod starts); differences from AWS Lambda; when it is not worth it (constant traffic, strict latency).

## Example C: Airflow

This is the general idea. The version we are building is in the [complete guide](../00-air-quality-airflow/).

**Problem**: a pipeline of several steps with a script in cron. If the third step fails, everything has to be restarted, and nobody notices.

```python
from datetime import datetime, timedelta
from airflow.sdk import dag, task

@dag(schedule=None, start_date=datetime(2027, 1, 1), catchup=False)
def dataset_report():

    @task(retries=2, retry_delay=timedelta(seconds=20))
    def download() -> str: ...

    @task
    def process(path: str) -> str: ...

    @task
    def report(path: str) -> None: ...

    report(process(download()))

dataset_report()
```

**Demo**: a wrong URL makes `download` fail. The interface shows the red task, the retries and the following tasks blocked. Fix the URL, press *Clear* on **that task only**, and the flow resumes from there.

**Points for the discussion**: how data pass between tasks (with the `KubernetesExecutor` each task runs in a different Pod, so a **local file is not enough**: small data go through **XCom**, large data need a shared volume or object storage); the link with [DataOps](../../teoria/12-dataops-mlops/#dataops).

:::caution
Airflow needs a database, a scheduler and a web server: several GB of RAM. Try it on your laptop first. The snippet uses the syntax of **Airflow 3**. In version 2 the import is `from airflow.decorators import dag, task`.
:::

## Working Method

1. **Install the technology and follow its official tutorial**, without your application. One evening. If it does not work, change idea at once.
2. **Write to the lecturer** with technology, application and feature: see the [message](../#message-to-the-lecturer).
3. **Smallest possible application** that shows the feature.
4. **Manifests** in the repository, including the installation of the technology with a **fixed version**.
5. **[CI/CD pipeline](../03-cicd-and-delivery/)**.
6. **Comparison** with and without the technology: it is the best slide of the presentation.
7. **Write down the difficulties** as you meet them, with the solution. The discussion explicitly asks for one.

## Final Checklist

- [ ] Idea approved by the lecturer, with the feature to demonstrate
- [ ] Group registered on e-learning
- [ ] Application on Kubernetes that uses the technology
- [ ] The feature is **visible** in the demo
- [ ] CI/CD pipeline that builds **and deploys**
- [ ] README tried by someone else, **from scratch**
- [ ] Open-source license, no secrets in the repository
- [ ] Few slides: problem, why this technology, how it works, result
- [ ] A design choice and a difficulty ready to be discussed
- [ ] **Both** members can explain every file
- [ ] Repository link submitted on e-learning by 1 February 2027
