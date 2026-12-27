---
title: DevOps
description: What DevOps is and is not, its link with the cloud, Dev and Ops challenges, principles, life cycle, CI, continuous delivery vs deployment, IaC, tools and comparison with Waterfall and Agile.
sidebar:
  order: 11
---

:::note[Source]
Topic 02, slides *Introduction to DevOps*. A **CI/CD pipeline** is also a requirement of both proposals for the [final project](../../progetto/), where there is a complete example.
:::

## What DevOps Is

*DevOps* has no concrete, single definition: it is a **philosophy**, a way of working.

:::tip[Definition]
**DevOps** is an approach to technology management that stresses **communication, collaboration, integration, automation and measurement of cooperation** between software developers (**dev**) and IT operations (**ops**), for the purpose of **creating and delivering software applications to their users**.
:::

### What DevOps Is Not

| DevOps is not... | Because... |
| --- | --- |
| **Agile** | Agile is a development methodology, *compatible* with DevOps. Both value short, continuous improvement |
| **Continuous Integration** | CI is often **part of** DevOps. You can have CI without being a DevOps organization |
| **Developers running operations** | If anything, operations **automates** things so that they run themselves, in response to authorized actions of other roles |
| **A software development methodology** | It is what happens *while* and mostly *after* software is developed. You still need a methodology |
| **Automation** | But there is **no DevOps without automation** |

## DevOps and the Cloud

The slides call DevOps the **automation of agile methodology**: it empowers developers to respond to business needs in near real time, removing the latency that has always surrounded software development.

**Links with cloud computing**:

- The cloud offers a **standard, centralized platform** for testing, deployment and production, where distributed enterprise systems used to make centralized deployment difficult.
- Providers **support DevOps on their platforms**, with integrated CI/CD tools. This costs less than on-premises tools and gives **centralized governance**.
- Usage-based accounting makes it easy to **track the cost** of development resources, by application, developer or user.

According to the slides, it is not the cloud that drives DevOps: **DevOps drives the growth of the cloud**.

## Why It Was Born

### Development Methodologies

| Model | Context |
| --- | --- |
| **Waterfall** | Requirements are **complete, clear and fixed**, the product definition is stable |
| **Agile** | Requirements **change frequently**, development must be fast |
| **DevOps** | Requirements change frequently, and **both development and operations** must be agile |

The **waterfall** model runs through six phases in sequence: requirements (with the SRS, *Software Requirements Specification*), planning and design, implementation, testing, deployment, maintenance.

### Challenges and Solutions

| Side | Challenge | Answer |
| --- | --- | --- |
| **Dev** | Long **waiting time** for code deployment | **Continuous integration**: quick deployment, faster tests, rapid feedback |
| **Dev** | Pressure of work on **old, pending and new code** | **Continuous development**: short activities, only the latest version is online, so developers focus on current code |
| **Ops** | Hard to maintain the **uptime** of production | **Containerization / virtualization**: reliable, reproducible environments |
| **Ops** | Ineffective tools to **automate the infrastructure** | **Configuration management** |
| **Ops** | A growing **number of servers** to monitor | **Continuous monitoring** |
| **Ops** | Hard to **diagnose** problems and give feedback | **Continuous monitoring** |

:::note[Beyond the slides: the underlying conflict]
The two groups were rewarded for opposite things. Development is judged by **change** (new features), operations by **stability** (uptime), and every change is a risk for stability. Between them there was a *wall of confusion*: code was "thrown over the wall" and the others had to make it work. DevOps gives both the same goal: many small, automated, reversible changes, which are **less** risky than a few big ones.
:::

## Principles and Values

**Six principles**:

1. **Customer-centric action**: constantly invest in products and services for the customer.
2. **End-to-end responsibility**: the team supports a product **until its end of life**.
3. **Continuous improvement**: minimize waste, constantly improve.
4. **Automate everything**: not only development, but the whole infrastructure.
5. **Work as one team**: designers, developers and testers collaborate completely.
6. **Monitor and test everything**.

