---
title: Cloud Computing
description: Notes and material for the Cloud Computing course - UNIMIB Master's degree.
---

Notes for the **Cloud Computing** course of the Master's degree in Computer Science at UNIMIB, academic year 2026/2027. Lecturers: **Flavio De Paoli** and **Michele Ciavotta**, lab coordination: **Federica Filippini**.

:::tip
Lectures and exam are in English, so these notes are in English too, following the slides' wording. Browse the lessons from the **sidebar**. The [exam preparation](./esami/) page explains how to answer the open questions on Dockerfiles, Compose files and Kubernetes manifests. For the second partial there is a [practice page](./esami/second-partial-practice/), and the optional project has its [own section](./progetto/).
:::

## Course Content

The course covers models and technologies to design, develop and manage cloud applications, from infrastructure to microservices. It is organized around three aspects: **concepts** to understand problems and solutions, **models** to describe system behavior, and **practice** to build solutions. The lab is 36 hours.

| Topic | Status in the notes |
| --- | --- |
| Cloud models, virtualization, XaaS, properties (Topic 01) | [Theory 1-7](./teoria/01-introduzione-al-cloud/), first partial |
| Containers and Docker | [Lab 1-5](./laboratorio/01-docker-introduzione/), first partial |
| Services computing: service science, microservices, DevOps, DataOps (Topic 02) | [Theory 8-12](./teoria/08-service-science/), **second partial** |
| Computing continuum: edge, fog, Web of Things (Topic 03) | [Theory 13-14](./teoria/13-edge-fog-computing/), **second partial** |
| Resource management and Kubernetes | [Lab 6-10](./laboratorio/06-kubernetes/), **second partial** |
| Optional final project | [Final Project](./progetto/), and the guide to [our project with Airflow](./progetto/00-air-quality-airflow/) |

| Notes | Source | Topic |
| --- | --- | --- |
| [Introduction](./teoria/01-introduzione-al-cloud/) | Cloud 1 | NIST, IaaS, PaaS, SaaS, deployment |
| [Properties](./teoria/02-proprieta-e-caratteristiche/) | Cloud 2 | Utility computing, SLA, elasticity, fault tolerance |
| [Virtualization](./teoria/03-virtualizzazione/) | Cloud 3 | Hypervisors, CPU, memory, I/O, techniques |
| [Amazon AWS](./teoria/04-amazon-aws/) | Cloud 4 | EC2, S3, EBS, pricing |
| [Auto Scaling](./teoria/05-auto-scaling/) | Cloud 5 | Load balancing, policies, cooldown |
| [PaaS and Azure](./teoria/06-paas-azure/) | Cloud 6 | Roles, throttling, storage, lock-in |
| [Serverless](./teoria/07-serverless/) | Paper | FaaS, cold start, use cases |
| [Service Science](./teoria/08-service-science/) | Topic 02 | Services, value co-creation, service systems |
| [Microservices](./teoria/09-microservices/) | Topic 02 | SOA, monolith, characteristics, when to use them |
| [Microservices Patterns](./teoria/10-microservices-patterns/) | Topic 02 | Decomposition, communication, data, reliability |
| [DevOps](./teoria/11-devops/) | Topic 02 | CI/CD, IaC, tools, monitoring |
| [DataOps and MLOps](./teoria/12-dataops-mlops/) | Topic 02 | Data pipelines, model life cycle |
| [Edge and Fog Computing](./teoria/13-edge-fog-computing/) | Topic 03 | Computing continuum, edge architectures |
| [Web of Things](./teoria/14-web-of-things/) | Topic 03 | IoT protocols, Thing Description |
| [Docker: Introduction](./laboratorio/01-docker-introduzione/) | Lab 1 | Containers, layers, commands |
| [Docker: Resources and Storage](./laboratorio/02-docker-risorse-e-storage/) | Lab 2 | Limits, volumes |
| [Docker: Dockerfile and Build](./laboratorio/03-dockerfile-e-build/) | Lab 3 | Instructions, multi-stage |
| [Docker: Networking](./laboratorio/04-docker-networking/) | Lab 4 | CNM, drivers, DNS |
| [Docker: Compose](./laboratorio/05-docker-compose/) | Labs 5-6 | Multi-service |
| [Docker: Exercise Files Explained](./laboratorio/05b-docker-exercise-files/) | Labs 2, 3 and 5, zip files | Flask, Django, WordPress, Spring Boot |
| [Kubernetes: Introduction](./laboratorio/06-kubernetes/) | Lab Topic 7 | Architecture, Pods, Services |
| [Kubernetes: Deployments](./laboratorio/07-kubernetes-deployments/) | Lab Topic 8 | ReplicaSet, scheduling, rolling update, DaemonSet |
| [Kubernetes: Storage](./laboratorio/08-kubernetes-storage-statefulset/) | Lab Topic 9 | PV, PVC, Secret, StatefulSet |
| [Kubernetes: Autoscaling](./laboratorio/09-kubernetes-autoscaling-operators/) | Lab Topic 10 | HPA, VPA, KEDA, CRD, operators |
| [Kubernetes: Patterns and Ingress](./laboratorio/10-kubernetes-patterns-ingress/) | Lab Topic 11 | Sidecar, ambassador, blue/green, Ingress |

## Exam Rules

The **written exam** has open and multiple-choice questions on **lectures and lab**, for a maximum of **28 points** (18 to pass):

| Part | Questions | Points |
| --- | --- | --- |
| Multiple choice | 10 × 2 points | 20 |
| Open | 2 × 4 points | 8 |

**Extra points**:

