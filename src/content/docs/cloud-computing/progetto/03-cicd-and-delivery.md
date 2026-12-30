---
title: CI/CD, README and Presentation
description: How to build a CI/CD pipeline for a local Kubernetes cluster with GitHub Actions and Argo CD, alternatives with GitLab and SSH, README, license, slides, demo and likely questions.
sidebar:
  order: 4
---

:::note[Source]
Both proposals require a CI/CD pipeline that **builds and deploys**, a repository with an open-source license, slides and a demo. How to do it is up to you: this page is a **suggested method**. The theory is on the [DevOps](../../teoria/11-devops/) page.
:::

:::tip[For our project]
This page explains the method in general. The files ready for Airflow are in [Our Project](../00-air-quality-airflow/#step-5-the-pipeline-github-actions).
:::

## The Problem with a Local Cluster

Building images in a pipeline is easy. **Deploying** is less so: the GitHub servers **cannot reach a cluster on your laptop**. There are three ways out:

| | How it works | Pros | Cons |
| --- | --- | --- | --- |
| **GitOps with Argo CD** (*pull*) | Argo CD runs **in the cluster**, watches Git and applies the changes | No open ports, no credentials outside, great demo | One more tool to install |
| **Self-hosted runner** (*push*) | The pipeline runs on **your computer**, which can use `kubectl` | Simple | The computer must be on. **Not on public repositories** |
| **VM with SSH** (*push*) | The pipeline connects to a server via SSH and runs `kubectl apply` | It is the method of the guides on e-learning | It needs a VM reachable from the Internet |

:::tip[Recommended: GitHub Actions + Argo CD]
GitHub Actions does the **CI** (test, build, image), Argo CD does the **CD**. It works with any cluster, even without a public IP, and the demo is effective: *git push*, and the application updates by itself.
:::

:::danger[Self-hosted runner and public repositories]
Anyone can open a pull request on a public repository and, if the workflow runs it, **execute code on your computer**. Use it only with a private repository.
:::

## The Complete Flow

```text
git push → GitHub Actions: test → build → push image to GHCR
                                    │
                                    └→ writes the new tag in k8s/kustomization.yaml
                                                    │
                          Argo CD (in the cluster) sees the commit → applies it → rolling update
```

### 1. Kustomize for the Image Tag

`k8s/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - api.yaml
  - worker.yaml
  - rabbitmq.yaml
  - scaledobject.yaml
images:
  - name: api                          # name used in the manifests
    newName: ghcr.io/YOUR_USER/api
    newTag: initial
```

The manifests just say `image: api`, and Kustomize replaces the name and tag.

### 2. The Pipeline

`.github/workflows/ci.yaml`:

```yaml
name: ci
on:
  push:
    branches: [main]
    paths: ["services/**"]             # not when only the manifests change

permissions:
  contents: write                      # to commit the new tag
  packages: write                      # to push to GHCR

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Test
        run: |
          pip install -r services/api/requirements.txt pytest
          pytest services/api

      - uses: docker/setup-qemu-action@v4
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - uses: docker/build-push-action@v7
        with:
          context: services/api
          push: true
          platforms: linux/amd64,linux/arm64
          tags: ghcr.io/YOUR_USER/api:${{ github.sha }}

      - name: Update the manifests
        run: |
          cd k8s
          kustomize edit set image api=ghcr.io/YOUR_USER/api:${{ github.sha }}
          git config user.name "github-actions"
          git config user.email "github-actions@users.noreply.github.com"
          git commit -am "deploy: api ${{ github.sha }}"
          git push
```

| Detail | Why |
| --- | --- |
| **Tag = commit hash** | Each image is unique and can be traced. With `latest`, Kubernetes would see no change |
| **`platforms`** | GitHub uses amd64 processors, **Macs with Apple Silicon use arm64**. Without both, the Pod fails with `exec format error` |
| **`GITHUB_TOKEN`** | Created automatically: no password to manage |
| **No infinite loop** | Commits made with `GITHUB_TOKEN` do not trigger other workflows |

With several services, use a `matrix` for the build and a single final job that updates all the tags. Check the current versions of the actions when you write the file.

:::caution[GHCR images are private at first]
The first time, the cluster fails with `ImagePullBackOff`. Make the package **public** in its GitHub settings, or create an `imagePullSecret`. The user name in the image must be **lowercase**.
:::

### 3. Argo CD

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl -n argocd rollout status deployment/argocd-server
```

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: project
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR_USER/YOUR_REPO.git
    targetRevision: main
    path: k8s
  destination:
    server: https://kubernetes.default.svc
    namespace: project
  syncPolicy:
    automated:
      prune: true        # deletes what disappears from Git
      selfHeal: true     # undoes manual changes
    syncOptions:
      - CreateNamespace=true
```

By default Argo CD checks Git about every **3 minutes**. In the demo, press **Refresh** to avoid waiting.

It is an [operator](../../laboratorio/09-kubernetes-autoscaling-operators/#operators): `Application` is a custom resource, and the controller reconciles the cluster with Git.

:::caution[Argo CD with an autoscaler]
If a Deployment is scaled by an HPA or by KEDA, **do not write `replicas` in its manifest**. Otherwise Argo CD sees a difference from Git and, with `selfHeal`, brings the number back to the original value while the autoscaler changes it again.
:::

:::note[Is it continuous delivery or continuous deployment?]
With `automated` it is **continuous deployment**: every push that passes the tests reaches the cluster. Without it, someone must press *Sync*, and it becomes **continuous delivery**. A likely question in the discussion.
:::

### Alternative: GitLab CI and SSH

The two guides linked on e-learning explain how to use **SSH keys with GitLab CI/CD** and how to deploy to a server. In short:

1. Create a pair of keys **only for the pipeline**.
2. Put the private one in a **protected** GitLab CI/CD variable of type *File*, and the public one in `~/.ssh/authorized_keys` on the VM.
3. Save the fingerprint of the server in `known_hosts`. Do not disable the check.

```yaml
stages: [build, deploy]

build:
  stage: build
  image: docker:28
  services: ["docker:28-dind"]
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" services/api
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"

deploy:
  stage: deploy
  image: alpine:3.22
  before_script:
    - apk add --no-cache openssh-client
    - chmod 400 "$SSH_PRIVATE_KEY"
    - mkdir -p ~/.ssh && cp "$SSH_KNOWN_HOSTS" ~/.ssh/known_hosts
  script:
    - ssh -i "$SSH_PRIVATE_KEY" "$DEPLOY_USER@$DEPLOY_HOST"
      "kubectl set image deployment/api api=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
```

## Repository

### README

The document of Proposal 2 sets the criterion: **another student** must be able to install the application and try the feature.

```markdown
# Project name
One sentence: which problem it solves and which technology it explores.

## Architecture
Diagram + table of the services.

## Requirements
Docker, kubectl, Minikube (versions tested).

## Installation
Numbered commands, to copy and paste.

## Try the feature
What to do and what you should see.

## CI/CD
How the pipeline works.

## Design choices
Why this pattern, this database, this technology.

## Cleanup
Commands to delete everything.

## Authors and license
```

**Test it seriously**: delete the cluster, clone the repository into a new folder and follow *only* the README.

### License

| License | In short |
| --- | --- |
| **MIT** | Very short and permissive |
| **Apache 2.0** | Permissive, plus an explicit grant of patents |

Both are mentioned in the document of Proposal 1. On GitHub: *Add file* → name it `LICENSE` → *Choose a license template*.

:::caution[Without a license it is not open source]
A public repository without a `LICENSE` file is visible, but nobody has the right to use the code.
:::

### Secrets

If a password ends up in a commit, deleting it in the next one **is not enough**: it stays in the history. Change it immediately. Add `.env` to `.gitignore` from the first commit.

## Slides

Few. A possible structure, about 10 minutes plus the demo (the documents do not state a duration: ask):

| # | Slide | Content |
| --- | --- | --- |
| 1 | Title | Name, members, link to the repository |
| 2 | **Problem** | A concrete situation, without technical terms |
| 3 | **Why this technology** | Alternatives considered, reasons for the choice |
| 4 | Architecture | **One** clear diagram |
| 5 | How it works | The feature, or the pattern |
| 6 | Kubernetes and CI/CD | Objects used, flow of the pipeline |
| 7 | **Requirements** | Table *requirement → where* (essential for Proposal 1) |
| 8 | **Difficulty met** | Problem, cause, solution |
| 9 | Limits and future work | What you would do with more time |

## Demo

:::tip[A script for 5 minutes]
1. The cluster is ready, the application is running: `kubectl get all`.
2. Normal use of the application.
3. **The feature**, with a terminal always showing `kubectl get pods -w`.
4. A small change to the code, `git push`: the pipeline starts.
5. While it runs, explain the architecture.
6. The new version is online.
:::

**Before the presentation**:

- Rehearse it **at least twice in full**, from a clean cluster.
- **Download the images in advance**: the university Wi-Fi may be slow.
- Record a **video** of the demo, in case something does not work.
- Large fonts in the terminal. Commands in a file, to copy.
- Decide who speaks and when: **both** must take part.

## Likely Questions

| Question | Think about |
| --- | --- |
| Why Kubernetes and not Compose? | Several nodes, self-healing, scaling, rolling updates |
| What happens if this Pod dies? | Show it: `kubectl delete pod` |
| Where are the data? What if the database Pod dies? | PVC, StatefulSet |
| How do the services find each other? | Service + DNS |
| How is a request that arrives during an update handled? | Rolling update + readiness probe |
| What is the difference between requests and limits? How did you choose the values? | `kubectl top pods` |
| How do you roll back a faulty version? | `git revert`, and Argo CD does the rest |
| Where are the passwords? | Secret, base64 is not encryption |
| What did you do, and what did your colleague do? | Git history |
| What did you use AI for? | Be honest, and know how to explain **every line** |
| Why this database / pattern / tool? | An alternative and why you rejected it |

:::caution[Using AI]
It is allowed, but the discussion is on **your** understanding, and the grade can also go down. A practical rule: do not commit anything that you could not rewrite or explain without looking at it.
:::
