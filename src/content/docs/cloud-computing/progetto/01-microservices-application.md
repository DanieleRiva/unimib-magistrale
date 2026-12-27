---
title: Proposal 1 - Microservices Application
description: Requirements of the cloud-native microservices project explained one by one, example architecture, Dockerfile, Kubernetes manifests, patterns and checklist.
sidebar:
  order: 2
---

:::note[Source]
The requirements come from the PDF *Cloud-Native Microservices Application Project Requirements*. The example application, the code and the advice are **mine**: they are not part of the document.
:::

**Goal**: design and implement a **cloud-native microservices application**, with a purpose of your choice.

## Requirements

### Architecture

| Requirement | What it means in practice |
| --- | --- |
| **At least 3 REST microservices**, or at least **2 microservices + 1 FaaS** | Three separate services, each with its own repository folder, image and Deployment. With FaaS you need a platform such as **Knative** or OpenFunction |
| REST is not mandatory | **GraphQL or gRPC** are encouraged |
| **At least 1 external API** | Weather, RSS, exchange rates, maps. Prefer one **without a key** |
| **2 different database technologies** | They **do not count as microservices**. E.g. PostgreSQL **and** MongoDB. Two PostgreSQL databases are one technology |
| **At least 1 recognized microservices pattern** | From the [microservices.io](https://microservices.io/patterns/index.html) catalog, see [Microservices Patterns](../../teoria/10-microservices-patterns/) |

### Cloud-Native Practices

| Requirement | What it means in practice |
| --- | --- |
| **A Dockerfile for each microservice** | Databases can use ready-made images |
| **Kubernetes with YAML manifests** | Deployment, Service, ConfigMap, Secret, PVC |
| **Multi-container Pod patterns** *where applicable* | [Init container, sidecar, ambassador, adapter](../../laboratorio/10-kubernetes-patterns-ingress/#container-patterns) |
| **Prefer native Kubernetes solutions** | Service discovery with **Services and DNS**, not with Eureka. Configuration with **ConfigMap**, not a config server |
| **Resource limits** for at least one component | [`requests` and `limits`](../../laboratorio/07-kubernetes-deployments/#requests-and-limits). Set them on all of them |
| **Deploy and operate on Kubernetes** | Minikube, Amazon EKS or other |

### Delivery

- **CI/CD** with GitHub Actions, GitLab CI or Argo, for **build and deployment**: see [CI/CD](../03-cicd-and-delivery/).
- Git repository with an **open-source license** (MIT, Apache 2.0).
- **Slides** that show **how each requirement is met**.
- **Demo** of the **deployment process** and of the **interaction** with the application.

### Optional Extras

- A **user interface** as an additional service.
- **Helm, Knative, Kustomize or Tanka**.
- **Collaboration between teams** for a bigger system. In this case the essential requirements **double**: 6 services, 4 databases, 2 documented patterns.

## An Example: Trip Planner

An idea that satisfies all the requirements with little code. Use it as a model, not to copy.

```text
                    Ingress  (single entry point)
                       │
      ┌────────────────┼─────────────────┐
      ▼                ▼                 ▼
 trip-service    weather-service    journal-service
 (trips, dates)  (forecasts)        (notes, photos)
      │                │                 │
      ▼                ▼                 ▼
 PostgreSQL      Open-Meteo API       MongoDB
                 (external)
```

| Service | API | Data |
| --- | --- | --- |
| **trip-service** | `GET/POST /trips`, `GET /trips/{id}` | **PostgreSQL**: structured data with relations |
| **weather-service** | `GET /weather?lat=..&lon=..` | None: calls the **external API** |
| **journal-service** | `GET/POST /journals/{tripId}` | **MongoDB**: free-form documents |

`GET /trips/{id}` on `trip-service` calls `weather-service` to add the forecast.

**How it meets the requirements**:

| Requirement | Solution |
| --- | --- |
| 3 microservices | trip, weather, journal |
| External API | Open-Meteo |
| 2 databases | PostgreSQL, MongoDB |
| Pattern | **Database per service** + **circuit breaker** (weather) + single entry point with Ingress |
| Multi-container Pod | **Init container** that waits for the database |
| Service discovery | Kubernetes DNS: `http://weather-service` |
| Limits | On all the containers |

:::tip[Choose a pattern that you can show]
*Database per service* is easy, but there is not much to see. The **circuit breaker** makes a good demo: block the external API, show that the trip page **still answers** at once with a "forecast not available", then restore it. The other patterns that can be demonstrated well are the **saga** (cancel an order and show the compensation) and **CQRS**.
:::

**Other ideas**: a book library with data from Open Library, an expense tracker with exchange rates, a news aggregator from RSS feeds with a summary function (FaaS), a smart home simulator linked to the [Web of Things](../../teoria/14-web-of-things/).

## Building It Step by Step

### 1. Repository

```text
trip-planner/
├── README.md
├── LICENSE
├── services/
│   ├── trip-service/        (code, tests, Dockerfile)
│   ├── weather-service/
│   └── journal-service/
├── k8s/
│   ├── kustomization.yaml
│   ├── trip-service.yaml
│   ├── weather-service.yaml
│   ├── journal-service.yaml
│   ├── postgres.yaml
│   ├── mongo.yaml
│   └── ingress.yaml
├── compose.yaml             (local development)
└── .github/workflows/ci.yaml
```

:::note[One repository or one per service?]
In theory, each microservice has its own repository. For a small project, a **single repository** (*monorepo*) is easier to deliver and to present. Keep the services independent anyway: **no shared code**, no service that reads another's database. Be ready to justify the choice.
:::

### 2. First Service and Dockerfile

Start with **one endpoint**, plus `/health`, needed for the probes.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --uid 10001 app
USER 10001
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Dependencies are copied **before** the code to use the cache, and the process **does not run as root**: two choices to mention in the discussion. See [Dockerfile and Build](../../laboratorio/03-dockerfile-e-build/).

### 3. Compose for Development

Before moving to Kubernetes, make everything work with [Compose](../../laboratorio/05-docker-compose/). It is faster to debug, and problems with the code stay separate from problems with the cluster.

### 4. Kubernetes Manifests

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: trip-service
spec:
  replicas: 2
  selector:
    matchLabels:
      app: trip-service
  template:
    metadata:
      labels:
        app: trip-service
    spec:
      initContainers:                       # multi-container pattern
        - name: wait-for-postgres
          image: busybox:1.37.0
          command: ["sh", "-c", "until nc -z postgres 5432; do echo waiting; sleep 2; done"]
      containers:
        - name: trip-service
          image: trip-service               # replaced by Kustomize
          ports:
            - containerPort: 8000
          env:
            - name: WEATHER_URL
              value: http://weather-service # native service discovery
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: trip-db
                  key: url
          resources:                        # required on at least one component
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /health, port: 8000 }
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: trip-service
spec:
  selector:
    app: trip-service
  ports:
    - port: 80
      targetPort: 8000
```

For the databases: a **StatefulSet** with one replica and a PVC, plus a Service. See [Storage and StatefulSets](../../laboratorio/08-kubernetes-storage-statefulset/).

:::caution[Ingress in minikube-cloud-lab]
There, the Services behind an Ingress must be **`NodePort`**, and `rewrite-target` is ignored. So the path arrives **unchanged**: the service itself must answer on `/trips`, not on `/`. On plain Minikube with ingress-nginx, `ClusterIP` is fine.
:::

### 5. Secrets

**Never commit passwords.** Create them on the cluster:

```bash
kubectl create secret generic trip-db --from-literal=url='postgresql://trip:CHANGE_ME@postgres/trips'
```

In the repository, put only a `secret.example.yaml` with fake values, and explain it in the README.

### 6. The Pattern

A minimal circuit breaker around the external call:

```python
import time
import httpx

FAILURE_THRESHOLD = 3
RESET_TIMEOUT = 30          # seconds

failures = 0
opened_at = None            # None = circuit closed

async def get_forecast(lat, lon):
    global failures, opened_at
    if opened_at and time.monotonic() - opened_at < RESET_TIMEOUT:
        return {"available": False, "reason": "circuit open"}       # fail fast
    try:
        async with httpx.AsyncClient(timeout=2) as client:          # always a timeout
            r = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={"latitude": lat, "longitude": lon, "current": "temperature_2m"},
            )
            r.raise_for_status()
        failures, opened_at = 0, None                               # success: close
        return {"available": True, **r.json()["current"]}
    except httpx.HTTPError:
        failures += 1
        if failures >= FAILURE_THRESHOLD:
            opened_at = time.monotonic()                            # open
        return {"available": False, "reason": "upstream error"}     # fallback
```

After 30 seconds a new request is let through (*half-open*): if it succeeds the circuit closes, otherwise it opens again. In a real project a library would be better, but being able to explain these 20 lines is worth a lot in the discussion.

:::note[A question you might get]
"With 2 replicas, is the circuit shared?" No: each Pod has its own state, so one can be open and the other closed. It is usually acceptable. Otherwise the state goes in Redis, or in a service mesh.
:::

### 7. Pipeline, README, Slides

They are the same for both proposals: [CI/CD and Delivery](../03-cicd-and-delivery/).

## Final Checklist

- [ ] 3 microservices (or 2 + FaaS), each with its own Dockerfile
- [ ] Each service has **its own** database, or none
- [ ] 2 **different** database technologies
- [ ] External API, with timeout and error handling
- [ ] At least one pattern, **documented** in the README with the reason for the choice
- [ ] Kubernetes manifests, with Services for discovery
- [ ] At least one multi-container Pod
- [ ] Requests and limits, readiness probes
- [ ] PVC for the databases: delete the Pod and check that the data are still there
- [ ] CI/CD that builds **and deploys**
- [ ] Open-source license, no secret in the Git history
- [ ] A slide with the table *requirement → solution*
- [ ] Demo tried on a clean cluster

## Common Mistakes

- **Distributed monolith**: services so tightly coupled that they must be released together, or that share a database.
- **`localhost` between services**: inside a Pod it means the Pod itself. Use the name of the Service.
- **`latest` tag**: Kubernetes does not notice that the image has changed. Use the commit hash.
- **Too many features**: requirements are about **architecture**, not about the number of screens.