- Up to **2 lab points** for those attending in person: 1 for attendance (at least 75%) and 1 for active participation.
- From **+3 to -3 points** with an optional [final project](./progetto/), to be delivered by **1 February 2027** and valid for all the sessions of the year. AI tools are allowed, but points are assigned after an in-person discussion: those who cannot explain the code may **lose** some.

**Final grade = written exam + lab (if attended) + project (optional) + possible oral exam.**

If you are not satisfied with the grade, you can ask for an **oral exam on the whole program**, lab included, but the oral grade **replaces** the written one, it does not add to it.

### Midterm Exams

The written exam of the first session can be taken as **two partial exams**, each with open and multiple-choice questions, worth **33 points**:

- You need at least **15** in the first to take the second, according to the course presentation. The [official syllabus](https://elearning.unimib.it/course/info.php?id=68848) says **18**.
- The written grade is the **average** of the two.
- **There are no make-up exams.**

:::caution[To be clarified]
The sources do not say whether lab and project points also add to the 33-point partials, since 28 + 2 + 3 already makes 33. Worth asking.
:::

**Topics**: the first partial covered Topic 01 and Docker. The **second** covers Topic 02, Topic 03 and Kubernetes.

### Dates

| Session | Date and time | Enrolment |
| --- | --- | --- |
| First partial exam | 16/11/2026 (done) | |
| **Second partial exam** | **13/01/2027**, 14:00 | 14/12/2026 - **10/01/2027** |
| Session 2 (full written exam) | 28/01/2027, 14:00 | 29/12/2026 - 25/01/2027 |
| [Final project](./progetto/) deadline | 01/02/2027 | |
| Session 3 (full written exam) | 17/02/2027, 14:00 | 18/01/2027 - 14/02/2027 |
| Sessions 4, 5, 6 | To be defined | |

Times and enrolment periods come from the public exam board of *Segreterie online*, checked on 28 December 2026. Always check your own page before enrolling.

:::note[Applicazioni Web]
The winter sessions of [Applicazioni Web](../applicazioni-web-progettazione-e-sviluppo/esami/) are on the same days, at the same time. With the second partial on 13 January, its full exam can be taken on 28 January or 17 February.
:::

## How the Notes Are Organized

Each page follows the slides and ends with a **Self-Test** with solutions and a **Glossary**.

- Boxes titled **Beyond the slides** contain material that is not in the slides.
- Caution boxes titled **Slide N** point out errors and inaccuracies.

## Material Not Included

- **Self-assessment quizzes** on e-learning (Virtualization, Cloud Computing, IaaS, PaaS, Serverless): not in the provided material, but **worth doing**, since they are the closest practice for the multiple-choice questions.
- The **video** of the virtualization lecture.
- The slides on **serverless** published on 4 November: the [Serverless](./teoria/07-serverless/) page is still based only on the paper. It is a topic of the first partial.
- The **KPMG seminar**: only its two case studies are summarized, on the [Microservices](./teoria/09-microservices/#from-the-kpmg-seminar) page.
- The lab's **further reading links**: Docker networking, Swarm, Kubernetes 101.

## Corrections to the Slides

| Where | What the slide says | Correction |
| --- | --- | --- |
| Cloud 1, slide 7 | "Hundreds of thousands" and "50,000-80,000" servers | The two figures do not match: the second one counts |
| Cloud 3, slide 24 | KVM among hosted hypervisors | Debated classification: KVM is a kernel module |
| Cloud 3, slide 26 | *Full emulation* of the hardware | Not emulation of another ISA |
| Cloud 5, slide 7 | Launch configuration | Still valid, but AWS now uses launch templates |
| Cloud 6, slides 12-15 | Roles in App Service and in Cloud Services | They are a Cloud Services model |
| Cloud 6, slide 26 | CosmoDB | Cosmos DB |
| Lab 3, slide 26 | `CMD ["--port 27017"]`, `ENTRYPOINT usr/bin/mongod` | Separate arguments, exec form with absolute path |
| Lab 3, slide 26 | ENTRYPOINT or CMD, "not both" | Both can be overridden |
| Kubernetes Lab, slide 15 | Three kinds of management, lists two | Imperative object configuration is missing |
| Microservices Intro, slides 13-17 | Characteristics of microservices | Only six of the nine by Lewis and Fowler |
| Microservices Intro, slide 34 | Quote attributed to Jim Gray | It is by Werner Vogels, interviewed by Jim Gray |
| Patterns, slide 32 | Hystrix for the circuit breaker | In maintenance mode: Resilience4j is used today |
| DevOps, slide 25 | Terraform as open source | Since 2023 it has the BSL license. OpenTofu is the open-source fork |
| DevOps, slide 27 | "Google Container Engine", "Azure Container Service", "Prometeus" | GKE is Google **Kubernetes** Engine, AKS Azure **Kubernetes** Service, Prometheus |
| Edge, slide 16 | "Fog modes", Mobile Edge Computing | Fog **nodes**. MEC now means *Multi-access* Edge Computing |
| WoT, slide 10 | Thing Description 1.1 "ratified 2024" | W3C Recommendation since 5 December 2023 |
| WoT, slide 53 | JSON-LD with `@context` twice | A JSON key cannot be repeated: they go in one array |
| WoT, slide 55 | Project CHIP | Now called **Matter** |
| Kubernetes, Topics 8-9 | DNS names in `svc.cluster.local` | It is the default, but the lab cluster uses `svc.cloudlab.internal` |
| Kubernetes, Topic 10 | Final cleanup of `lecture02` | The cluster of that lab is `lecture03` |
