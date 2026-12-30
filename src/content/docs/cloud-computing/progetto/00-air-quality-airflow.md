---
title: "Our Project: Air Quality with Airflow"
description: Step-by-step guide to our Cloud Computing project - an Airflow pipeline on Kubernetes that reports the air quality of Italian cities, with code, installation, CI/CD with GitHub Actions and Argo CD, demo script, README, slides and likely questions.
sidebar:
  order: 1.5
---

:::note[How far this guide was tested]
On 30 December 2026 I ran it on a Mac with Apple Silicon: workflow, tests, image, installation with Helm, demo, installation with Argo CD and a second deployment. **Not tested**: the workflow running on GitHub itself. I tried its tests, the build and the change of tag separately, and Argo CD read from a local Git server.
:::

## The Project in One Minute

> Every morning, a workflow downloads the air quality data of Milan, Turin and Rome, processes them and prints a ranking of the most polluted cities.

```text
download [Milan] ─┐
download [Turin] ─┼─→ process ─→ report
download [Rome]  ─┘
```

The output is this, with the real data of the last week of December 2026:

```text
City         PM2.5   Days over   Worst day
Milan         60.2         7/7   2026-12-27
Turin         45.7         7/7   2026-12-26
Rome          21.1         6/7   2026-12-29
```

*Days over* counts the days above **15 µg/m³**, the WHO guideline for the daily mean of PM2.5.

**The feature to demonstrate**: the download of Rome fails. The report does not start, and Airflow retries by itself. We fix the problem and rerun **only Rome**: Milan and Turin are not downloaded again.

:::tip[Why one download for each city?]
With a single download as first step, "rerun only the failed step" would be the same as starting from scratch. With three, the audience **sees** what Airflow saves.
:::

## Airflow in Five Words

| Word | Meaning | In our project |
| --- | --- | --- |
| **DAG** | The workflow: steps and their order, without cycles | `air_quality` |
| **Task** | One step | `download`, `process`, `report` |
| **DAG run** | One execution of the whole workflow | The one of this morning |
| **XCom** | The small data that a task passes to the next one | The values downloaded |
| **Executor** | Where the tasks run | `LocalExecutor`: inside the scheduler Pod |

On Kubernetes, Airflow is made of these Pods:

| Pod | What it does |
| --- | --- |
| `airflow-api-server` | The web interface and the API |
| `airflow-scheduler` | Decides what to start and, with the `LocalExecutor`, **runs the tasks** |
| `airflow-dag-processor` | Reads the Python files of the workflows |
| `airflow-postgresql` | The database: state of every run, users, variables, XCom |

## Before You Start

