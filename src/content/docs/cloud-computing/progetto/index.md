---
title: Final Project - Overview
description: Optional final project of the Cloud Computing course - rules, deadline, the two proposals compared, how to choose, timeline and points to clarify with the lecturers.
sidebar:
  order: 1
---

:::note[Source]
Announcement and files published on e-learning: *Final Project 1* (Microservices-based platform) and *Final Project 2* (Exploring K8s-related technologies), December 2026. Everything that is advice and not a rule is marked as such.
:::

## The Rules in Brief

| | |
| --- | --- |
| **Is it mandatory?** | No, it is **optional** |
| **Deadline** | **1 February 2027** |
| **Group** | **2-3 students**, registered on e-learning with the *Group creation tool* |
| **What you deliver** | Link to a **Git repository** with an open-source license, on e-learning |
| **What you present** | **Slides + live practical demo**, with **all** the members of the group |
| **Effect on the grade** | From **+3 to -3** points on the final grade |
| **Validity** | **All the exam sessions** of the academic year |
| **AI tools** | Allowed, but **each member must be able to explain the code** and their own contribution |

:::caution[It can also lower the grade]
The announcement says that the project **adjusts** the grade by up to +3 **or down to -3**. A project delivered but not understood is worse than no project. The discussion matters as much as the code.
:::

## The Two Proposals

You choose **one**:

- **[Proposal 1](./01-microservices-application/)**: build a complete **microservices application**. *Breadth*: many requirements, all to be met.
- **[Proposal 2](./02-kubernetes-technology/)**: explore **one Kubernetes technology** with a small application that shows one of its features. *Depth*: few requirements, but you must really understand the tool.

| | 1. Microservices application | 2. Kubernetes technology |
| --- | --- | --- |
| **Goal** | Design a cloud-native system | Show **one feature** in action |
| **Services** | **At least 3** REST microservices, or 2 + 1 FaaS | No minimum: a **small** application |
| **Databases** | **2 different technologies** | None required |
| **External API** | At least 1 | Not required |
| **Microservices pattern** | At least 1, recognized | Not required |
| **Kubernetes** | Yes, with YAML manifests and resource limits | Yes |
| **CI/CD** | Yes, build and deployment | Yes, build and deployment |
| **Prior agreement with the lecturer** | Not mentioned | **Mandatory**: idea and demo to be agreed **before starting** |
| **README** | Not mentioned (but needed) | Mandatory, with short instructions |
| **Points** | 3 (4 in exceptional cases) | Up to 3 |
| **Main risk** | Running out of time | Choosing a tool that is hard to install |

Common to both: groups of 2-3, public Git repository with an **open-source license**, **CI/CD**, **slides and demo**.

### Which One to Choose?

**My advice for two people with the exam on 13 January: Proposal 2.** Between the exam and the deadline there are **19 days**. Proposal 1 requires three services, two databases, an external API, a pattern and a pipeline: it is feasible, but the work is wide, and every missing piece is a missing requirement. In Proposal 2 the maximum is the same, and time goes into understanding *one* thing well, which is also what the discussion checks.

**Choose Proposal 1 instead if**:

- you already have an application or a course project to turn into microservices
- you want something bigger for your CV
- you already know a web framework and Docker well.

## Timeline

Suggested, starting from the end of December. It leaves room for the [second partial exam](../).

| When | What |
| --- | --- |
| **By 31 December** | Choose the proposal, register the group, **write to the lecturer** with the idea (mandatory for Proposal 2). Holidays slow down replies: write early |
| **1 - 13 January** | **Study for the partial exam.** For the project, only create the repository and the license. The Kubernetes labs are useful for both |
| **14 - 16 January** | Environment ready, technology installed, *hello world* deployed on the cluster |
| **17 - 21 January** | Application working **locally**, with containers |
| **22 - 25 January** | Kubernetes manifests, then the **CI/CD pipeline** |
| **26 - 28 January** | Demo from start to finish on a **clean cluster**. README |
| **29 - 31 January** | Slides, rehearsal, video of the demo as a backup |
| **1 February** | Submission of the link. **Do it the day before**, to be safe |

:::tip[Do not leave the pipeline for last]
A simple application **with** a working pipeline is worth more than a rich one without. As soon as the first service answers on Kubernetes, set up [CI/CD](./03-cicd-and-delivery/). Everything else will be deployed automatically from then on.
:::

### Dividing the Work

| Person A | Person B | Together |
| --- | --- | --- |
| Application and Dockerfile | Cluster and manifests | Architecture and choices |
| Tests | CI/CD pipeline | README, slides, rehearsal |

Then **explain your part to each other**: any question can be addressed to either of you. Commit from **both accounts**, so that the Git history shows both contributions.

## Setting Up the Environment

| Option | When |
| --- | --- |
| **[minikube-cloud-lab](../laboratorio/06-kubernetes/#the-lab-minikube-cloud-lab)** | The course environment, with simulated load balancers and node autoscaling. At least 6 GB of RAM for Docker, 6 CPUs recommended |
| **Minikube / kind** | Lighter, good for almost everything |
| **Ubuntu VM** | The course guide uses Ubuntu 24.04 with Multipass or VirtualBox |
| **Cloud (Amazon EKS, ...)** | The most realistic, but it **costs money**: set a spending limit and delete everything at the end |

A local cluster is enough: Proposal 1 explicitly mentions Minikube.

## To Clarify with the Lecturers

The documents contradict each other in some points. Here is what to ask, and what to assume in the meantime:

| Issue | Sources | Assume |
| --- | --- | --- |
| **Year of the deadline** | The PDF of Proposal 1 says February 1, **2025**. The announcement says 1 February **2027** | 2027: the PDF is an old version |
| **"Before the second appello"** | It is in the PDF of Proposal 1, but this year the second session is on **28 January**, *before* the deadline | The date of the announcement counts |
| **Points** | PDFs: 3 points (4 in exceptional cases). Announcement: from +3 to -3 | The announcement |
| **When the presentation is** | Not published. Proposal 1 says that the team must **schedule** it | Ask when submitting |
| **How it combines with the partials** | Not specified | Ask |

Draft message for the forum (preferred by the document) or by email:

```text
Subject: Final project - group and proposal

Good morning Professor,
we are a group of two students (names, student IDs) and we would like to do the
optional final project, proposal 2.

Technology: KEDA (event-driven autoscaling).
Application: a small service that receives jobs through a web page and puts them
in a RabbitMQ queue, and a worker that processes them.
Feature to demonstrate: the worker scales from 0 to N according to the queue
length, and goes back to 0 when the queue is empty.
Delivery: Git repository, Kubernetes manifests, GitHub Actions + Argo CD.

Is this idea suitable, and is there anything you would like us to demonstrate in
particular? Is the deadline 1 February 2027 also for the presentation, or only for
the repository?

Thank you,
...
```

## Where to Go Next

1. [Proposal 1: Microservices Application](./01-microservices-application/) - requirements explained, example architecture, manifests.
2. [Proposal 2: Kubernetes Technology](./02-kubernetes-technology/) - requirements, ideas compared, examples.
3. [CI/CD, README and Presentation](./03-cicd-and-delivery/) - common to both.
