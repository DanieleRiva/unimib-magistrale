---
title: Final Project - Overview
description: Optional final project of the Cloud Computing course - rules, deadline, our choice (Airflow), the two proposals compared, timeline and message to the lecturer.
sidebar:
  order: 1
---

:::note[Source]
Announcement and files published on e-learning: *Final Project 1* (Microservices-based platform) and *Final Project 2* (Exploring K8s-related technologies), December 2026. Everything that is advice and not a rule is marked as such.
:::

:::tip[Decided: Proposal 2, with Airflow]
Our project is an **Airflow pipeline on Kubernetes that reports the air quality of Italian cities**. The complete guide, from installation to demo, is on its own page: **[Our Project: Air Quality with Airflow](./00-air-quality-airflow/)**.

**Still to do before starting**: register the group on e-learning and [write to the lecturer](#message-to-the-lecturer).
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
| **Lab attendance** | **Not clear**: see [Do You Need to Have Attended?](#do-you-need-to-have-attended) |
| **AI tools** | Allowed, but **each member must be able to explain the code** and their own contribution |

:::caution[It can also lower the grade]
The announcement says that the project **adjusts** the grade by up to +3 **or down to -3**. A project delivered but not understood is worse than no project. The discussion matters as much as the code.
:::

## Do You Need to Have Attended?

**The official sources do not agree**, so ask before starting to work.

| Source | What it says |
| --- | --- |
| **Course presentation**, slide 14 | Attendance is required only for the **2 lab points** (1 for frequency of at least 75%, 1 for participation). The project is a **separate item**, worth 3 points, with no mention of attendance |
| **Announcement and PDFs** of the project | No mention of attendance |
| **[Official syllabus](https://elearning.unimib.it/course/info.php?id=68848)**, last edited 9 December 2026 | "Students that attended the laboratories" can obtain 5 points: 1 + 1 for the labs and **3 for the final exercise** agreed with the teacher |

Three sources out of four treat the project as open to everyone, and they are the ones written specifically for it. The syllabus, however, is the official document, and read literally it **reserves the 3 points for those who attended the labs**.

:::caution[What to do]
If you attended at least 75% of the labs, the problem does not exist. If not, **get a written answer from the lecturer** before starting: the question is already in the [message](#message-to-the-lecturer) below.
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

### Why Proposal 2

Between the partial exam of 13 January and the deadline there are **19 days**, with another exam in the middle. Proposal 1 requires three services, two databases, an external API, a pattern and a pipeline: it is feasible, but the work is wide, and every missing piece is a missing requirement. In Proposal 2 the maximum is the same, and time goes into understanding *one* thing well, which is also what the discussion checks.

**Airflow** is one of the ideas in the document, which also suggests what to show: a download that fails, and only that step run again. If the installation gives too much trouble, the fallback is [KEDA](./02-kubernetes-technology/#example-a-keda-and-a-queue), already seen in the lab.

## Timeline

Suggested, for those who also take the second partial on **13 January** and [Applicazioni Web](../../applicazioni-web-progettazione-e-sviluppo/esami/) on **28 January**. The work happens in short daily sessions, about an hour and a half per person.

| When | What |
| --- | --- |
| **By 31 December** | Register the group, **write to the lecturer** with the idea (mandatory for Proposal 2). Holidays slow down replies: write early |
| **1 - 13 January** | **Study for the partial exam.** For the project, only create the repository and the license. The Kubernetes labs are useful for both |
| **14 - 15 January** | [Steps 1-3](./00-air-quality-airflow/#step-1-the-tools): tools, code, tests, image |
| **16 - 18 January** | [Step 4](./00-air-quality-airflow/#step-4-airflow-on-the-cluster): Airflow on the cluster, the workflow is green |
| **19 - 22 January** | [Steps 5-6](./00-air-quality-airflow/#step-5-the-pipeline-github-actions): GitHub Actions and Argo CD. From here on there is always something to deliver |
| **23 - 24 January** | [Demo](./00-air-quality-airflow/#the-demo) tried in full, first version of the README |
| **25 - 28 January** | Pause for the exam. A member without exams can improve the README |
| **29 - 30 January** | Everything again on a **clean cluster**, fixes, slides |
| **31 January** | Rehearsal, video of the demo as a backup, **submission** |
| **1 February** | Official deadline, kept as a margin |

:::caution[Checkpoint: 24 January]
If the pipeline does not reach the cluster by this date, **add nothing else** to the workflow and work only on that. Three days after the exam are enough to polish a project, not to build it.
:::

:::tip[Do not leave the pipeline for last]
A simple application **with** a working pipeline is worth more than a rich one without. As soon as the workflow is green on Kubernetes, set up [CI/CD](./03-cicd-and-delivery/). Everything else will be deployed automatically from then on.
:::

### Dividing the Work

| Person A | Person B | Together |
| --- | --- | --- |
| Workflow, logic and tests | Cluster and `values.yaml` | Message to the lecturer, choices |
| Dockerfile and GitHub Actions | Argo CD | README, slides, rehearsal |

Then **explain your part to each other**: any question can be addressed to either of you. Commit from **both accounts**, so that the Git history shows both contributions.

## Setting Up the Environment

| Option | When |
| --- | --- |
| **[minikube-cloud-lab](../laboratorio/06-kubernetes/#the-lab-minikube-cloud-lab)** | The course environment, with simulated load balancers and node autoscaling. At least 6 GB of RAM for Docker, 6 CPUs recommended |
| **Minikube / kind** | Lighter, good for almost everything |
| **Ubuntu VM** | The course guide uses Ubuntu 24.04 with Multipass or VirtualBox |
| **Cloud (Amazon EKS, ...)** | The most realistic, but it **costs money**: set a spending limit and delete everything at the end |

A local cluster is enough: Proposal 1 explicitly mentions Minikube. **For our project we use kind**, as explained in the [guide](./00-air-quality-airflow/#step-1-the-tools).

## To Clarify with the Lecturers

The documents contradict each other in some points. Here is what to ask, and what to assume in the meantime:

| Issue | Sources | Assume |
| --- | --- | --- |
| **Year of the deadline** | The PDF of Proposal 1 says February 1, **2025**. The announcement says 1 February **2027** | 2027: the PDF is an old version |
| **"Before the second appello"** | It is in the PDF of Proposal 1, but this year the second session is on **28 January**, *before* the deadline | The date of the announcement counts |
| **Points** | PDFs: 3 points (4 in exceptional cases). Announcement: from +3 to -3 | The announcement |
| **When the presentation is** | Not published. Proposal 1 says that the team must **schedule** it | Ask when submitting |
| **How it combines with the partials** | Not specified | Ask |
| **Lab attendance** | The syllabus links the 3 points to it, the other sources do not | Ask, [see above](#do-you-need-to-have-attended) |

## Message to the Lecturer

Registering the group on e-learning is **not enough**. The document of Proposal 2 also asks to *"discuss your idea with the instructor and agree on what you will demonstrate"* before beginning.

**Description of the group**, for e-learning:

```text
Airflow on Kubernetes: a pipeline that collects and analyses air quality data for
Italian cities, with recovery from failed steps (Proposal 2)
```

**Message**, for the forum or by email:

```text
Subject: Cloud Computing final project: proposal 2 with Apache Airflow

Good morning Professors,

we are a group of two students, [Name Surname, student ID] and [Name Surname,
student ID], and we would like to do the optional final project, proposal 2
(Exploring a Kubernetes Technology).

Our idea is an Apache Airflow workflow on Kubernetes that runs every day and
compares the air quality of some Italian cities:
1. it downloads the hourly PM2.5 values of the last 7 days for Milan, Turin and
   Rome from the public Open-Meteo API;
2. it computes the daily means and counts the days above the WHO guideline;
3. it generates a report with the ranking of the cities.

In the live demo we would run the workflow and show the report. Then, to show what
Airflow adds compared to a simple script, we would simulate an error in the
download of one city and rerun only that step, without repeating the others.

The project will be in a Git repository, with a CI/CD pipeline based on GitHub
Actions and Argo CD.

Is this idea suitable, and is there anything specific you would like us to
demonstrate? Is 1 February 2027 the deadline for the repository only, or also for
the presentation?

Finally, is the project also open to students who did not attend the laboratories?

Thank you for your time.
Kind regards,
[Name Surname] and [Name Surname]
```

## Where to Go Next

1. **[Our Project: Air Quality with Airflow](./00-air-quality-airflow/) - the guide to follow.**
2. [Proposal 1: Microservices Application](./01-microservices-application/) - requirements explained, example architecture, manifests.
3. [Proposal 2: Kubernetes Technology](./02-kubernetes-technology/) - requirements, ideas compared, examples.
4. [CI/CD, README and Presentation](./03-cicd-and-delivery/) - common to both.