**Four values**, in summary:

1. Development and testing on a **production-like environment**.
2. **Accelerated deployment**, with proper processes and tools.
3. **Continuous validation** of the quality of operations.
4. **Continuous collaboration and feedback**.

## The DevOps Life Cycle

The infinity loop: **plan → code → build → test** (Dev), **release → deploy → operate → monitor** (Ops), and back to plan. It never ends, because what is observed in production becomes the input for the next iteration.

![](../../../../assets/cloud-computing/devops-life-cycle.png)

| Stage | What happens | Tools |
| --- | --- | --- |
| **Continuous development** | Requirements, design and code in short iterations, considering feedback from operations. Coding and building | Git, SVN; Ant, Maven, Gradle |
| **Continuous testing** | Automated tests throughout the life cycle | Selenium, TestNG, JUnit |
| **Continuous integration** | Frequent merges into a shared repository, followed by automated build and tests | Jenkins, Bamboo, Hudson |
| **Continuous delivery** | Every change is automatically prepared for release: always a **deployment-ready artifact** | Jenkins |
| **Continuous deployment** | Every validated change goes to production **without manual intervention** | Ansible, Puppet, Chef, SaltStack; Docker, Vagrant |
| **Continuous monitoring** | Performance and errors in production, feedback to development | Splunk, ELK Stack, Nagios, New Relic, Prometheus |

### Continuous Development

Unlike waterfall, the work is broken into **sprints**, short cycles that deliver quickly. The code is kept in a **version control** system:

- It is a **single source of truth**.
- All developers work on the latest committed code.
- Operations have access to the same code when they plan a release.
- If a release goes wrong, it is possible to **roll back** quickly to the previous stable state.

### Continuous Testing

Automated tools test several code bases in parallel. **Docker containers** can simulate the test environment on the fly. Benefits: less time and effort than manual tests, reports on the failed cases, tests scheduled at set times.

### Continuous Integration

:::tip[Definition]
**Continuous integration** (CI) is the practice of **frequently merging code changes** into a shared repository, followed by **automated building and testing**, to identify integration problems quickly.
:::

**Benefits**:

- **Lower integration risk**: integrating small pieces often means less debugging.
- **Higher code quality**.
- **The code in version control always works**: if a commit breaks the build, the team knows at once and fixes it before others pull it.
- **Less friction** in the team, thanks to an impartial system.
- **Easier work for QA**, who can isolate a bug by comparing builds.
- **Less time spent deploying**.

**Jenkins** is a popular CI server. It acts as the hub of the pipeline:

| Integrated with | Jenkins... |
| --- | --- |
| **Git/SVN** | Pulls the code and starts a build at every commit, at scheduled times or manually |
| **Maven, Selenium** | Builds the code and runs the test suites |
| **Configuration management, containers** | Triggers the deployments |
| **Splunk, ELK, Nagios** | Monitors the servers where it deployed |

### Continuous Delivery vs Continuous Deployment

This distinction is easy to get wrong, and a likely question:

| | Continuous **delivery** | Continuous **deployment** |
| --- | --- | --- |
| **State of the code** | Always **deployable** | Always **deployed** |
| **What is automated** | Everything **up to** the production release: build, tests, staging | Everything, **including** production |
| **Release to production** | A **human** makes the final decision | Automatic, if all tests pass |
| **When to choose it** | Release timing matters: business reasons, marketing, someone available to monitor | Solid automated tests, fast feedback needed |

```text
commit → build → test → staging → [ manual approval ] → production     Continuous delivery
commit → build → test → staging → ──────────────────── → production     Continuous deployment
```

:::note[Beyond the slides: reducing the risk of a release]
Continuous deployment is sustainable because releases are designed to be **reversible**:

