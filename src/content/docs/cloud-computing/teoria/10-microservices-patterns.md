---
title: Microservices Patterns
description: Patterns and pattern languages, 4+1 view and hexagonal architecture, decomposition, inter-process communication, circuit breaker, API gateway, service discovery, saga, deployment and refactoring.
sidebar:
  order: 10
---

:::note[Source]
Topic 02, slides *Microservices Patterns*, based on Chris Richardson's book. The slides stop at communication patterns. API gateway, service discovery, data, deployment and refactoring come from Richardson's ebook *Microservices: From Design to Deployment*, which is **learning material on e-learning**. The full catalog is on [microservices.io](https://microservices.io/patterns/index.html).
:::

The running example is **FTGO** (*Food To Go*), an online food delivery application: consumers place orders, restaurants prepare them, couriers deliver them.

## Why Leave the Monolith

With a monolith, **multiple teams commit to the same repository**, even when they work on different functional areas. The consequences:

- **Communication and coordination overhead**: developers must synchronize constantly.
- Changes interfere with each other and development slows down.
- The deployment pipeline is slow and cumbersome.

The result is a **large, complex, unreliable** application that is **difficult to maintain**: one small bug can break everything, and adding features becomes risky. With microservices each team has its own repository, pipeline and stack ([Three Pillars](../09-microservices/#three-pillars)).

## Patterns and Pattern Languages

:::tip[Definition]
A **pattern** is a **reusable solution** to a **recurring problem** within a **specific context**. A *software* pattern solves an architectural or design problem with a set of collaborating software components.
:::

A **pattern language** is a set of complementary, related patterns that together give coherence to an architecture.

**Why they matter**: they capture proven solutions, stress the **context** (when a solution is appropriate and when it is not), make **trade-offs explicit** and give a **shared vocabulary**.

### Pattern Structure

| Section | Content |
| --- | --- |
| **Forces** | The issues, constraints and trade-offs to address. They often **conflict**, and their importance depends on the context |
| **Resulting context** | The consequences: **benefits** (forces resolved), **drawbacks** (forces unresolved), **issues** (new problems introduced) |
| **Related patterns** | The relationships with other patterns |

**Example of conflicting forces**: we want code that is both easy to understand and fast. Reactive programming improves performance, but makes code harder to read.

The value of the resulting context is a **less biased view**: not only what a pattern solves, but also what it costs.

**Five types of relationships**:

| Relationship | Meaning |
| --- | --- |
| **Predecessor** | A pattern that motivates the need for this one |
| **Successor** | A pattern that solves an issue introduced by this one |
| **Alternative** | A different solution to the same problem |
| **Generalization** | A more general solution |
| **Specialization** | A specialized form of a pattern |

:::note[Beyond the slides: an example of each]
Take *Microservice architecture*. Its **alternative** is *Monolithic architecture*. *Database per service* is a **successor**: it answers a question that microservices raise. In turn, *Database per service* is the **predecessor** of *Saga*, needed because there are no more shared transactions. *Service instance per container* is a **specialization** of *Service instance per host*.
:::

### Three Groups of Microservice Patterns

![](../../../../assets/cloud-computing/microservice-pattern-map.png)

| Group | Problems solved | Examples of areas |
| --- | --- | --- |
| **Application patterns** | Faced by **developers** | Decomposition, database architecture, querying, data consistency, testing |
| **Application infrastructure patterns** | Infrastructure issues that **also impact development** | Cross-cutting concerns, security, communication style, reliability, transactional messaging, observability |
| **Infrastructure patterns** | Mostly **outside development** | Deployment, discovery, external API |

## Software Architecture

### The 4+1 View Model

Describes a system with **multiple complementary views**, each for different stakeholders. It reduces ambiguity and makes sure that functional and non-functional requirements are covered.

![](../../../../assets/cloud-computing/view-model-4-1.png)

| View | Shows | Elements | Relations |
| --- | --- | --- | --- |
| **Logical** | What developers create | Classes and packages | Relationships between them |
| **Implementation** | What the build system produces | Modules (JARs), components (WARs, executables) | Dependencies |
| **Process** | Running components | Processes | Inter-process communication |
| **Deployment** | Processes on "machines" | Machines and processes | Networking |
| **+1: Scenarios** | **Animate** the views | Connect and validate the other four | |

### Hexagonal Architecture

:::tip[Definition]
The **hexagonal architecture** places the **business logic at the center**. It communicates with the outside only through **ports**, implemented or invoked by **adapters**.
:::

![](../../../../assets/cloud-computing/hexagonal-architecture.png)

- A **port** defines a **set of operations**: it is how the business logic interacts with what is outside.
- An **inbound adapter** handles requests from outside and invokes an **inbound port**. Examples: a REST controller, a message consumer.
- The business logic invokes an **outbound port**, implemented by an **outbound adapter** that calls something external. Examples: a DAO for the database, a message producer.

It appears primarily in the **logical view**.

:::note[Beyond the slides: why it is worth it]
The dependencies point **inward**: adapters know the business logic, not the other way round. You can replace MySQL with MongoDB, or REST with messaging, by writing a new adapter. You can also test the business logic with fake adapters, without a database. It is the alternative to the layered architecture, where the logic depends on the persistence layer. Each microservice is usually designed as a hexagon.
:::

### Monolith and Microservices as Patterns

- **Monolithic architecture**: structure the application as a **single executable/deployable component**.
- **Microservice architecture**: structure the application as a **collection of loosely coupled, independently deployable services**.

The two styles differ in the **implementation view**, i.e. in how many deployable components there are, not in the functionality.

A **service** is a **standalone, independently deployable** software component that implements some useful functionality. All interactions go **through its API**, which encapsulates the implementation. This loose coupling allows the implementation to change **without impacting clients**, and improves maintainability and testability.

## Defining a Microservice Architecture

*More art than science*, but there is a three-step process. It is iterative.

### Step 1: Identify the System Operations

An application exists to handle requests, so first distill the requirements (user stories) into the key requests.

:::tip[Definition]
A **system operation** is an **abstraction of a request** that the application must handle.
:::

![](../../../../assets/cloud-computing/architecture-step-1.png)

This has two parts:

1. Create the **high-level domain model**: the key classes, which give the vocabulary to describe the operations. It is found by **analyzing the nouns** in stories and scenarios, and by talking to domain experts.
2. Identify the **system operations** (starting from the **verbs**) and describe their behavior in terms of the domain model.

![](../../../../assets/cloud-computing/ftgo-domain-model.png)

There are two types of operations:

- **Commands**: create, update and delete data.
- **Queries**: read data.

They will become REST, RPC or messaging endpoints, but for now it is useful to think of them abstractly. Each is specified with parameters, return value, **preconditions** and **postconditions**:

| | |
| --- | --- |
| **Operation** | `acceptOrder(restaurantId, orderId, readyByTime)` |
| **Actor / story** | Restaurant / *Accept Order* |
| **Returns** | Nothing |
| **Preconditions** | `order.status` is `PENDING_ACCEPTANCE`. A courier is available to deliver the order |
| **Postconditions** | `order.status` is `ACCEPTED`. `order.readyByTime` is set. The courier is assigned to the order |

### Step 2: Decompose into Services

![](../../../../assets/cloud-computing/architecture-step-2.png)

The result must be services **organized around business concepts, not technical ones**. There are two main strategies.

#### Decompose by Business Capability

:::tip[Definition]
A **business capability** is something that a business does to generate value: *what* it does, not *how*.
:::

Capabilities are found by analyzing the organization's **purpose, structure, processes and areas of expertise**. Good starting points are the **organization structure** (groups often match capabilities) and the **high-level domain model** (capabilities often match domain objects). The process is iterative.

![](../../../../assets/cloud-computing/ftgo-business-capabilities.png)

The mapping is **not one-to-one**:

- *Supplier management* gives two services, since couriers and restaurants are very different suppliers.
- *Order taking and fulfillment* gives three services, one for each phase.
- All the *accounting* capabilities give a single service, for now.

:::note[Beyond the slides: why capabilities are a good criterion]
They are **stable**. How a bank takes a deposit has changed from the counter to the app, but the capability "take deposits" has always existed. Services built on capabilities therefore need to be restructured less often.
:::

#### Decompose by Subdomain

**Domain-Driven Design** (DDD) builds complex applications around an **object-oriented domain model**, which:

- captures knowledge about the domain in a form that can be used to solve problems
- defines the vocabulary shared by the team, the **ubiquitous language**
- is closely mirrored in the implementation.

| Concept | Meaning |
| --- | --- |
| **Subdomain** | A part of the domain, i.e. of the application's **problem space**. Found by identifying the areas of expertise |
| **Bounded context** | The **scope of a domain model**, including the code that implements it. With microservices, it is a service or a set of services |

The pattern: **define a service for each subdomain**, each with its own domain model.

![](../../../../assets/cloud-computing/ftgo-subdomains.png)

DDD and microservices fit together well:

- Subdomains and bounded contexts map naturally to services.
- The team that owns a service corresponds to the team that owns a domain model.
- Separate models eliminate **god classes**, large classes used throughout the application (accounts in a bank, orders in e-commerce) that would otherwise tie everything together.

:::note[Beyond the slides: how a god class disappears]
In a monolith, `Order` contains everything: items, delivery address, courier, payment status, kitchen ticket. Splitting by subdomain, each service has **its own, smaller version**: for the Delivery Service an order is a *Delivery* with an address and a courier, for the Kitchen Service it is a *Ticket* with dishes and a time, for Accounting it is an amount to bill. They share only an identifier.
:::

**The final result is likely to be similar with both strategies.**

| | Business capability | Subdomain |
| --- | --- | --- |
| **Point of view** | *What* the business does | How the business works **internally** |
| **Origin** | Business architecture | Domain-Driven Design |
| **Services shaped around** | Capabilities | Domain logic |

### Step 3: Define APIs and Collaborations

![](../../../../assets/cloud-computing/architecture-step-3.png)

1. **Assign each system operation to a service**.
2. If a service cannot do everything alone, decide **how services collaborate**. This usually requires **additional operations**: to handle `createOrder()`, the Order Service calls `verifyOrder()` on the Restaurant Service and `createTicket()` on the Kitchen Service.
3. Choose the **communication mechanisms**.

## Inter-Process Communication

In a monolith, modules call each other with method calls. Services are separate processes, so they need an **IPC** mechanism.

### Interaction Styles

| | One-to-one | One-to-many |
| --- | --- | --- |
| **Synchronous** | Request/response | Not applicable |
| **Asynchronous** | Notification (one-way), request/async response | Publish/subscribe, publish/async responses |

- **Synchronous**: the client expects a timely response and may block while waiting.
- **Asynchronous**: the client does not block, and the response, if any, may arrive later.

### Technologies and Formats

| | Options |
| --- | --- |
| **Synchronous** | HTTP-based **REST**, **gRPC**, Thrift |
| **Asynchronous** | Message-based: **AMQP**, STOMP |
| **Text formats** | **JSON**, XML: human-readable and self-describing, but verbose and slower to parse |
| **Binary formats** | **Avro**, **Protocol Buffers**: compact and fast, not human-readable |

### APIs and Their Evolution

An API is a **contract** between a service and its clients. The ebook recommends an **API-first** approach: write the interface definition (e.g. in OpenAPI), review it with the client developers and only then implement.

A change in the API cannot force all clients to update at the same moment, and during a rolling update **old and new versions run together**:

- **Minor, backward-compatible changes**: follow the **robustness principle**. The service provides default values for missing attributes, and clients ignore extra ones.
- **Major changes**: support **several versions** for some time, e.g. with the version number in the URL.

:::note[Beyond the slides: Richardson's REST maturity model]
From the ebook (Leonard Richardson, no relation to Chris):

| Level | The API uses |
| --- | --- |
| **0** | One endpoint, all requests with `POST` |
| **1** | **Resources**, but always `POST` |
| **2** | Resources and **HTTP verbs**: `GET`, `POST`, `PUT`, `DELETE` |
| **3** | **HATEOAS**: representations contain links to the allowed actions |
:::

### Remote Procedure Invocation

:::tip[Pattern]
**RPI** (*Remote Procedure Invocation*): a client invokes a remote operation exposed by a service with a **synchronous protocol**, such as REST or gRPC. The client perceives the call as **local**, while proxy and server handle serialization and networking.
:::

![](../../../../assets/cloud-computing/rpi-pattern.png)

- The **RPI proxy** is the client-side adapter that prepares the request.
- The **RPI server** is the service-side adapter that invokes the business logic.
- It separates the client's logic from the communication details, and fits the hexagonal architecture: the proxy is an outbound adapter, the server an inbound one.

| Benefits | Drawbacks |
| --- | --- |
| Simple and familiar, request/response is direct | Only the request/response style is supported directly |
| No intermediate broker | **Both must be running** for the whole exchange: lower availability |
| HTTP is firewall-friendly and easy to test | The client must know the **location** of the service: [discovery](#service-discovery) is needed |

### Circuit Breaker

**Whenever a service synchronously invokes another, it must protect itself.** If the other service does not respond, blocked requests occupy threads until none are left, and the failure **spreads to the caller**.

A robust RPI proxy combines:

1. **Network timeouts**: never block indefinitely, so resources are never tied up forever.
2. **A limit on outstanding requests** from a client to a service. When it is reached, further requests are probably pointless and should **fail immediately**.
3. The **circuit breaker** pattern.

:::tip[Pattern]
**Circuit breaker**: track successful and failed requests. If the **error rate exceeds a threshold**, trip the circuit, so that further attempts **fail immediately**. After a **timeout period**, try again and, if successful, **close** the circuit.
:::

| State | Behavior | Transition |
| --- | --- | --- |
| **Closed** | Requests pass, failures are counted | Too many failures → open |
| **Open** | Requests fail at once, without calling the service | Timeout elapsed → half-open |
| **Half-open** | A few test requests pass | Success → closed, failure → open |

:::note[Beyond the slides: states and fallback]
The slide describes the behavior without naming the states, but these are the usual names. The circuit breaker also protects the **failing service**, which can recover without being flooded.

What to return while the circuit is open? A **fallback**: cached data, a default value (e.g. an empty list of recommendations) or an error, if the data is essential. A product page without reviews is still useful, one without the product is not.
:::

:::caution[Slide 32: Hystrix]
The slide recommends **Netflix Hystrix**. The library is in **maintenance mode** and is no longer developed. On the JVM, Netflix itself points to **Resilience4j**. In Kubernetes, the pattern is often moved out of the code, into a **service mesh** such as Istio.
:::

### Asynchronous Messaging

:::tip[Pattern]
**Messaging**: the sender publishes a message to a **channel without waiting** for a response. The receiver consumes it independently, for loose coupling and non-blocking communication.
:::

![](../../../../assets/cloud-computing/messaging-pattern.png)

| Element | Role |
| --- | --- |
| **Message sender** (producer) | Serializes and sends the message |
| **Message channel** (queue or topic) | Decouples sender and receiver |
| **Message handler** (consumer) | Retrieves and processes messages |
| **Message** | A **header** (metadata) and a **body** |

It supports **retry**, **buffering** and **autonomous scaling**, and fits the hexagonal architecture: outbound port → channel → inbound port.

**Two types of channels**:

| | Point-to-point (**queue**) | Publish-subscribe (**topic**) |
| --- | --- | --- |
| **Delivery** | To **exactly one** consumer | To **all** attached consumers, each with its own copy |
| **Interaction** | One-to-one, e.g. **commands** | One-to-many, e.g. **events** |
| **Note** | Competing consumers: the first to read a message processes it | New subscribers do not require changes to the sender |
| **Examples** | RabbitMQ | Apache Kafka, RabbitMQ |

#### Asynchronous Request/Reply

Messaging can also implement request/reply without blocking:

![](../../../../assets/cloud-computing/async-request-reply.png)

1. The client sends to the **request channel** a message with a **message ID**, a **reply channel** and the body.
2. The service processes it and sends the response to that reply channel, with a **correlation ID equal to the original message ID**.
3. The client uses the correlation ID to know **which request** the response belongs to.

#### Messaging-Based Service API

| Style | The API defines |
| --- | --- |
| **Request/async response**: a reply is expected | Command message channel, types and formats of accepted **commands**, types and formats of **replies** |
| **One-way notification** (*fire and forget*): no reply | Command message channel, types and formats of accepted commands |

A service that publishes events also defines its event channel and the types of events.

#### Broker or Brokerless

![](../../../../assets/cloud-computing/broker-vs-brokerless.png)

| | Brokerless | Broker-based |
| --- | --- | --- |
| **How** | Services exchange messages directly (e.g. ZeroMQ) | Everything goes through a **message broker** (RabbitMQ, Kafka) |
| **Pros** | Lower latency, no component to manage and no bottleneck | Sender and receiver do not know each other and need **not be available at the same time**: messages are buffered |
| **Cons** | Services must know each other's locations and be up together | The broker must be highly available, and is an extra component to operate |

### Synchronous or Asynchronous?

| | RPI | Messaging |
| --- | --- | --- |
| **Coupling** | Client knows the service and its location | Client knows only the channel |
| **Availability** | Both must be up | The broker buffers messages |
| **Interaction styles** | Request/response | All of them |
| **Complexity** | Low, familiar | Higher: broker, correlation, **duplicate messages** |
| **Typical use** | Queries and external APIs | Commands and events between services |

:::note[Beyond the slides: idempotent consumers]
Brokers usually guarantee **at-least-once** delivery: after a failure, the same message can arrive twice. A handler must therefore be **idempotent**, or discard the IDs already processed. Otherwise the same order could be billed twice.
:::

## API Gateway

If clients called services directly:

- a page such as "product details" would need many requests over the Internet
- some services use protocols that are not web-friendly
- clients would know the internal structure, and services could no longer be split or merged.

:::tip[Pattern]
An **API gateway** is a server that is the **single entry point** into the system. It encapsulates the internal architecture and offers an API **tailored to each client**.
:::

It is similar to the *Facade* pattern, and it is responsible for:

- **Request routing**: forwarding a request to the right service.
- **API composition**: one client request, several internal calls, one aggregated response.
- **Protocol translation**: from HTTP or WebSocket to internal protocols.
- **Edge functions**: authentication, monitoring, load balancing, caching, rate limiting.

| Benefits | Drawbacks |
| --- | --- |
| Encapsulates the internal structure | One more **highly available component** to develop and manage |
| Fewer round trips, simpler client code | Risk of becoming a **development bottleneck**, if every change goes through it |

A variant is **Backends for Frontends**: a separate gateway for each kind of client (web, mobile, third parties). In Kubernetes, basic routing is done by an [Ingress](../../laboratorio/10-kubernetes-patterns-ingress/#ingress).

## Service Discovery

Instances have **dynamically assigned** network locations, and their set changes with autoscaling, failures and upgrades. A client cannot use a fixed address.

The key element is the **service registry**: a database with the locations of the available instances. It must be highly available and up to date. Examples: Netflix Eureka, etcd, Consul, Apache ZooKeeper.

**How a client finds a service:**

| | Client-side discovery | Server-side discovery |
| --- | --- | --- |
| **Who queries the registry** | The **client**, which chooses an instance | A **router/load balancer** |
| **Pros** | Fewer moving parts, application-specific balancing | Discovery is hidden from clients |
| **Cons** | Couples clients to the registry, logic to rewrite for each language | The router must be managed, unless the platform provides it |
| **Example** | Netflix Eureka + Ribbon | AWS ELB, **Kubernetes Services** |

**How an instance registers:**

| | Self-registration | Third-party registration |
| --- | --- | --- |
| **Who** | The instance itself, with periodic heartbeats | A separate **registrar** that observes the environment |
| **Pros** | Simple | Services are decoupled from the registry |
| **Cons** | Registration code in every service | One more component, unless the platform provides it |

**Kubernetes** offers server-side discovery and third-party registration out of the box: a [Service](../../laboratorio/06-kubernetes/#services) has a stable DNS name and IP, and the list of its Pods is updated automatically.

## Data Patterns

:::note[Beyond the slides]
This whole section is not in the slides, which only mention "eventual consistency, CQRS, etc.". It comes from the ebook and from the microservices.io catalog. It is the natural answer to a question on **data management in microservices**.
:::

**Database per service** creates two problems: **transactions** and **queries** that span several services.

### Saga

Two-phase commit is usually not an option: many NoSQL databases and brokers do not support it, and it reduces availability, since all participants must be up together (the CAP theorem forces a choice).

:::tip[Pattern]
A **saga** is a **sequence of local transactions**. Each one updates a single service and publishes an event or message that **triggers the next step**. If a step fails, **compensating transactions** undo the previous ones.
:::

**Example**: an order must not exceed the customer's credit limit.

1. The Order Service creates an order in state `NEW` and publishes *Order Created*.
2. The Customer Service receives the event, reserves the credit and publishes *Credit Reserved*.
3. The Order Service receives it and changes the order to `OPEN`.

If the credit is not enough, the Customer Service publishes *Credit Limit Exceeded* and the Order Service **cancels** the order: that is the compensation.

A saga is **not an ACID transaction**: it lacks isolation (other operations see intermediate states, such as `NEW`) and gives **eventual consistency**. It can be coordinated by **choreography**, as in the example, or by **orchestration**.

### Updating the Database and Publishing the Event Atomically

If the service crashes after writing to the database but before publishing the event, the system stays inconsistent. Three solutions:

| Technique | How | Drawback |
| --- | --- | --- |
| **Transactional outbox** | The event is inserted in an `EVENT` table **in the same local transaction** as the data. A separate process reads the table and publishes | Developers must remember to write the event |
| **Transaction log mining** | A process reads the **database log** and publishes the changes | Log format specific to each database, low-level events |
| **Event sourcing** | Only the **sequence of events** is stored. The current state is rebuilt by **replaying** them | A different programming style, queries need CQRS |

### Queries

| Pattern | How | When |
| --- | --- | --- |
| **API composition** | A component calls the services that own the data and joins the results in memory | Simple cases |
| **CQRS** (*Command Query Responsibility Segregation*) | Separates writes from reads: a **read-only view**, already joined, is kept up to date by **subscribing to events** | Complex or frequent queries. The view may lag behind |

## Deployment Patterns

| Pattern | Benefits | Drawbacks |
| --- | --- | --- |
| **Multiple service instances per host** | Efficient, fast to start | Little isolation, no resource limits, operations must know every technology |
| **Service instance per VM** | Strong isolation, mature cloud features, the VM hides the technology | Heavy: OS overhead, slow to build and start |
| **Service instance per container** | Isolated and **lightweight**, fast to build and start, resource limits | Shared kernel, infrastructure to manage |
| **Serverless** | No infrastructure, pay per request | Stateless and short executions, cold start |

Kubernetes is the typical platform for the container pattern. For the details, see [virtualization](../03-virtualizzazione/) and [serverless](../07-serverless/).

## Refactoring a Monolith

**Do not** rewrite everything from scratch (*Big Bang rewrite*): it is extremely risky.

:::tip[Pattern]
**Strangler application**: build new microservices **around** the monolith, which shrinks little by little until it disappears or becomes just another service. The name comes from the strangler fig, a plant that grows around a tree.
:::

Three strategies, usually combined:

1. **Stop digging**: new functionality goes into a **new service**, not into the monolith. A **request router** sends new requests to the service and old ones to the monolith. The **glue code** that integrates them is also called **anti-corruption layer**, because it keeps the concepts of the old model out of the new one.
2. **Split frontend and backend**: separate the presentation layer from business logic and data access. A partial solution, which gives two smaller applications.
3. **Extract services**: turn existing modules into services. Start with a few that are **easy to extract**, to gain experience. Then prefer those that **change often** or have **special resource requirements**. First define a coarse-grained interface between module and monolith, then move the module into its own process.

## Pattern Summary

| Problem | Patterns |
| --- | --- |
| How to split the application? | Decompose by business capability, by subdomain |
| How do services communicate? | RPI, messaging |
| How to survive the failure of others? | Circuit breaker, timeout, fallback |
| How do clients access the system? | API gateway, backends for frontends |
| Where is the service? | Client-side or server-side discovery, service registry |
| How to keep data consistent? | Database per service, saga, transactional outbox, event sourcing |
| How to query distributed data? | API composition, CQRS |
| How to deploy? | Instance per container, per VM, serverless |
| How to understand what happens? | Log aggregation, application metrics, distributed tracing, health check API |
| How to migrate? | Strangler application, anti-corruption layer |

The [final project](../../progetto/) requires **at least one** of these patterns.

## Self-Test

**1.** Define a pattern and list the three most valuable sections of its description.

<details>
<summary>Solution</summary>

A reusable solution to a recurring problem in a specific context. **Forces** (issues and trade-offs), **resulting context** (benefits, drawbacks, new issues), **related patterns**.

</details>

**2.** What are the five relationships between patterns?

<details>
<summary>Solution</summary>

Predecessor, successor, alternative, generalization, specialization.

</details>

**3.** What are the views of the 4+1 model? What is the "+1"?

<details>
<summary>Solution</summary>

Logical, implementation, process, deployment. The +1 is the **scenarios**, which connect and validate the other four.

</details>

**4.** Explain ports and adapters.

<details>
<summary>Solution</summary>

A port is a set of operations through which the business logic interacts with the outside. An inbound adapter handles external requests and invokes an inbound port. An outbound adapter implements an outbound port and invokes external systems, e.g. a database. The logic does not depend on technologies.

</details>

**5.** Describe the three steps to define a microservice architecture.

<details>
<summary>Solution</summary>

(1) Identify the system operations, commands and queries, from the requirements, with a high-level domain model. (2) Decompose into services, by business capability or by subdomain. (3) Assign the operations to services and define APIs, collaborations and communication mechanisms.

</details>

**6.** What is a bounded context, and how does it relate to services?

<details>
<summary>Solution</summary>

The scope of a domain model, including the code that implements it. With microservices, each bounded context is a service or a set of services.

</details>

**7.** A service calls another that has become very slow. What can happen, and how do you avoid it?

<details>
<summary>Solution</summary>

Blocked calls occupy all the threads and the caller also becomes unavailable: a cascading failure. It is avoided with timeouts, a limit on outstanding requests and a circuit breaker, with a fallback.

</details>

**8.** What is the difference between a queue and a topic?

<details>
<summary>Solution</summary>

A queue (point-to-point) delivers each message to exactly one consumer: suitable for commands. A topic (publish-subscribe) delivers a copy to all subscribers: suitable for events.

</details>

**9.** In asynchronous request/reply, what is the correlation ID for?

<details>
<summary>Solution</summary>

It tells the client which request a response belongs to: it is equal to the ID of the original message. It is needed because responses arrive later, on a channel, possibly in a different order.

</details>

**10.** What kind of service discovery does Kubernetes use?

<details>
<summary>Solution</summary>

Server-side discovery with third-party registration. The client uses the stable name of a Service, traffic is forwarded to one of its Pods, and the platform keeps the list of Pods up to date.

</details>

**11.** What is a saga? What does it lack compared to an ACID transaction?

<details>
<summary>Solution</summary>

A sequence of local transactions, each triggering the next with an event, with compensating transactions in case of failure. It lacks isolation, and consistency is eventual.

</details>

**12.** Why is a strangler application better than a complete rewrite?

<details>
<summary>Solution</summary>

It replaces the monolith gradually, with the system always working and value delivered at each step. A Big Bang rewrite concentrates all the risk at the end.

</details>

## Glossary

- **Pattern** - Reusable solution to a recurring problem in a context.
- **Forces** - Constraints and trade-offs a solution must balance.
- **Port / adapter** - Set of operations of the business logic, and the component that connects it to the outside.
- **System operation** - Abstraction of a request, command or query.
- **Business capability** - What a business does to generate value.
- **DDD** - Domain-Driven Design, development centered on the domain model.
- **Ubiquitous language** - Vocabulary shared by the team and the code.
- **Bounded context** - Scope within which a domain model is valid.
- **God class** - Large class used by the whole application.
- **IPC** - Inter-process communication.
- **RPI** - Remote Procedure Invocation, synchronous call to a service.
- **Circuit breaker** - Stops calls to a failing service for some time.
- **Correlation ID** - Links a response to its request.
- **Message broker** - Intermediary that receives, stores and delivers messages.
- **Service registry** - Database of the locations of service instances.
- **Saga** - Sequence of local transactions with compensations.
- **CQRS** - Separation between the write model and the read views.
- **Event sourcing** - Storing the events instead of the current state.
- **Strangler application** - Gradual replacement of a monolith.
- **Anti-corruption layer** - Code that translates between the old and the new model.
