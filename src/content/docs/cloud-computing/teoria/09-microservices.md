---
title: Microservices
description: SOA and ESB, monolith vs microservices, Fowler's characteristics, data management, scaling cube, benefits, drawbacks, hidden dividends and the mandatory readings.
sidebar:
  order: 9
---

:::note[Source]
Topic 02, slides *Introduction to Microservices*, integrated with the four readings that the slides mark as **"MUST read to pass the exam"**. They are summarized in [Mandatory Readings](#mandatory-readings), but the originals are still worth reading:

1. Lewis, Fowler, [*Microservices - a definition of this new architectural term*](https://martinfowler.com/articles/microservices.html)
2. Richardson, [*Introduction to Microservices*](https://www.f5.com/company/blog/nginx/introduction-to-microservices) (also chapter 1 of the ebook on e-learning)
3. Dragoni et al., [*Microservices: yesterday, today, and tomorrow*](https://arxiv.org/abs/1606.04036)
4. Killalea, *The Hidden Dividends of Microservices* (PDF on e-learning)
:::

## From Services to SOA

### Web Services

Several definitions of *service* coexist:

- **Informal**: a program that performs specific tasks or provides value to users or other systems, typically over a network.
- **Informal**: an **independent software entity** that can be **discovered and invoked** by other software systems over a network.
- **W3C (2004)**: a **Web service** is a software system identified by a **URI**, whose public interfaces and bindings are defined and described using **XML**. Its definition can be **discovered** by other systems, which then interact with it as prescribed by the definition, using **XML messages** over Internet protocols.

### Service Oriented Architecture

:::tip[Definition]
**SOA** (*Service Oriented Architecture*) is an **architectural style** that builds applications from **reusable, discrete services** instead of a monolithic design.
:::

![](../../../../assets/cloud-computing/soa-before-after.png)

On the left, each application contains its own copy of functions like *check customer status*, and talks to the databases on its own. On the right, those functions become **shared services**, composed into business processes.

Each service should:

- Provide a **description** of its functionality, to be discovered and selected.
- Be accessible through **well-known network protocols**.
- Support **composition** with other services.
- Address **business needs**, functional and non-functional, with a guaranteed **QoS**.

| Benefits | Drawbacks |
| --- | --- |
| Reusable code | Cumbersome life-cycle management |
| Agile, business-oriented development | Dependency hell |
| Service economy | Integration with legacy solutions |
| Scalability, optimization, cost reduction | |

### Enterprise Service Bus

:::tip[Definition]
The **ESB** (*Enterprise Service Bus*) is a **communication system** that supports interaction between the components of an information system, usually with a **publish/subscribe** model.
:::

It offers **message routing**, **message transformation**, **secure communication** and an extensible architecture. The integration is loose, because components only exchange messages with the bus.

### No More Interfaces

Traditional services relied on heavy, often proprietary protocols (SOAP, ESB). The focus then moved **from interfaces** (IDL, WSDL) **to communication and conversation** (protocols):

- The **Web** is the de facto communication infrastructure, and a programmable platform for distributed applications.
- **REST** is the prevailing architectural style. It implements a client/server model based on **resources**, with HTTP as the glue: methods, hypermedia controls, media types.
- On request, a resource transfers a **representation of its state** to the client. A client can transfer a proposed representation to a resource. Representations include **links** that lead to further application state.

SOA then evolved in two directions: **microservices**, single-concern services usually packaged in containers, and [serverless](../07-serverless/), where a platform runs functions and allocates resources only while they execute.

## The Monolith

In a monolith, the **business logic** is at the core, implemented by modules. Around it, **adapters** interface with the outside: database access, messaging, web components that expose APIs or a UI. The running example is a **taxi-hailing application**:

![](../../../../assets/cloud-computing/monolith-taxi.png)

The architecture may be **logically modular**, but the application is **packaged and deployed as one unit**, e.g. a WAR file on Tomcat.

:::note[Beyond the slides: when a monolith works well]
At the beginning a monolith is **simpler**: one project to open, one test run, one file to deploy, and scaling means running more copies behind a load balancer. The problems below appear when the application and the teams **grow**.
:::

### Issues of Large Monoliths

- **Hard to maintain and evolve**.
- **Dependency hell**: adding or updating a library makes the system inconsistent.
- **A change in one module requires rebooting everything**.
- **Suboptimal deployment**: a CPU-intensive module would need compute-optimized instances, a memory-intensive one memory-optimized instances, but they are deployed together.
- **Technology lock-in** for developers.
- **Reliability**: a bug in any module, such as a memory leak, can bring down the whole process.

## Microservices

:::tip[Definition]
The **microservice architectural style** develops a single application as a **suite of small services**, each **running in its own process** and communicating with **lightweight mechanisms**, often an HTTP resource API. Services are built around **business capabilities** and are **independently deployable** by fully automated machinery, with a minimum of centralized management (after Lewis and Fowler).
:::

In short, a microservices architecture **puts each element of functionality into a separate service** and **makes each service an independent unit of deployment**.

![](../../../../assets/cloud-computing/microservices-taxi.png)

- Each microservice is a **mini-application** that exposes an **API** for other services or a **web UI**.
- At runtime, each instance is often a **cloud VM or a Docker container**.
- Clients go through an **API gateway**, responsible for load balancing, caching, access control, API metering and monitoring.

### Microservices vs Services

Traditional services tend to be large and monolithic. Microservices are **small, focused on doing one thing well**, autonomous and independent.

**How small?** Small enough to be handled by **a single cross-functional team**, in one business area, and not to feel "big".

**Advantages**: composability, replaceability, lower-risk deployment of small pieces, **selective scaling**, resilience, and maintainability aligned with the structure of the organization.

### Design Principles

| Prefer | Over | Why |
| --- | --- | --- |
| **High cohesion, low coupling** | The opposite | Related things change together, the rest is not affected |
| **Asynchronous** | Synchronous | The caller does not block, and does not need the other side to be up |
| **Choreography** | Orchestration | No central component that knows and controls everything |

They also follow the **single responsibility principle**: every module is responsible for a single part of the functionality, and entirely encapsulates it.

:::note[Beyond the slides: orchestration vs choreography]
Take an order that needs a payment and then a shipment.

- **Orchestration**: a central service calls payment, waits, then calls shipping. The flow is easy to read in one place, but the orchestrator is coupled to everyone and is a critical point.
- **Choreography**: the order service publishes *Order Created*. Payment reacts and publishes *Payment Completed*. Shipping reacts to that. Nobody is in charge and new services can join by subscribing, but the overall flow is not written anywhere, so it is harder to follow and debug.
:::

### Microservices vs SOA

On the surface they are similar: both consist of a set of services. Microservices can be seen as **SOA without the commercialization and the perceived baggage** of web service specifications (WS-*) and of the ESB.

| | SOA | Microservices |
| --- | --- | --- |
| **Protocols** | WS-*, SOAP | Lightweight: REST, simple messaging |
| **Integration logic** | In the **ESB** | In the **services**: *smart endpoints, dumb pipes* |
| **Data** | Canonical, enterprise-wide schema | **Database per service** |
| **Coordination** | Mostly orchestration | Mostly **choreography** |
| **Service size** | Tends to be large | Small, one business capability |
| **Typical goal** | Integrate and reuse existing enterprise applications | Structure **one application** for fast, independent delivery |

## Characteristics

The slides present Fowler's characteristics progressively. The original article lists **nine**:

| Characteristic | Meaning |
| --- | --- |
| **Componentization via services** | A component is replaceable and upgradeable on its own. Libraries are linked in memory, **services are out of process**, so they can be deployed independently |
| **Organized around business capabilities** | Teams are cross-functional and built around "payments", "orders", "shipping", not around frontend, backend and database |
| **Products, not projects** | A team owns the software for its whole life: Amazon's *"you build it, you run it"* |
| **Smart endpoints and dumb pipes** | Logic is in the services. The channel only transports |
| **Decentralized governance** | Each team chooses its tools and libraries. Collaboration through events and choreography |
| **Decentralized data management** | Each service owns its data, often its own database |
| **Infrastructure automation** | CI/CD, containers, [Infrastructure as Code](../11-devops/#infrastructure-as-code), automated monitoring and scaling |
| **Design for failure** | Any call can fail, so clients must degrade gracefully, and monitoring is essential |
| **Evolutionary design** | Getting boundaries right is difficult, so it must be **easy to refactor** them |

:::caution[Slides 13-17]
The slides show six of these nine headings and leave out *componentization via services*, *smart endpoints and dumb pipes* and *design for failure*. Since the article is a mandatory reading, learn all nine.
:::

Behind *business capabilities* there is **Conway's law**: an organization that designs a system produces a design whose structure copies its own communication structure. Layered teams (UI, backend, DBA) produce layered applications, where even a simple change crosses three teams.

![](../../../../assets/cloud-computing/microservices-teams.png)

With microservices, each small, autonomous team has its **own code repository** and its **own deployment pipeline**.

### Three Pillars

The goal is the **rapid, frequent and reliable delivery** of software. The architecture is only one of the three things needed:

| Pillar | Content |
| --- | --- |
| **Process** | [DevOps](../11-devops/), continuous delivery and deployment, automated tests, IaC |
| **Organization** | Small, autonomous, cross-functional teams that own services **end-to-end** (dev + ops + QA) |
| **Architecture** | Microservices: decoupled, independently deployable, with heterogeneous technologies |

## Data Management

**Each service has its own database schema.**

![](../../../../assets/cloud-computing/database-per-service.png)

- It goes against the idea of an **enterprise-wide data model**.
- It often **duplicates** some data.
- It is what **ensures loose coupling**: nobody else depends on the schema, which can change freely.

Each service can also choose the **type of database** best suited to its needs: this is **polyglot persistence**. In the taxi example, driver management must find drivers near a passenger, so it needs efficient geo-queries.

**The price**: business transactions that update several entities are trivial with one database, but here they touch **several databases owned by different services**. Distributed transactions are usually not an option, because many NoSQL databases and brokers do not support them. The solution is **eventual consistency**, more demanding for developers. The techniques (saga, transactional outbox, event sourcing, CQRS) are in [Data Patterns](../10-microservices-patterns/#data-patterns).

## Scaling

The **scale cube** describes three ways to scale an application:

![](../../../../assets/cloud-computing/scale-cube.png)

| Axis | Technique | Meaning |
| --- | --- | --- |
| **X** | Horizontal duplication | Multiple **identical copies** behind a load balancer: scale by cloning |
| **Y** | Functional decomposition | **Different services** for different functions: scale by splitting different things |
| **Z** | Data partitioning | Each server handles only **a subset of the data**: scale by splitting similar things |

**Microservices are an application of Y-axis scaling**. The axes combine: once the application is split, each service can run several copies (X) and partition its data (Z). A monolith can only move on X and Z, and always as a whole.

## Benefits

1. **Tackles complexity**: the application is broken into manageable services, each with a well-defined boundary (an RPC or message-driven API). They are faster to develop and easier to understand.
2. **Independent development**: a team focuses on one service and freely chooses its technologies (**polyglot**), as long as it honors the API contract. Since services are small, rewriting an old one is feasible.
3. **Independent deployment**: local changes need no coordination and go out as soon as they are tested. This makes **continuous deployment** possible, and techniques such as A/B testing.
4. **Independent scaling**: only as many instances as each service needs, on the hardware that suits it. For example, CPU-intensive image processing on compute-optimized EC2 instances and an in-memory database on memory-optimized ones.

## Drawbacks

1. **The name**: it puts too much emphasis on size. Small services are a means, the goal is to decompose enough to allow agile development and deployment.
2. **Distributed system complexity**: developers must choose an inter-process communication mechanism and handle **partial failure**, since the destination may be slow or unavailable. In a monolith it was a method call.
3. **Partitioned databases**: no simple transactions, eventual consistency.
4. **Testing**: testing a service requires launching the services it depends on, or configuring **stubs** for them.
5. **Changes spanning several services**: if A depends on B and B on C, the rollout must be planned: first C, then B, finally A. Fortunately, most changes affect only one service.
6. **Deployment**: many services, each with several instances, to configure, deploy, scale and monitor. A **service discovery** mechanism is needed. Manual operations do not scale to this level.

Deployment therefore needs **control by developers** and a **high level of automation**. Two ways: an off-the-shelf **PaaS**, such as Cloud Foundry, or your own platform, typically **Kubernetes** with Docker containers.

:::note[Beyond the slides: why remote calls multiply failures]
If a request needs a chain of synchronous calls, all the services must be up at the same time, so their availabilities **multiply**. With 10 services at 99.9% each:

$$0.999^{10} \approx 0.990$$

The user sees about 99%, i.e. roughly ten times the downtime of a single service. This is why timeouts, circuit breakers and asynchronous communication are so important.
:::

## Data and Scalability Compared

This comparison was an open question in a [past exam](../../esami/past-partial-exam/#2-microservices).

| | Monolith | Microservices |
| --- | --- | --- |
| **Database** | One, shared by all modules | One **per service**, possibly of different types |
| **Transactions** | Local, ACID | Distributed: sagas, compensations |
| **Consistency** | Immediate | **Eventual** |
| **Queries across entities** | SQL join | API composition or CQRS views |
| **Duplicated data** | Little | Frequent, kept aligned with events |
| **Unit of scaling** | The whole application | **The single service** |
| **Scaling axes** | X and Z | X, **Y** and Z |
| **Hardware** | The same for every module | Suited to each service |
| **Operations** | One thing to deploy and monitor | Many: discovery, orchestration, tracing |

## Adoption

The O'Reilly survey quoted in the slides (2020) says:

- **92%** of respondents had at least some success, 54% were "mostly successful", fewer than 10% reported complete success.
- 61% had used microservices for at least a year, 28% for at least three.
- 74% said their teams **own the whole build-test-deploy-maintain lifecycle**. They succeed 18% more often than the others.
- Using **containers** is one of the strongest predictors of success.

## When to Use Microservices

Martin Fowler's advice:

- **Do not even consider microservices** unless you have a system that is **too complex to manage as a monolith**.
- The majority of software systems should be built as a **single monolithic application**.
- Pay attention to **good modularity** within that monolith, without separating it into services.

![](../../../../assets/cloud-computing/microservice-premium.png)

With **low complexity**, the extra baggage of microservices reduces productivity: this cost is the **microservice premium**. As complexity grows, the productivity of the monolith falls quickly, while the lower coupling of microservices limits the loss. The skill of the team still outweighs either choice.

:::caution[No silver bullet]
The slides ask whether microservices are *the anti-pattern of the future*: adding complexity in search of simplicity. If services are too coupled, the result is a **distributed monolith**, with the drawbacks of both styles.
:::

## From the KPMG Seminar

The seminar on e-learning (*Nolan Norton Italia*, December 2025, slides in Italian) shows how companies move away from monoliths. Two real cases:

| | Case 1: integration architecture | Case 2: redesign to microservices |
| --- | --- | --- |
| **Starting point** | A system that manages documents and processes, built as a monolith | 4 monolithic web applications |
| **Work** | Assessment, then **comparison of two target architectures**: event-driven microservices or a workflow engine (BPM) | Functional and technical analysis (static and dynamic), then design of the services |
| **Lesson** | Microservices are **an option to be evaluated**, not the automatic answer | Three kinds of services: **application**, **core** (data persistence), **infrastructure** (API management, transactions) |

In both, the transition is gradual, with the [strangler pattern](../10-microservices-patterns/#refactoring-a-monolith): old and new coexist, and one process at a time is moved.

## Mandatory Readings

### Lewis and Fowler

The definition and the [nine characteristics](#characteristics) come from this article. The points that the slides do not cover:

- **Libraries vs services**. Services give independent deployment and explicit interfaces. The cost: remote calls are slower, so APIs must be **coarser-grained**, and moving responsibilities between services is harder.
- **Chatty communication**. Turning the in-memory calls of a monolith one by one into remote calls gives poor performance. Fine-grained calls must be replaced by coarser ones.
- **Governance by tools, not by documents**. Teams share proven code and use patterns such as **Tolerant Reader** and **Consumer-Driven Contracts** to let interfaces evolve.
- **Different models of the same concept**. A "customer" is not the same thing for sales and for support. This is why data models are decentralized, following DDD's [bounded contexts](../10-microservices-patterns/#decompose-by-subdomain).
- **Design for failure**. Circuit breaker, bulkhead and timeout. Netflix's Simian Army causes failures on purpose, even in production, to verify resilience.
- **Synchronous calls**: a chain of them multiplies downtime. Limit them or go asynchronous.
- **Is this the future?** The authors are cautiously optimistic: the true consequences of an architecture show up years later. Boundaries are hard to get right, and complexity may simply move into the connections. A reasonable path is to **start with a modular monolith** and split it later.

### Richardson

The slides on the taxi application, benefits and drawbacks follow this text closely, so the sections above already cover it. The rest of his ebook (API gateway, IPC, service discovery, event-driven data, deployment, refactoring) is in the [next page](../10-microservices-patterns/).

### Dragoni et al.

The paper gives compact, formal definitions:

| Term | Definition |
| --- | --- |
| **Monolith** | An application whose **modules cannot be executed independently** |
| **Microservice** | A **cohesive, independent process** interacting via **messages** |
| **Microservice architecture** | A distributed application where **all modules are microservices** |

Each problem of monoliths has a matching answer:

| Problem of the monolith | Answer of microservices |
| --- | --- |
| Hard to maintain, bugs take long to find | Small code bases limit the scope of a bug |
| Dependency hell | Gradual transition: the new version runs next to the old one |
| Any change restarts the whole application | Only the modified service restarts |
| One deployment environment, a compromise for everyone | Containers: each service has its own configuration |
| Scaling means replicating everything | Only the loaded service is replicated |
| Technology lock-in | The only constraint is the communication technology |

**Characteristics** of microservices: **size** (one business capability, split if it grows too much), **bounded context** (related functionality in one service) and **independency** (services interact only through published interfaces). Of the system: **flexibility**, **modularity**, **evolution**.

**Compared to SOA**: microservices are a second iteration of it, which removes unnecessary complexity to build services with a single function. They fit **choreography** better than the orchestration typical of SOA.

**Impact on quality attributes**, useful for an open question:

| Attribute | Impact |
| --- | --- |
| **Availability** | Smaller components are easier to keep correct, but more services mean more integration faults |
| **Reliability** | The weak point is the **network**: message passing is less reliable than in-memory calls |
| **Maintainability** | Improves: loose coupling, and *you build it, you run it* |
| **Performance** | Gets worse: network latency is much higher than memory access. Good boundaries reduce the damage |
| **Security** | Gets worse: larger attack surface, encryption overhead, third-party authentication |
| **Testability** | Each service is easier to test in isolation, **integration testing** becomes hard |

**Open challenges**: dependability (interfaces are often described only informally), and **trust and security**, since services tend to trust each other too much.

### Killalea: the Hidden Dividends

Microservices are not for every company and the journey is not easy. Those who take it should also collect the **less obvious** benefits:

| # | Dividend | In practice |
| --- | --- | --- |
| 1 | **Permissionless innovation** | Others can build on your APIs **without asking you**. A test: few cross-team meetings, many experiments |
| 2 | **Enable failure** | Failures of single services are expected, **cascading failure must be impossible**. Tools: caching, throttling, load shedding, back-off |
| 3 | **Disrupt trust** | Knowing everyone personally does not scale (Dunbar's number). Trust is replaced by **autonomy and accountability**: APIs with **SLAs** |
| 4 | **You build it, you own it** | A team is responsible for a service from design to operation, in daily contact with customers |
| 5 | **Accelerate deprecations** | The call volume of a service is visible, competing versions can coexist, unused services can be retired |
| 6 | **End centralized metadata** | Consumers do not know how data is stored: the persistence can be replaced **without anyone noticing** |
| 7 | **Concentrate the pain** | Strict compliance only on the **few services** that handle critical data. The others are free to innovate |
| 8 | **Test differently** | Think about tests at design time and test **the interface** first. Smoke tests and phased deployment |

:::caution[Slide 34: who said it]
The slide attributes the "you build it, you own it" quote to Jim Gray. In the article, the words are by **Werner Vogels**, CTO of Amazon, in a conversation *with* Jim Gray published in 2006.
:::

**Warning signs**: you are probably **not** doing microservices if

- different services need **coordinated deployments**
- you ship **client libraries**
- a change in one service requires changes in others
- services **share a persistence store**, or you cannot change yours without anyone caring
- engineers need to know other teams' schemas
- compliance controls apply uniformly to all services
- your infrastructure **is not programmable**, or you cannot deploy and roll back with one click

## Self-Test

**1.** Define the microservice architectural style.

<details>
<summary>Solution</summary>

A single application developed as a suite of small services, each running in its own process, communicating with lightweight mechanisms, built around business capabilities and independently deployable by automated machinery.

</details>

**2.** What is the difference between microservices and SOA?

<details>
<summary>Solution</summary>

Both are made of services. Microservices drop WS-* and the ESB: they use lightweight protocols, put the logic in the endpoints, give each service its own database instead of a canonical schema, and prefer choreography.

</details>

**3.** List the nine characteristics described by Lewis and Fowler.

<details>
<summary>Solution</summary>

Componentization via services, organized around business capabilities, products not projects, smart endpoints and dumb pipes, decentralized governance, decentralized data management, infrastructure automation, design for failure, evolutionary design.

</details>

**4.** Why does each microservice have its own database? What are the consequences?

<details>
<summary>Solution</summary>

To guarantee loose coupling: the schema is private and can evolve freely, and each service can choose the most suitable technology (polyglot persistence). Consequences: duplicated data, no ACID transactions across services, eventual consistency, harder queries.

</details>

**5.** Explain the scale cube. Which axis corresponds to microservices?

<details>
<summary>Solution</summary>

X: identical copies behind a load balancer. Y: functional decomposition into different services. Z: data partitioning. Microservices are **Y-axis** scaling, and each service can then also scale on X and Z.

</details>

**6.** List three drawbacks of microservices.

<details>
<summary>Solution</summary>

For example: the complexity of a distributed system (IPC, partial failures), the partitioned database with eventual consistency, more complex testing, changes spanning several services, complex deployment that needs service discovery and automation.

</details>

**7.** In which situations is a microservices approach NOT beneficial?

<details>
<summary>Solution</summary>

When the system is simple enough for a monolith (you pay the *microservice premium* for nothing), when boundaries are not clear yet and you start directly with microservices, when the organization is not ready (no automation, no autonomous teams), or when the team lacks experience.

</details>

**8.** What is "permissionless innovation"?

<details>
<summary>Solution</summary>

The possibility for others to build new things on top of a service's APIs without asking permission or coordinating with its owners. A sign that it works is a low number of meetings between teams.

</details>

**9.** Two services write to the same database tables. Why is this a warning sign?

<details>
<summary>Solution</summary>

They are coupled through the schema: a change made by one can break the other, so they must be coordinated and deployed together. Independence, the point of the architecture, is lost.

</details>

**10.** How do microservices affect performance and security?

<details>
<summary>Solution</summary>

Both tend to get worse. Performance, because network calls replace in-memory calls. Security, because the attack surface grows and communication must be encrypted and authenticated.

</details>

## Glossary

- **SOA** - Architectural style based on reusable services instead of a monolith.
- **ESB** - Bus that routes and transforms messages between the components of an information system.
- **Monolith** - Application packaged and deployed as a single unit.
- **Microservice** - Small, autonomous service focused on one business capability.
- **API gateway** - Single entry point for clients, in front of the services.
- **Cohesion / coupling** - How related the content of a service is, and how much services depend on each other.
- **Choreography** - Services react to events, with no central controller.
- **Orchestration** - A central component directs the others.
- **Polyglot persistence** - Different types of databases for different services.
- **Eventual consistency** - Data becomes consistent after some time, not immediately.
- **Scale cube** - Model of scaling along X (clones), Y (functions), Z (data).
- **Conway's law** - Systems mirror the communication structure of the organization that designs them.
- **Microservice premium** - Extra cost of microservices, worth paying only above a certain complexity.
- **Distributed monolith** - Services so coupled that they must be deployed together.