- **Rolling update**: instances are replaced a few at a time. It is the default in Kubernetes, see [Deployments](../../laboratorio/07-kubernetes-deployments/#rolling-update).
- **Blue/green**: two complete environments, and traffic is switched from the old one to the new one ([in the lab](../../laboratorio/10-kubernetes-patterns-ingress/#bluegreen-deployment)).
- **Canary**: the new version first receives a small share of the traffic.
- **Feature flags**: the code is deployed but the feature is off, to separate *deploy* from *release*.
:::

### Infrastructure as Code

:::tip[Definition]
**Infrastructure as Code** (IaC) means managing and provisioning infrastructure through **machine-readable definition files**, rather than physical configuration or interactive tools.
:::

**Principles**:

- Definitions are stored in **version control**, next to the application code.
- Changes are **reviewed, tested and deployed** with the same workflow as the code.
- The infrastructure becomes **reproducible, consistent and auditable** in all environments.
- Fewer manual errors, faster deployment.

**Terraform** (HashiCorp) is the best-known tool: it uses a **declarative** language, **HCL** (or JSON), and supports many providers (AWS, Azure, Google Cloud) with a single workflow.

```hcl
resource "aws_instance" "web" {
  ami           = "ami-0123456789abcdef0"
  instance_type = "t3.micro"
  tags = { Name = "web" }
}
```

`terraform plan` shows the differences between the file and reality, `terraform apply` applies them. It is the same declarative idea as [Kubernetes manifests](../../laboratorio/06-kubernetes/#the-control-plane-and-the-desired-state): you describe the **desired state**, not the steps.

:::caution[Slide 25: Terraform license]
The slide calls Terraform open source. Since August 2023, new versions are under the **Business Source License**, which is not an open-source license. The open-source fork is **OpenTofu**.
:::

### Configuration Management

:::tip[Definition]
**Configuration management** (CM) is the act of establishing and maintaining **consistency** in an application's functional requirements and performance. In practice: releasing deployments, scheduling updates and keeping configurations **consistent across all servers**.
:::

According to the slides, CM tools use a **master-slave** architecture: a deployment made on the master is replicated to all the slaves, whatever their number. The most popular is **Ansible**. Others are Chef, Puppet and SaltStack.

:::caution[Slide 26: Ansible has no agents]
The master-slave description fits **Puppet, Chef and Salt**: the managed servers run an **agent** that contacts the central server (*pull*, in Puppet and Chef). **Ansible is agentless**: a control node connects to the servers, usually with SSH, and *pushes* the changes. Nothing has to be installed on the servers except Python.
:::

:::note[Beyond the slides: IaC vs configuration management vs containers]
| | Question it answers | Tools |
| --- | --- | --- |
| **Provisioning (IaC)** | Which machines, networks and disks must exist? | Terraform, CloudFormation |
| **Configuration management** | What is installed and configured *inside* the machines? | Ansible, Puppet, Chef |
| **Containerization** | How do I package the application with its dependencies? | Docker |
| **Orchestration** | Where and in how many copies do containers run? | Kubernetes |

With containers, much of the configuration moves into the image, and servers become interchangeable.
:::

### Containerization

Containers keep the environment **consistent** across development, test, staging and production: the same image, with the same dependencies, is replicated everywhere. This removes the errors caused by differences between environments. **Docker** is the reference tool.

Managed cloud services for containers: Amazon ECS, Azure and Google Kubernetes services.

:::caution[Slide 27: old names]
**Google Container Engine** was renamed **Google Kubernetes Engine** (GKE) in 2017. **Azure Container Service** was retired and replaced by **Azure Kubernetes Service** (AKS).
:::

### Continuous Monitoring

:::tip[Definition]
**Continuous monitoring** is the ongoing **collection, analysis and feedback** of system performance and application data, to ensure reliability, security and proactive resolution of problems in production.
:::

It involves the **operations** team, who look for bugs and improper behavior. Major issues go back to the development team, to be fixed in the next cycle. This **closes the loop**.

## Waterfall vs Agile vs DevOps

| | Waterfall | Agile | DevOps |
| --- | --- | --- | --- |
| **Focus** | Design and development | Design and development | **Whole application life cycle** |
| **Attention to operations** | Minimal or none | Minimal or none | **Main concern** |
| **Role of maintenance** | A redevelopment phase | A redevelopment phase | Replaces a **running system with a running system** (continuous delivery) |
| **Process outcome** | A packaged system ready to be deployed | Intermediate demo versions | A **continuously updated running system** |
| **Quality assurance** | Testing toward the end | Test-driven development | Test-driven development **and monitoring-driven operation**, with feedback to Dev |

## DevOps and Microservices

The two support each other. Microservices need DevOps: dozens of independently deployed services cannot be managed by hand. DevOps benefits from microservices: small services have fast pipelines and low-risk releases, and a single team can own the whole life cycle. It is the *process* pillar seen in the [three pillars](../09-microservices/#three-pillars).

The same ideas applied to data and machine learning give [DataOps and MLOps](../12-dataops-mlops/).

## Self-Test

**1.** Define DevOps. Why is it not the same as CI?

<details>
<summary>Solution</summary>

An approach that stresses communication, collaboration, integration, automation and measurement of cooperation between development and operations, to deliver software to users. CI is only one enabling practice: an organization can do CI while Dev and Ops remain separate.

</details>

**2.** What is the difference between continuous delivery and continuous deployment?

<details>
<summary>Solution</summary>

In both, every change is built, tested and ready for production. In delivery, the actual release needs a **manual approval**. In deployment, every change that passes the tests goes to production automatically.

</details>

**3.** List the stages of the DevOps life cycle with one tool each.

<details>
<summary>Solution</summary>

Continuous development (Git), testing (Selenium), integration (Jenkins), delivery (Jenkins), deployment (Ansible, Docker), monitoring (Prometheus, Nagios).

</details>

**4.** What are the advantages of Infrastructure as Code?

<details>
<summary>Solution</summary>

The infrastructure is versioned, reviewed and tested like code: reproducible, consistent and auditable, with fewer manual errors and faster deployment.

</details>

**5.** How does DevOps differ from Agile regarding the outcome of the process and quality assurance?

<details>
<summary>Solution</summary>

Agile produces intermediate demo versions, with test-driven development. DevOps produces a continuously updated **running system**, and adds monitoring-driven operation with feedback to developers.

</details>

**6.** Which challenges of operations does DevOps address, and how?

<details>
<summary>Solution</summary>

Uptime (containerization), infrastructure automation (configuration management), growing number of servers and difficult diagnosis (continuous monitoring).

</details>

**7.** Why does the cloud help DevOps?

<details>
<summary>Solution</summary>

It offers a standard, centralized platform for test, deployment and production, integrated CI/CD tools, centralized governance and usage-based cost tracking.

</details>

**8.** Can you do DevOps without automation? Is automation enough?

<details>
<summary>Solution</summary>

No to both. Automation is essential, but without collaboration, shared responsibility and feedback between Dev and Ops it is not DevOps.

</details>

## Glossary

- **DevOps** - Culture and practices that unite development and operations.
- **CI** - Continuous integration: frequent merges with automated build and tests.
- **Continuous delivery** - Code always ready for release, with manual approval.
- **Continuous deployment** - Automatic release of every validated change.
- **Pipeline** - Automated sequence of steps from commit to production.
- **Artifact** - Result of a build, e.g. a package or an image.
- **IaC** - Infrastructure described in versioned, machine-readable files.
- **Terraform / HCL** - Declarative IaC tool, and its language.
- **Configuration management** - Keeping the configuration of servers consistent.
- **Agentless** - Without software to install on managed servers.
- **Version control** - System that keeps the history of the code, e.g. Git.
- **Rollback** - Return to the previous stable version.
- **Staging** - Environment identical to production, for the last checks.
