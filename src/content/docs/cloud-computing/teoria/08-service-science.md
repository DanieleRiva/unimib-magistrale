---
title: From Services Computing to Service Science
description: IoT and servitization, services computing, software ecosystems, API economy, systems of record, engagement, insight and automation, and service science.
sidebar:
  order: 8
---

:::note[Source]
Topic 02, slides *From Services Computing to Service Science*. This is the first lecture of the **second partial**. It is a conceptual lecture: definitions and comparisons matter more than technical details. Edge computing is only introduced here and has [its own page](../13-edge-fog-computing/).
:::

## The Thread of the Lecture

The topics look unrelated, but each one follows from the one before:

1. Physical objects get connected and start to offer **services** ([IoT and servitization](#convergence-cloud-iot-and-services)).
2. Applications are then built by **combining services**, often made by others ([services computing](#services-computing)).
3. Many providers and users that depend on each other form an **ecosystem**, where services must be able to find and understand each other ([software ecosystems](#software-ecosystems)).
4. If others can use a service, it can also be **sold** ([API economy](#api-economy)).
5. The same idea works on a larger scale: **whole systems** cooperate, even inside a single company ([systems of systems](#systems-of-systems)).
6. All this mixes technology, people and business, so a discipline is needed to study them **together** ([service science](#service-science)).

In one sentence: **everything becomes a service, and value comes from combining services**.

:::note[Beyond the slides]
This section, the sentences that link one topic to the next and the boxes with this title are not in the slides. They only connect and explain the original content.
:::

## Convergence: Cloud, IoT and Services

The lecture starts from one observation: cloud, mobile, social, analytics and the **Internet of Things** are converging. Three worlds that used to be separate, the **IT world**, the **human world** and the **physical world** of devices and sensors, now form single applications.

The slides place this in a sequence of eras: **mainframe → client-server → Internet → 4th era** (cloud, analytics, mobile, social), with **APIs** as the glue.

### Internet of Things

:::tip[Definition]
The **Internet of Things** is a system of **physical objects** that can be **discovered, monitored, controlled, or interacted with** by electronic devices that communicate over various networking interfaces, and that eventually can be connected to the wider Internet (Guinard and Trifa).
:::

Older definitions focus on **connectivity and sensors**. Newer ones stress **ubiquitous and autonomous networks of objects**, where **identification** and **service integration** have a central role.

### Servitization

The IoT gives objects a connection. Servitization is what we do with it: we use the connection to offer a service.

:::tip[Definition]
**Servitization** of the real world is the transformation of physical objects and environments into **service-based systems**, by embedding connectivity, sensors and smart technologies.
:::

A product is no longer a static, standalone thing: it provides a **continuous, data-driven service**. Seen as a system, this means **Things as a Service**:

- Things **consume and expose services**.
- A single application involves a **high number of components**.
- Applications are **configured and reconfigured dynamically**.

**Example.** A customer enters a shop with a smartphone and becomes part of an ecosystem made of the shop's sensors, services that read the retailer's information system, and external Internet services.

### Smart Systems

The shop already needs sensors, company systems and Internet services at the same time. When all these levels work together, we have a smart system.

A **smart system** combines all levels: **device + edge + cloud + enterprise computing**.

![](../../../../assets/cloud-computing/smart-system-global.png)

**Example.** A smart car talks to the local traffic-control station, which talks to the city data center to get instructions according to the traffic policies. The local data centers collect data and send it to the cloud data center, which works out new strategies.

Building such a system raises these **challenges**:

- Edge resources have increasing capabilities. How do we use them?
- Transferring data to and from core data centers is **expensive**.
- Moving data raises **security and privacy** concerns.
- **Not all edge data is essential**.

So the **objectives** are to understand **when and what data can be analyzed close to where it is captured**, and to use resources near the edge under constraints of cost, security and QoS.

## Services Computing

If everything offers a service, we need a method to design, combine and manage services. This is the subject of services computing.

:::tip[Definition]
**Services Computing** is a field of computer science that focuses on **designing, developing, deploying and managing services**, to enable efficient and scalable interactions between software systems.
:::

What is a **service**? Informally: a program that performs specific tasks or provides value to users or other systems, typically **over a network**.

It is a change of perspective compared to classical distributed systems:

| | Traditional distributed systems | Contemporary distributed systems |
| --- | --- | --- |
| **Development** | One system, designed **top-down by decomposition** | Built by **composing** components, including third-party ones |
| **Ownership** | A single organization owns and maintains everything | Each component is maintained **independently** |
| **Coupling** | **Tight** | **Loose** |
| **Typical style** | Client-server, web monolith | Services that serve different systems in different ways |

**Example.** A banking app does not only offer banking products: it also sells insurance contracts and event tickets, which come from other companies' systems.

### What Is a System?

The word *system* returns in the rest of the lecture (ecosystem, system of systems, service system), so the slides stop to define it.

:::tip[Definition]
A **system** is any set of variables selected by an observer to identify the fundamental **objects**, their influential **attributes** and the **relationships** among them that result in a phenomenon.
:::

Objects can be tangible or intangible, and there are relationships both among objects and among their attributes.

:::note[Beyond the slides: in simple terms]
A system is some parts, their properties, and the links that make them produce something together. In the table below, the row that matters for this lecture is the last one: **services are socio-technological systems**, made of technology *and* people.
:::

| Type | Key characteristic | Examples |
| --- | --- | --- |
| **Natural** | Constitutionally organic | Animal, earthquake, weather |
| **Manufactured** | Designed subsystems: components, parts, assemblies | Automobile, computer, house |
| **Socio-technological** | Interaction between sociological and mechanical aspects | Business, government, **services** |

## Software Ecosystems

Contemporary systems use components that belong to different organizations. Nobody controls the whole, but everybody depends on the others. This is why we speak of an *ecosystem*, as in nature.

:::tip[Definition]
A **software ecosystem** is the set of **software solutions** that enable, support and automate the activities and transactions of the **actors** in a social or business ecosystem, together with the **organizations** that provide these solutions (Bosch, 2009).
:::

**Characteristics**: heterogeneous actors (developers, users, organizations), organic evolution not centrally planned, fluid boundaries, symbiotic relationships, distributed or market governance, innovation that emerges **bottom-up**.

**Examples**: app stores, the npm/JavaScript ecosystem, cloud platforms, API marketplaces.

### Design Questions

Without a central authority, components made by strangers must still manage to work together. This raises four questions:

| Question | Meaning |
| --- | --- |
| **Interaction capabilities** | How to design components so that they can interact |
| **Universal interoperability** | How to identify components that can interact in *any* environment |
| **Feature advertisement** | How components can advertise what they do and how |
| **Community building** | How to create a community of interacting components |

For service components, the features to advertise are the **interaction** (interface and behavior), the **data exchanged** and the **non-functional aspects** (technical specs, QoS, business rules, legal requirements).

### What Supports an Ecosystem

Part of the answer already exists, in technologies we use every day:

| Element | What it simplifies |
| --- | --- |
| **Protocols** (HTTP) | **Access**: consistent APIs |
| **Media types and shared formats** (JSON, XML) | **Data processing** |
| **Components** (microservices) | Understanding **what functionality** a service provides and requires |
| **Containers** | **Management** |

**What is missing** for truly dynamic systems, with automatic discovery, composition and execution? Machines must understand the **semantics** of software. We need **machine-readable descriptions**.

### Semantic Annotations and Profiles

This is how the missing part, the machine-readable descriptions, can be provided.

**Semantic Web Services** tried to solve this, but they proved **too difficult to manage**: they need rare skills and a lot of human effort. The current direction is a simpler format: annotate the properties of a service with a **profile**, a sort of contract attached to it.

| Initiative | What it is |
| --- | --- |
| **OpenAPI Initiative (OAI)** | Specification format for REST APIs, used by Swagger UI to show an API and by Swagger Codegen to generate clients |
| **Dublin Core Application Profile (DCAP)** | Guidelines to define metadata records for a specific application, while keeping interoperability through shared vocabularies |

A **profile** (RFC 6906) does **not change the meaning** of a resource representation: it lets clients learn about **additional semantics**, such as constraints and conventions, beyond the media type.

:::note[Beyond the slides: what a profile adds]
A service returns `{"price": 20}`. The **media type** (JSON) tells a program how to *read* the data, but not what it means. A **profile** can add that prices are in euros and include VAT. The data do not change, but now a program can use them correctly.
:::

- **Where does the information come from?** From informal descriptions in documents, from monitoring and executing services, and from datasets, vocabularies and ontologies. Semantic techniques, such as entity linking and relation extraction, disambiguate the terms.
- **How are profiles managed?** A profile can itself be a **REST resource**. The HTTP `OPTIONS` method can be used to associate a profile with a service.

The same idea comes back, applied to devices, in the [Thing Description](../14-web-of-things/#thing-description) of the Web of Things.

## API Economy

In an ecosystem, services are used by other organizations through APIs. At that point an API is no longer only a technical interface: it has an economic value.

:::tip[Definition]
The **API economy** is the **monetization, exchange and reuse** of digital assets and capabilities through **APIs**: organizations expose data, services and processes so that developers and partners can build new value-added products.
:::

Free APIs and open data were among its first drivers. Cloud, mobile and social make it grow, and business itself starts to be offered *as a service*.

| Key aspect | Meaning |
| --- | --- |
| **APIs as products** | An API is a standalone product, monetized directly or indirectly |
| **Value creation** | Sharing services or data opens new opportunities |
| **Ecosystem building** | APIs connect businesses, developers and customers |
| **Composability** | Digital services are composed from several APIs |
| **Innovation enabler** | External developers build applications nobody had planned |
| **Revenue generation** | Subscription, pay-per-use, partnerships |

**Example**: Spotify shares music data through its APIs, and third parties build music discovery apps on it.

**Challenges**: **security** (APIs expose data), **complex management** in large ecosystems, and the **balance between free and paid tiers**.

### SOA Services vs APIs

A frequent source of confusion: both are "services over the network", but the intent is different.

SOA came first and was designed to integrate systems *inside* a company. APIs open the same capabilities to the *outside*. Almost every row of the table follows from this difference.

| SOA service | API |
| --- | --- |
| Consumers are **internal** (and maybe partner) developers | Consumers are **internal and external** developers |
| Promotes reuse within a company, sometimes with partners | Embracing an **open community** is critical |
| **SOAP** and protocol-independent headers | **REST**, leverages HTTP for Internet scale |
| Interoperability and tooling based on **WSDL** | Ease of use, based on simplicity and readability |
| **Coarse grained** | **Fine grained**, small amounts of data |
| Optional transactionality and reliability | **Relaxed consistency** |
| **Extensive contract** between provider and consumer | **Black box** separation, simple contract |

:::note[Beyond the slides: the terms in the table]
- **SOAP**: a protocol to exchange XML messages between services. **WSDL**: the XML document that describes which operations a service offers and how to call them.
- **Coarse / fine grained**: one large operation that does a lot (*process the whole order*) or many small ones (*read the order*, *update the address*).
- **Transactionality**: several operations succeed or fail together. **Relaxed consistency**: data may be out of date for a short time, in exchange for scalability.
:::

SOA itself is explained in the [next page](../09-microservices/#service-oriented-architecture).

### From Traditional to Composable Business

If capabilities can be bought and combined through APIs, the way a company works changes too: it *composes* its products instead of building everything.

| | Traditional model | Composable model |
| --- | --- | --- |
| **Development and delivery** | Products and solution integration, central architectural control, distinct build/test/deploy phases | API and service composition, federated control, **iterative** development and deployment |
| **Engagement style** | Sales cycle of weeks/months, deployment of months/years | Agile engagement in hours/days, continuous delivery in weeks/months |
| **Revenue** | Contract-based pricing | Pay-per-use, partners build an ecosystem |
| **Infrastructure** | Dedicated IT investments, contracts and negotiations, people and hand-offs | Cloud: pay-per-use, standard contracts, **DevOps** |

## Systems of Systems

So far we have combined single services. Now we move up one level: what we combine are **entire systems**, each already complete and useful on its own.

:::tip[Definition]
A **System of Systems** (SoS) is a collection of **independent, self-contained systems** that interact to create a larger, more complex system, with capabilities **beyond those of the individual systems**.
:::

- Each constituent system is **operationally and managerially independent**.
- **Distributed control**: no single authority governs all the subsystems.
- **Emergent behavior** comes from the interaction.
- Typical of cyber-physical and critical domains: defense, transport, smart cities.

### The Enterprise as a System of Systems

A single company is also an example. It needs to **remember** what happened (Record), **talk** to people (Engagement), **understand** the data (Insight) and **act** (Automation). Each need has its own kind of system.

In the IBM framework, enterprise IT is made of complementary layers, each a system in its own right, with its own governance, technologies and lifecycle:

| Layer | Purpose | Character |
| --- | --- | --- |
| **Systems of Record** (SoR) | Manage **structured data** and key business processes: transactions, accounting, compliance | Internal, invisible. **Heavyweight, static** |
| **Systems of Engagement** (SoE) | Facilitate **interaction and collaboration** between people, with personalized experiences | External, visible. **Lightweight, dynamic** |
| **Systems of Insight** (SoI) | Analyze data and produce **actionable intelligence** | Bridge between data and action |
| **Systems of Automation** (SoA) | Automate tasks, reducing human intervention | Connect and automate the **physical world** |

![](../../../../assets/cloud-computing/systems-of-engagement-record.png)

:::caution[Two meanings of SoA]
Here *SoA* means *Systems of Automation*. Almost everywhere else in the course, **SOA** is *Service Oriented Architecture*. In an answer, write the name in full.
:::

### Systems of Record

We start from the oldest layer, the one that all the others rely on for reliable data.

The **traditional enterprise systems** that handle business transactions: financials, order processing, inventory, HR, CRM, supply chain.

- **Databases** are at the center, with OLTP and business intelligence as key drivers. OLTP (*Online Transaction Processing*) means handling many small transactions quickly and reliably, such as payments or orders.
- The network is seen mainly as a transport mechanism.
- They are essential to daily operations, must meet **regulatory compliance** and have **high QoS requirements** for performance and availability.

### Systems of Engagement

Systems of record are reliable, but they are not made for talking to customers. A second layer covers this need.

The term comes from **Geoffrey Moore**: IT should interact with people the way consumer apps do, with **context-rich, immediate and intuitive** experiences. Systems of engagement focus on **people, not processes**, and **complement** the systems of record, they do not replace them.

**Goals**: better interactions with customers, **self-service**, new business models.

| Consideration | Systems of Record | Systems of Engagement |
| --- | --- | --- |
| **Focus** | Transactions | Interactions |
| **Governance** | Command and control | Collaboration |
| **Core elements** | Facts and commitments | Ideas and nuances |
| **Value** | Single source of truth | Discovery and dialog |
| **Standard** | Accurate and complete | Immediate and accessible |
| **Content** | Authored | Communal |
| **Primary record type** | Documents | Conversations |
| **Searchability** | Easy | Hard |
| **Usability** | User is trained | User "knows" |
| **Accessibility** | Regulated and contained | Ad hoc and open |
| **Retention** | Permanent | Transient |
| **Policy focus** | **Security** (protect assets) | **Privacy** (protect users) |

:::note[Beyond the slides: how to read the table]
Think of a bank. A **transfer** belongs to the system of record: it is a fact, it must be exact, it is kept and only authorized people can access it. A **chat with customer support** belongs to the system of engagement: it is a conversation, it must be immediate and easy to use, and it is hard to search because it is free text. All the rows describe this same contrast.
:::

### Systems of Insight

The first two layers produce a lot of data: transactions on one side, interactions on the other. Systems of insight use both to decide what to do. Systems of automation, the fourth layer, can then carry out the decision.

:::tip[Definition]
A **System of Insight** analyzes data and generates **actionable intelligence** to guide decisions. It **bridges the gap between data and action**.
:::

It works as a **loop**:

1. **Discover** the insights that matter most.
2. **Embed** them into the software that customers and employees use.
3. **Measure and learn** from the results, continuously.

Its six building blocks:

![](../../../../assets/cloud-computing/system-of-insight-blocks.png)

| Block | Ability |
| --- | --- |
| **Consume** | Ingest structured, unstructured and transactional data in the form of events |
| **Detect** | Identify a situation from patterns, to determine *when* to decide |
| **Decide** | Apply the logic of business policies to that situation |
| **Collect** | Store data for business analytics |
| **Analyze** | Answer why it happened, what the trend is, what happens next |
| **Report** | See what happened and how many times: queries, batch and real-time reports |

An SoI combines the two kinds of data below: the structured ones of the SoR, about 20% of all data generated according to the slides, and the unstructured ones of the SoE, about 80%.

![](../../../../assets/cloud-computing/sor-soi-soe-data.png)

Building one requires not only technology:

- **Small cross-functional insights teams**, with a leader accountable for a business outcome.
- A **repeatable insight-to-execution process**. Without it there is no *system*, only people looking for occasional nuggets in a sea of data.
- A **digital insights architecture**, on top of the existing big data and BI work.

### Example: Smart Healthcare

Here are the four layers together in one platform:

| System | In the platform |
| --- | --- |
| **Record** | Electronic health records |
| **Engagement** | Patient apps and clinician dashboards |
| **Insight** | Analytics that predict patient risk |
| **Automation** | Workflows that trigger interventions and notifications |

:::note[Beyond the slides: how the four systems work together]
Follow one event. A wearable sends an abnormal heart rate (**engagement** layer, as data source). The **insight** system correlates it with the history in the **record** system and detects a high risk. The **automation** system books an urgent visit and notifies the doctor's dashboard, again **engagement**. The visit is then written in the **record** system. No single system does this alone: it is the **emergent capability** of a system of systems.
:::

## Service Science

In every topic so far, technology was only one part: there were also customers, companies, contracts and business models. Computer science alone does not explain why a service works. Service science studies all these aspects together.

:::tip[Definition]
**Services Science** is the **interdisciplinary application of science, engineering and management** for the purpose of **improving services** (Paul Horn, IBM Research).
:::

Why a science? The argument of Newell, Perlis and Simon for computer science applies here too: wherever there are phenomena, there can be a science that describes and explains them. The phenomenon here is the **service system**.

:::tip[Definition]
A **service system** integrates **people, organizations, technologies and information** to **co-create value**. Its ability to scale depends on how these resources are combined to deliver competence *as a service*.
:::

It is a **complex socio-techno-economic system**, connected to other service systems by **value propositions** and **shared information** (language, laws, measures, models). It is both **designed** and shaped by **evolution**.

:::note[Beyond the slides: an example]
The healthcare platform above is a service system: patients and doctors (people), the hospital (organization), apps and analytics (technology) and health records (information). The value, better care, is **co-created**: without the patient who wears the device and the doctor who acts, the technology is not enough.
:::

**What Services Science studies**:

- The design, evolution and emergent properties of service systems, and how innovation leads to productivity gains.
- Services in the same scientific way that made manufacturing successful, through **modeling**.
- How clients and providers can **forecast the effects and risks** of a new service, and share them rationally.

It focuses on services that have **multiple providers and clients**, run in **multi-phase business processes** and need **frequent use of technology**.

**What makes it hard** is that it is **multidisciplinary**: people, technology, organizations and co-creation of value have to be understood together.

### The T-Shaped Professional

A multidisciplinary field needs people who know one subject well and can also work with experts in the others.

A service science professional works in teams with scientists, engineers, managers and designers. This requires a **T-shaped** profile:

- **Depth** (the vertical bar): problem-solving skills in **one** domain, with tools and practical experience.
- **Breadth** (the horizontal bar): **communication** skills across business, organization, economics, math, computer science and engineering.

## Self-Test

**1.** What is servitization? Give an example.

<details>
<summary>Solution</summary>

The transformation of physical objects and environments into service-based systems, through connectivity, sensors and smart technologies. The product becomes a continuous, data-driven service. Example: a street light that also reports traffic and air quality.

</details>

**2.** How do contemporary distributed systems differ from traditional ones?

<details>
<summary>Solution</summary>

Traditional ones are single systems, developed top-down by one organization, usually client-server and **tightly coupled**. Contemporary ones include third-party subsystems, are **loosely coupled**, and each component is maintained independently and can serve different systems.

</details>

**3.** Compare a SOA service and an API.

<details>
<summary>Solution</summary>

A SOA service is aimed at internal reuse, uses SOAP and WSDL, is coarse grained, may offer transactions and has an extensive contract. An API is also aimed at external developers, uses REST over HTTP, is fine grained, has relaxed consistency and a simple, black-box contract.

</details>

**4.** Compare Systems of Record and Systems of Engagement.

<details>
<summary>Solution</summary>

SoR: transactions and structured data, single source of truth, internal, heavyweight and static, focused on security and compliance. SoE: interactions between people, context-rich and immediate, external, lightweight and dynamic, focused on user privacy. The second complements the first.

</details>

**5.** What does a System of Insight do, and what are its building blocks?

<details>
<summary>Solution</summary>

It turns data into actionable intelligence, in a loop: discover, embed, measure and learn. The blocks are consume, detect, decide, collect, analyze, report.

</details>

**6.** Why does having many smart, connected systems not by itself give a System of Systems?

<details>
<summary>Solution</summary>

The systems must be operationally and managerially independent **and** interact, so that capabilities emerge that no single system has.

</details>

**7.** Why were Semantic Web Services not successful, and what replaced them?

<details>
<summary>Solution</summary>

They required too many skills and too much human effort. The direction is now simpler, machine-readable descriptions attached to services: profiles, OpenAPI.

</details>

**8.** What is a service system, and why is Services Science hard?

<details>
<summary>Solution</summary>

A configuration of people, organizations, technology and information that co-creates value. It is hard because it is multidisciplinary: it needs both deep and broad (T-shaped) skills.

</details>

## Glossary

- **Internet of Things** - Physical objects that can be discovered, monitored and controlled over a network.
- **Servitization** - Turning products and environments into continuous services.
- **Services Computing** - Field that studies the design, development, deployment and management of services.
- **Software ecosystem** - Software solutions, actors and organizations that evolve together without central planning.
- **Profile** - Machine-readable additional semantics attached to a resource, without changing its meaning.
- **OpenAPI** - Machine-readable specification format for REST APIs.
- **API economy** - Exchange and monetization of capabilities through APIs.
- **System of Systems** - Independent systems whose interaction gives emergent capabilities.
- **SoR / SoE / SoI** - Systems of Record, Engagement and Insight.
- **Systems of Automation** - Systems that automate tasks and connect the physical world.
- **Service system** - People, organizations, technology and information that co-create value.
- **Services Science** - Interdisciplinary study and improvement of services.
- **T-shaped** - Deep in one domain, broad in communication across others.