1. **Register the group** on e-learning.
2. **[Write to the lecturer](../#message-to-the-lecturer)** and wait for the answer. The idea must be agreed.
3. Create a **public** repository on GitHub, called `air-quality`, with an [MIT license](../03-cicd-and-delivery/#license). Add your colleague as a collaborator.

Everywhere in this guide, replace `YOUR_USER` with the GitHub name of the owner, **in lowercase**.

## Step 1: The Tools

On a Mac:

```bash
brew install kind kubectl helm
```

| Tool | What it is for |
| --- | --- |
| **Docker** | Builds the image. On the Mac, with Colima or Docker Desktop. On Windows, Docker Desktop with WSL 2 |
| **kind** | Creates a Kubernetes cluster inside Docker. Minikube works too, but the commands to load the images are different |
| **kubectl** | Talks to the cluster |
| **helm** | Installs ready-made packages, called *charts* |

Give Docker **at least 6 GB of RAM**. In my test the cluster used about 3 GB, with Airflow and Argo CD.

Versions tested: Airflow 3.2.2, Airflow chart 1.22.0, kind 0.33.0, Helm 4.3.3, Argo CD 3.6.7.

## Step 2: The Code

The structure of the repository:

```text
air-quality/
├── .github/workflows/ci.yaml     # the pipeline
├── argocd/application.yaml       # tells Argo CD what to install
├── dags/
│   ├── air_quality.py            # the workflow
│   └── air_quality_logic.py      # the calculations
├── k8s/values.yaml               # the configuration of Airflow
├── tests/test_logic.py
├── .dockerignore
├── Dockerfile
├── LICENSE
├── pytest.ini
└── README.md
```

The calculations are **separate from Airflow**, so they can be tested in a second, without installing it.

### The Calculations

`dags/air_quality_logic.py`:

```python
"""Pure functions: no Airflow here, so they can be tested in a second."""
from collections import defaultdict

WHO_LIMIT = 15  # WHO guideline for PM2.5, daily mean, in µg/m³


def daily_means(times: list[str], values: list[float | None]) -> dict[str, float]:
    """Group hourly values by day and return the mean of each day."""
    days = defaultdict(list)
    for time, value in zip(times, values):
        if value is not None:
            days[time[:10]].append(value)
    return {day: round(sum(v) / len(v), 1) for day, v in days.items()}


def summarise(city: str, times: list[str], values: list[float | None]) -> dict:
    means = daily_means(times, values)
    if not means:
        raise ValueError(f"No data for {city}")
    return {
        "city": city,
        "mean": round(sum(means.values()) / len(means), 1),
        "worst_day": max(means, key=means.get),
        "days_over": sum(m > WHO_LIMIT for m in means.values()),
        "days": len(means),
    }


def to_table(rows: list[dict]) -> str:
    """Ranking from the most to the least polluted city, as text."""
    lines = [f"{'City':<10}{'PM2.5':>8}{'Days over':>12}   Worst day"]
    for r in sorted(rows, key=lambda r: r["mean"], reverse=True):
        over = f"{r['days_over']}/{r['days']}"
        lines.append(f"{r['city']:<10}{r['mean']:>8}{over:>12}   {r['worst_day']}")
    return "\n".join(lines)
```

### The Workflow

`dags/air_quality.py`:

```python
from datetime import datetime, timedelta

import requests
from airflow.sdk import Variable, dag, task

from air_quality_logic import summarise, to_table

API = "https://air-quality-api.open-meteo.com/v1/air-quality"
CITIES = {
    "Milan": (45.46, 9.19),
    "Turin": (45.07, 7.69),
    "Rome": (41.89, 12.48),
}


@dag(
    schedule="0 7 * * *",            # every day at 07:00 UTC
    start_date=datetime(2026, 12, 1),
    catchup=False,                   # do not run the past days
    tags=["cloud-computing"],
)
def air_quality():

    @task(
        retries=2,
        retry_delay=timedelta(seconds=10),
        map_index_template="{{ task.op_kwargs['city'] }}",   # show the city, not 0, 1, 2
    )
    def download(city: str) -> dict:
        # For the demo: the city written in this variable gets a wrong address
        broken = Variable.get("break_city", default="") == city
        latitude, longitude = CITIES[city]
        response = requests.get(API + "/wrong" * broken, timeout=20, params={
            "latitude": latitude,
            "longitude": longitude,
            "hourly": "pm2_5",
            "past_days": 7,
            "forecast_days": 0,      # only the past, no forecast
            "timezone": "Europe/Rome",
        })
        response.raise_for_status()  # an HTTP error makes the task fail
        hourly = response.json()["hourly"]
        return {"city": city, "times": hourly["time"], "values": hourly["pm2_5"]}

    @task
    def process(raw: list[dict]) -> list[dict]:
        return [summarise(r["city"], r["times"], r["values"]) for r in raw]

    @task
    def report(rows: list[dict]) -> str:
        table = to_table(rows)
        print(table)
        return table

    # expand: one download for each city, in parallel
    report(process(download.expand(city=list(CITIES))))


air_quality()
```

What to know how to explain:

| Line | Why |
| --- | --- |
| `schedule="0 7 * * *"` | The cron syntax: minute 0, hour 7, every day |
| `catchup=False` | Without it, Airflow would run all the days since `start_date` |
| `retries=2` | Two more attempts before declaring the failure: a network problem often solves itself |
| `raise_for_status()` | Without it, an error page would be treated as data |
| `.expand(city=...)` | *Dynamic task mapping*: one `download` for each city of the list |
| `report(process(...))` | Passing the result creates the **dependency** between tasks |
| `Variable.get("break_city")` | A setting that can be changed from the interface. It is our switch for the demo |

### The Tests

`tests/test_logic.py`:

```python
import pytest
from air_quality_logic import daily_means, summarise, to_table


def test_daily_means_ignores_missing_values():
    times = ["2027-01-01T00:00", "2027-01-01T01:00", "2027-01-02T00:00"]
    assert daily_means(times, [10, None, 30]) == {"2027-01-01": 10, "2027-01-02": 30}


def test_summarise_counts_days_over_the_limit():
    row = summarise("Milan", ["2027-01-01T00:00", "2027-01-02T00:00"], [10, 40])
    assert (row["mean"], row["days_over"], row["worst_day"]) == (25, 1, "2027-01-02")


def test_no_data_is_an_error():
    with pytest.raises(ValueError):
        summarise("Rome", ["2027-01-01T00:00"], [None])


def test_ranking_starts_from_the_worst():
    rows = [summarise(c, ["2027-01-01T00:00"], [v]) for c, v in [("Rome", 5), ("Milan", 50)]]
    assert to_table(rows).splitlines()[1].startswith("Milan")
```

`pytest.ini`:

```ini
[pytest]
pythonpath = dags
testpaths = tests
```

Try them. They need Python 3.10 or later:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install pytest
pytest
```

You should see `4 passed`. Add `.venv/` and `__pycache__/` to `.gitignore`.

## Step 3: The Image

`Dockerfile`:

```dockerfile
FROM apache/airflow:3.2.2
COPY dags/ /opt/airflow/dags/
```

The image is the official Airflow one, plus our workflows. `.dockerignore` keeps everything else out:

```text
*
!dags
**/__pycache__
```

```bash
docker build -t air-quality:dev .
```

The first time it downloads about 650 MB.

:::note[Why put the workflows in the image?]
The alternative is *git-sync*, a sidecar that copies them from Git. With the image, code and environment change **together**, every version has a tag, and the pipeline really has something to **build**. It is a good design choice to present.
:::

## Step 4: Airflow on the Cluster

First **by hand**, to see it working. Argo CD comes later.

### The Configuration

`k8s/values.yaml` contains only what differs from the default values of the chart:

```yaml
executor: LocalExecutor          # the tasks run inside the scheduler Pod

images:
  airflow:
    repository: ghcr.io/YOUR_USER/air-quality
    tag: initial                 # rewritten by the pipeline

# Created once by hand: otherwise the chart generates new keys at every sync
fernetKeySecretName: airflow-keys
apiSecretKeySecretName: airflow-keys
jwtSecretName: airflow-keys

# One replica of everything, and nothing we do not need
statsd:
  enabled: false
triggerer:
  enabled: false
redis:
  enabled: false

# Argo CD must recreate these two Jobs at every sync: a Job cannot be modified
createUserJob:
  useHelmHooks: false
  applyCustomEnv: false
  jobAnnotations:
    argocd.argoproj.io/hook: Sync
migrateDatabaseJob:
  useHelmHooks: false
  applyCustomEnv: false
  jobAnnotations:
    argocd.argoproj.io/hook: Sync
```

### The Installation

```bash
kind create cluster --name air-quality
kind load docker-image air-quality:dev --name air-quality
kubectl create namespace airflow
```

The keys with which Airflow encrypts its data. They are created **here**, and never end up in Git:

```bash
kubectl -n airflow create secret generic airflow-keys \
  --from-literal=fernet-key="$(openssl rand -base64 32 | tr '+/' '-_')" \
  --from-literal=api-secret-key="$(openssl rand -hex 32)" \
  --from-literal=jwt-secret="$(openssl rand -hex 64)"
```

Then Airflow:

```bash
helm repo add apache-airflow https://airflow.apache.org
helm upgrade --install airflow apache-airflow/airflow --version 1.22.0 \
  -n airflow -f k8s/values.yaml \
  --set images.airflow.repository=air-quality \
  --set images.airflow.tag=dev \
  --set createUserJob.useHelmHooks=true \
  --set migrateDatabaseJob.useHelmHooks=true
```

The last two lines are needed **only when installing by hand**: `values.yaml` is written for Argo CD.

```bash
kubectl -n airflow get pods -w
```

After a minute or two, all the Pods are `Running` and ready.

### The First Run

```bash
kubectl -n airflow port-forward svc/airflow-api-server 8080:8080
```

1. Open `http://localhost:8080`. User `admin`, password `admin`: the default of the chart, fine only on your laptop.
2. **Dags** → `air_quality` → turn on the **switch** next to the name. A first run starts immediately, the one scheduled for this morning.
3. **Trigger** starts another one.
4. When everything is green, open the `report` task and read its log: the ranking is there.

**After changing the code**, build with a **new tag** (`dev2`, `dev3`), load it into kind and repeat the `helm upgrade` with that tag.

## Step 5: The Pipeline, GitHub Actions

`.github/workflows/ci.yaml`:

```yaml
name: ci
on:
  push:
    branches: [main]
    paths: ["dags/**", "tests/**", "Dockerfile"]   # not when only the tag changes

permissions:
  contents: write        # to commit the new tag
  packages: write        # to push the image to GHCR

env:
  IMAGE: ghcr.io/YOUR_USER/air-quality             # lowercase

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Test the logic
        run: |
          pip install pytest
          pytest

      - uses: docker/setup-qemu-action@v4
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          platforms: linux/amd64,linux/arm64       # arm64 for Apple Silicon Macs
          tags: ${{ env.IMAGE }}:${{ github.sha }}

      - name: Write the new tag, so that Argo CD deploys it
        run: |
          yq -i '.images.airflow.tag = strenv(GITHUB_SHA)' k8s/values.yaml
          git config user.name "github-actions"
          git config user.email "github-actions@users.noreply.github.com"
          git commit -am "deploy: ${GITHUB_SHA::7}"
          git push
```

What happens at every `git push`:

```text
tests → image, pushed to GHCR → new tag written in k8s/values.yaml → Argo CD deploys it
```

- The tag is the **hash of the commit**: from the cluster you can always go back to the exact code.
- No infinite loop: `paths` ignores `k8s/`, and commits made with `GITHUB_TOKEN` do not start workflows.
- `yq` removes the blank lines of the file the first time. It is normal.
- After the pipeline has run, do a `git pull` before your next commit.

:::caution[After the first run]
The image on GHCR is **private**. On GitHub, open the package `air-quality` → *Package settings* → *Change visibility* → **Public**. Otherwise the cluster answers `ImagePullBackOff`.
:::

## Step 6: The Deployment, Argo CD

Argo CD runs **in the cluster** and watches Git. That is why it works on a laptop, which GitHub [could not reach](../03-cicd-and-delivery/#the-problem-with-a-local-cluster).

Remove the installation done by hand. The database volume stays, so the previous runs are not lost:

```bash
helm uninstall airflow -n airflow
```

Install Argo CD:

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/v3.6.7/manifests/install.yaml
kubectl -n argocd rollout status deployment/argocd-server
```

`argocd/application.yaml` takes the **official chart** and applies **our values**:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: airflow
  namespace: argocd
spec:
  project: default
  sources:
    - repoURL: https://airflow.apache.org       # the official chart...
      chart: airflow
      targetRevision: 1.22.0
      helm:
        releaseName: airflow
        valueFiles:
          - $repo/k8s/values.yaml               # ...with the values of our repository
    - repoURL: https://github.com/YOUR_USER/air-quality.git
      targetRevision: main
      ref: repo
  destination:
    server: https://kubernetes.default.svc
    namespace: airflow
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
      - ServerSideApply=true
```

Check that the pipeline has already replaced `tag: initial` in `values.yaml`, then:

```bash
kubectl apply -f argocd/application.yaml
kubectl -n argocd get application airflow -w
```

In my test it took about a minute to reach `Synced` and `Healthy`. **From now on, `helm` is no longer needed**: you change Git, and the cluster follows.

To open the Argo CD interface at `https://localhost:8081` (user `admin`; the browser complains about the certificate, which is self-signed):

```bash
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d; echo
kubectl -n argocd port-forward svc/argocd-server 8081:443
```

:::tip[Two problems I met, useful for the discussion]
The document asks you to discuss a difficulty. These two are real:

1. **A Job cannot be modified.** The chart creates the database tables and the user with two Jobs. When the image changes, Kubernetes refuses to update them: `field is immutable`, and the deployment stops. The `argocd.argoproj.io/hook: Sync` annotation makes Argo CD **delete and recreate** them every time.
2. **Keys that change by themselves.** If the keys are not given, the chart generates random ones every time it is processed. Argo CD would always see a difference from Git, and Airflow could no longer read the variables encrypted with the old key. That is why we create the Secret ourselves.

Reproduce them, so that you can really talk about them.
:::

## The Demo

About 5 minutes. **Before**: cluster running, one green run already done, the two `port-forward` commands open.

| # | What you do | What you say |
| --- | --- | --- |
| 1 | Show the graph and a green run, then the report in the log | "Every morning three downloads, one calculation, one report" |
| 2 | **Admin → Variables → Add Variable**: key `break_city`, value `Rome` | "We simulate a wrong address for Rome only" |
| 3 | **Trigger**. Rome becomes *Up For Retry* | "Airflow tries again by itself, twice" |
| 4 | After about 25 seconds: Rome *Failed*, `process` and `report` *Upstream Failed* | "The report does not start: better no report than a wrong one" |
| 5 | Open the log of Rome: `404` | "The error can be found immediately, in the right step" |
| 6 | Edit the variable: delete the value `Rome` or write `none` | "We fix the cause" |
| 7 | In the run, the **Clear Dag Run** button (the circular arrow) → **Clear only failed tasks** → **Confirm** | "We rerun only what is missing" |
| 8 | Everything is green. Rome has **Try Number 4**, Milan and Turin still **1** | "Milan and Turin were not downloaded again" |

At step 4 the run looks like this:

![Failed run in Airflow: the download of Rome is failed, process and report are upstream failed, Turin and Milan are success](../../../../assets/cloud-computing/airflow-rome-failed.jpg)

At step 7 Airflow lists exactly what it is about to repeat, and the cities that worked are not there:

![Clear Dag Run window with the option Clear only failed tasks: only download, process and report are affected](../../../../assets/cloud-computing/airflow-clear-failed.jpg)

**Then the CI/CD**: add a city to `CITIES`, for example `"Naples": (40.85, 14.27)`, and `git push`. While the pipeline runs, show the slides. At the end press **Refresh** in Argo CD: a new version, with a fourth download.

:::caution[Before the presentation]
- The demo needs the **Internet**: data and images. Try the network of the room, or use your phone.
- After a deployment the `port-forward` **stops**: open it again.
- Record a **video** of the complete demo as a backup.
:::

## The README

To copy and complete:

````markdown
# Air Quality with Airflow

A daily Airflow workflow on Kubernetes that compares PM2.5 pollution in Italian
cities. It shows how Airflow recovers from a failed step without repeating the others.

## Architecture
(diagram: GitHub → Actions → GHCR → Argo CD → Airflow on Kubernetes)

## Requirements
Docker with 6 GB of RAM, kind, kubectl. Tested with: (versions)

## Installation
1. `kind create cluster --name air-quality`
2. Namespace and keys: (commands of Step 4)
3. Argo CD: (commands of Step 6)
4. `kubectl apply -f argocd/application.yaml`

## Try the feature
1. Set the variable `break_city` to `Rome` and trigger the workflow.
2. Rome fails, `process` and `report` do not start.
3. Empty the variable, then *Clear only failed tasks*.
4. Rome is at the fourth attempt, the other cities at the first.

## CI/CD
Every push to `main`: tests, image, new tag in `k8s/values.yaml`, deployment by Argo CD.

## Design choices
LocalExecutor, workflows in the image, one task per city.

## Data
[Open-Meteo](https://open-meteo.com/) (CC BY 4.0). They are estimates of a model,
not measurements of the monitoring stations.

## Cleanup
`kind delete cluster --name air-quality`

## Authors and license
(names) - MIT
````

Your colleague should follow it **from scratch**, without this guide. If they get stuck, the README is missing something.

## The Slides

Seven are enough:

1. **Title**, names, link to the repository
2. **Problem**: a script in cron that fails halfway. Nobody notices, and everything has to be repeated
3. **Why Airflow**: order, retries, state of each step, history. Alternatives: cron, Kubernetes CronJob, Argo Workflows
4. **Architecture**: the diagram with GitHub, Argo CD and the four Pods
5. **How it works**: the three downloads, `process`, `report`
6. **Difficulty met**: the Job that cannot be modified
7. **Limits**: see below

## Likely Questions

| Question | Answer |
| --- | --- |
| Why not a Kubernetes **CronJob**? | It starts a container on a schedule, but it does not know the steps: it repeats everything, and there is no view of the single tasks |
| Why the `LocalExecutor`? | The tasks are few and light. Fewer Pods, fast start. The limit: they all share the resources of the scheduler Pod |
| And with many heavy tasks? | `KubernetesExecutor`: one Pod per task, isolated and scalable, but slower to start |
| How do the data pass between tasks? | With **XCom**, saved in PostgreSQL. Good for a few KB. For large files, object storage, passing only the path |
| What happens if the scheduler Pod dies? | The StatefulSet recreates it. The state is in the database, so the finished tasks are not lost |
| And if PostgreSQL dies? | It restarts with the same volume. In production you would use an external, replicated database |
| Can a task be repeated without damage? | Yes: `download` only reads, and `process` and `report` depend only on their input. One limit: the 7 days are counted from **now**, so repeating it tomorrow would give a different week. To avoid it, use the date of the run |
| Continuous delivery or deployment? | **Deployment**: every push that passes the tests reaches the cluster, without approval |
| How do you go back to a previous version? | `git revert` of the commit that changed the tag: Argo CD does the rest |
| Is `admin/admin` safe? | No. It is acceptable only on a local cluster. In production, a Secret and a real login system |

**Honest limits**: a single node, a database without backups, a report that is only in the log. With more time: publish the report as a page, send an alert on failure, use the `KubernetesExecutor`.

## Troubleshooting

| What you see | Cause and solution |
| --- | --- |
| Pods in `Init` or some restarts in the first minute | They are waiting for the database. Normal |
| The login does not work right after the installation | The user has not been created yet: wait for the `airflow-create-user` Job |
| `field is immutable` with `helm upgrade` | The two `--set ...useHelmHooks=true` are missing |
| `ImagePullBackOff` | Private package on GHCR, wrong tag, or `YOUR_USER` not replaced. By hand: image not loaded into kind |
| `exec format error` | Image built for another processor: check `platforms` in the pipeline |
| The workflow does not appear | Error in the Python file: `kubectl -n airflow exec deploy/airflow-dag-processor -c dag-processor -- airflow dags list-import-errors` |
| The old code is still running | Same tag used twice: always use a new one |
| Argo CD does not notice the commit | It checks about every 3 minutes: press **Refresh** |
| `CreateContainerConfigError` | The `airflow-keys` Secret is missing |

To start over from zero: `kind delete cluster --name air-quality`, then again from [Step 4](#step-4-airflow-on-the-cluster).

## Checklist

- [ ] Group registered and idea approved by the lecturer
- [ ] Public repository with a license, commits from **both** accounts
- [ ] `YOUR_USER` replaced everywhere
- [ ] Tests green, on the laptop and on GitHub
- [ ] Image public on GHCR
- [ ] Argo CD: `Synced` and `Healthy`
- [ ] A `git push` reaches the cluster without touching anything
- [ ] Demo tried in full at least twice, video recorded
- [ ] README tried by the other person on a clean cluster
- [ ] No password or key in the repository
- [ ] **Both** can explain every line
- [ ] Link submitted on e-learning by **1 February 2027**

## Sources

[Airflow documentation](https://airflow.apache.org/docs/apache-airflow/stable/) · [Airflow Helm chart](https://airflow.apache.org/docs/helm-chart/stable/) · [Dynamic task mapping](https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/dynamic-task-mapping.html) · [Argo CD](https://argo-cd.readthedocs.io/en/stable/) · [kind](https://kind.sigs.k8s.io/) · [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
