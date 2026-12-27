---
title: Web of Things
description: From IoT to WoT, reference architecture, REST and WebSockets, the four WoT layers, integration patterns, discovery, Web Thing Model, W3C Thing Description, Semantic Web, RDF, RDFa and JSON-LD.
sidebar:
  order: 14
---

:::note[Source]
Topic 03, slides *Introduction to Web of Things*, based on the book *Building the Web of Things* (Guinard and Trifa). The learning material on e-learning is also used: *Comparison of IoT Platform Architectures* (Guth et al.), *From the Internet of Things to the Web of Things* (Guinard et al.) and the W3C documents.
:::

## Internet of Things

:::tip[Definition]
The **Internet of Things** (IoT) is a system of **physical objects** that can be **discovered, monitored, controlled or interacted with** by electronic devices that communicate over various networking interfaces and can eventually be connected to the wider Internet.
:::

Older definitions focus on connectivity and sensors. Newer ones stress **ubiquitous and autonomous networks of objects**, in which **identification and service integration** play an essential role.

**Trends**: from single systems to **systems of systems**, very large (Internet scale), heterogeneous and dynamic. Examples: smart cities, smart grids, cyber-physical systems. A key role is played by **middleware**, the software between applications and the distributed platforms below. It used to focus on portability and interoperability, while IoT and cloud bring new challenges of **scale, dependability and security**.

:::tip[Definition]
A **smart thing** is a **physical object digitally augmented** with one or more of: **sensors**, **actuators**, **computation**, **communication interfaces**.
:::

### Reference Architecture

| Component | Type | Role |
| --- | --- | --- |
| **Sensor** | Hardware | Captures information by responding to a physical stimulus (heat, light, sound) and sends it as an **electrical signal** to a device |
| **Actuator** | Hardware | Receives commands from a device and turns them into a **physical action** |
| **Device** | Hardware | Connected to (or integrating) sensors and actuators. Has **processor and storage** to run software and connect to the middleware |
| **Gateway** | Software | Needed if a device **cannot connect directly**. Forwards communication and **translates** protocols and payload formats |
| **IoT integration middleware** | Software | **Integration layer** for sensors, actuators, devices and applications: rules engine, dashboards, device and user management, data aggregation |
| **Application** | Software | Gains insight into the physical environment and/or manipulates it |

```text
Sensor / Actuator ↔ Device ↔ (Gateway) ↔ IoT Integration Middleware ↔ Application
```

**Example, a smart thermostat**: the sensor measures the temperature, the actuator opens the valve, the device is the thermostat, the gateway is the ZigBee bridge connected to the router. The middleware is the manufacturer's cloud (*if below 19 °C, turn on the heating*), the application is the app on your phone.

:::note[Beyond the slides: the paper that compares platforms]
Guth et al. use this architecture to compare OpenMTC, FIWARE, SiteWhere and **AWS IoT**. The point: every platform uses **different names for the same concepts**, and a neutral reference makes them comparable. The main difference is the meaning of "device".

In AWS IoT, the middleware consists of the *Message Broker*, *Rules Engine*, *Thing Registry* and *Thing Shadows*. A **shadow** keeps the last known and the desired state of a thing, so applications can work even when the device is offline.
:::

### The Limits of IoT

**Hundreds of incompatible protocols** coexist: ZigBee, Bluetooth, X10, EnOcean, BACnet. They:

- are based on the **transport layer or below** (OSI 1-6)
- optimize **power and bandwidth**
- are the **limiting factor for compatibility**, especially with devices from different manufacturers.

Integrating data and services from various devices is therefore **complex and costly**.

![](../../../../assets/cloud-computing/iot-protocols-vs-web.png)

The hotel manager on the left needs a different app for each system. The one on the right sees everything in a single web control center. Hence the question: *how can the Web be used to make IoT applications easier to develop, even for non-specialists?*

## Web of Things

:::tip[Definition]
The **Web of Things** (WoT) extends the IoT by **integrating physical devices into the World Wide Web**. It uses standard web protocols such as **HTTP and RESTful APIs**, for uniform interaction and control through browsers and web services.
:::

- Systems interact through **RESTful APIs** and **WebSockets**.
- Real-time sensor data are exchanged in **JSON** and shown on web pages with HTML, CSS and JavaScript.
- The complexity of the lower-level protocols is **hidden behind the simple model of the Web**: the advantages are **versatility** and **compatibility**.

![](../../../../assets/cloud-computing/wot-osi.png)

| | IoT | WoT |
| --- | --- | --- |
| **OSI layers** | 1-6: encoding and transport | **7**: application |
| **Concern** | **Connecting** things | **Integrating** them into applications |
| **Technologies** | Bluetooth, ZigBee, Wi-Fi | HTTP, JSON, WebSockets |
| **Strength** | Light, optimized for embedded devices | Easy to program, faster to integrate, simpler to maintain |
| **Weakness** | Custom, rigid solutions | Heavier for small devices |

**Why WoT**: by inheriting the web stack (HTTP, TLS, OAuth, HTML) it gives interoperability, **reuse of existing skills**, lower integration costs, faster deployment, proven security and scalability.

:::note[Beyond the slides: HTTP as an application protocol]
Guinard et al. insist on one point: in the WoT, HTTP is **not just a transport** for other messages, as in SOAP web services. It is used with all its semantics: the URL identifies the thing, the verb says what to do, the status code says how it went.
:::

### Essential Design Rules

| Rule | Details |
| --- | --- |
| **Addressable resources** | Every web Thing has a **root URL**. All resources have stable, hierarchical URLs, e.g. `/pi/sensors/temperature` |
| **RESTful interaction** | Verbs **GET, POST, PUT, DELETE** and standard status codes (200, 201, 400, 404, 500) |
| **Standard web formats** | **JSON** by default, UTF-8, optional HTML interface for debugging |
| **Hypermedia (HATEOAS)** | Resources include **links** to related endpoints, so clients can navigate the API without external documentation |
| **CORS** | Access from web applications, e.g. `Access-Control-Allow-Origin: *` |

**Example**:

| Request | Effect |
| --- | --- |
| `GET /pi/sensors/temperature` | Reads the temperature → `200 {"value": 21.5}` |
| `PUT /pi/actuators/leds/1` with `{"value": true}` | Turns on LED 1 |
| `POST /pi/actions/reboot` | Starts an action → `201 Created` or `202 Accepted` |
| `DELETE /pi/sensors/temperature` | The sensor cannot be deleted → `405 Method Not Allowed` |

:::note[Beyond the slides: CORS and security]
A browser prevents the page `app.com` from reading responses from `mydevice.local`, unless the device allows it with that header. The value `*` allows **any** site: convenient for prototypes, but for a lock or a camera only trusted origins should be listed, always with authentication.
:::

### WebSockets

HTTP is **request/response**: the server cannot take the initiative. To know whether a sensor has changed, a client should ask continuously (*polling*).

:::tip[Definition]
A **WebSocket** is a **persistent, full-duplex** connection over TCP, opened with an **HTTP upgrade handshake**. It allows web servers to **push notifications** to clients.
:::

![](../../../../assets/cloud-computing/websockets.png)

| Advantages | Disadvantages |
| --- | --- |
| Standard web technology, supported by browsers | Permanent connection: **more battery consumption** |
| Crosses firewalls and proxies (port 80) | Permanent connection: **less scalability** |
| Less bandwidth than HTTP polling | |
| Any message format, e.g. JSON | |

## The WoT Architecture

IoT application protocols have useful features for embedded devices (device discovery, reliable messaging, secure pairing) that HTTP and WebSockets do not have. The WoT needs them, and must be extensible.

The WoT architecture **starts where the OSI model ends**: layer 7 and above. Lower layers do not matter. They are not layers in the strict sense, but **levels that add functionality**.

![](../../../../assets/cloud-computing/wot-layers.png)

| Layer | Question | Technologies |
| --- | --- | --- |
| **1. Access** | How do I connect a Thing to the Web? | HTTP, REST, JSON, WebSockets, gateways, MQTT, CoAP |
| **2. Find** | What is it and what can it do? | Web Thing Model, JSON-LD, RDFa, mDNS, search engines |
| **3. Share** | Who can use its data, and how, securely? | TLS, **OAuth**, API tokens, JWT |
| **4. Compose** | How do I build applications with it? | **Node-RED**, IFTTT, dashboards, JavaScript SDKs |

- **Access**: Things expose their services with a **RESTful API over HTTP**, with JSON. **WebSockets** are for real-time or event-driven cases. **The WoT does not replace MQTT or CoAP**: it uses them below this level and converts them into a uniform web interface, so that all devices appear as HTTP/JSON resources.
- **Find**: being accessible is not enough, a client must **understand** what a Thing is. Web semantic standards are reused, which also makes it possible to find things with search engines and to generate user interfaces automatically.
- **Share**: data are shared **efficiently and securely**, with fine-grained mechanisms on RESTful APIs and delegated authentication such as OAuth.
- **Compose**: applications that combine Things and virtual web services. With **physical mashup** tools such as Node-RED, even people who cannot program can do it, by connecting blocks.

:::note[Beyond the slides: MQTT and CoAP in brief]
| | HTTP | MQTT | CoAP |
| --- | --- | --- | --- |
| **Model** | Request/response | **Publish/subscribe** with a broker | Request/response, REST-like, plus *observe* |
| **Transport** | TCP | TCP | **UDP** |
| **Strength** | Universal | Very small messages, many receivers, unstable networks | Very limited devices, easy mapping to HTTP |

MQTT has three delivery levels: **QoS 0** (at most once), **1** (at least once), **2** (exactly once). It also has *retained messages* (a new subscriber immediately receives the last value) and the *last will* (a message sent by the broker if a client disconnects unexpectedly).
:::

## Access Layer: Integration Patterns

### Direct Integration

The Thing supports TCP/IP and **hosts an HTTP server** itself.

![](../../../../assets/cloud-computing/wot-direct-integration.png)

- According to the slides, the smallest HTTP servers need less than 50 bytes of RAM, so even cheap 8-bit devices can speak HTTP.
- Ideal when the device is **not battery powered** and **direct access** from clients is required.
- **Example**: home automation, where power is available and low-latency local interactions matter (turning lights on).

### Gateway Integration

For **battery-powered** devices, Wi-Fi and Ethernet consume too much, so they use low-power protocols such as ZigBee or Bluetooth.

![](../../../../assets/cloud-computing/wot-gateway-integration.png)

The **application gateway** talks to the Things in any protocol and **translates** it into a REST API that any HTTP client can use. It can also add security, aggregate and temporarily store data, expose semantic descriptions.

:::note[Beyond the slides: a real smart gateway]
Guinard et al. describe *Ploggs*, Bluetooth smart meters. A gateway discovers them, translates their proprietary commands and publishes each one at a URL with JSON and HTML. It also offers something that no single meter can provide: the **total** consumption of all of them.
:::

### Cloud Integration

An extension of the gateway pattern, where the gateway is a **remote server** accessed via the Internet.

![](../../../../assets/cloud-computing/wot-cloud-integration.png)

A powerful, scalable platform for practically unlimited data and devices, with security, analytics, visualization, user management and easy integration with third parties.

**Example, a connected power plug**:

![](../../../../assets/cloud-computing/wot-cloud-integration-plug.png)

1. The plug measures consumption and continuously sends it to the cloud via **MQTT**.
2. The cloud **stores** the readings.
3. The connection is permanent, so the cloud can send **commands** with minimal latency.
4. A web app subscribes with **WebSockets** to show the consumption in real time, and lets the user turn the plug on and off.

### Which One to Choose?

| | Direct | Gateway | Cloud |
| --- | --- | --- | --- |
| **Device** | Supports HTTP and TCP/IP | Non-web protocols, limited resources | Connected to the Internet |
| **Power** | Mains | Battery | Either |
| **Latency** | Minimal, local | Low, local | Depends on the Internet |
| **Without Internet** | Works | Works locally | **Does not work** |
| **Strength** | Simplicity | Compatibility | Scalability and analytics |

The gateway is a good example of an [edge node](../13-edge-fog-computing/#edge-gateways).

## Find Layer

:::tip[Definition]
**Findability** is the ability to easily **discover and understand** any entity of the Web of Things: what it is and what it does.
:::

The goal is a **uniform data model** for the **metadata** of Things: URL, name, location, status and services (sensors, actuators, commands, properties). With it, applications can find and use new devices **without installing drivers**.

### Three Problems

![](../../../../assets/cloud-computing/wot-finding-problems.png)

| Problem | Question |
| --- | --- |
| **1. Access** | Where do I send requests? What is the root URL? |
| **2. Protocol format** | Which requests can I send, and how (verbs, payload formats)? |
| **3. Protocol semantics** | What do requests and responses **mean**? |

Today, problems 2 and 3 are mainly solved with **written documentation**, which requires human intervention.

### Discovering Things

**In the local network** - A device gets an IP address via **DHCP**, then announces itself with packets that others can receive: **mDNS**, UPnP, DLNA, Apple Bonjour.

**Outside the local network** - **Web crawling**: build an index of pages. It has limits:

- All links are treated equally, since there is no notion of the *nature* of a link.
- Things must offer an HTML interface, often too heavy for them.
- Clients must understand both HTML and JSON.

**Solution** - Crawling with **HATEOAS and Web Linking**: the response includes a `Link:` header (RFC 8288) with links to related resources **and their type** (`rel`). With `OPTIONS`, the crawler discovers the supported verbs.

```http
GET / HTTP/1.1
Host: devices.example.com

HTTP/1.1 200 OK
Link: </model/>; rel="model", </properties/>; rel="properties", </actions/>; rel="actions"
```

:::caution[Slide 28: "DHCP2"]
The "2" is a leftover footnote number. The protocol is **DHCP**.
:::

## Web Thing Model

### Description Levels

![](../../../../assets/cloud-computing/web-thing-levels.png)

| Level | Requires | What a client understands |
| --- | --- | --- |
| **1. HTTP server** | HTTP | It can send requests, but must read the documentation |
| **2. Web Thing** | HTTP + design **requirements** | Consistent URLs, verbs and formats |
| **3. Extended web Thing** | + the **Web Thing Model** | Standard resources: it knows where to find properties and actions |
| **4. Semantic web Thing** | + **semantic annotations** | Also the **meaning** of data |

| Current solution | Proposed solution |
| --- | --- |
| Written documentation | **WoT model + JSON-LD** |
| Readable only by humans | Readable by **humans and machines** |
| Error-prone, not always aligned with reality | Describes metadata and operations |

A good model balances **expressiveness** (how flexible it is) and **usability** (how easy it is to describe any Thing with it).

### The Resources of a Web Thing

![](../../../../assets/cloud-computing/web-thing-model.png)

| Resource | Meaning | Example |
| --- | --- | --- |
| **Model** (`/model`) | Essential **metadata**: name, description, configuration | "SmartLamp", living room |
| **Properties** (`/properties`) | **Variables**: the internal state. Clients can read them or **subscribe** to changes | Temperature, on/off |
| **Actions** (`/actions`) | **Functions** offered. Direction: from the client to the Thing | "open" for a garage door, "disable" for a smoke alarm |
| **Things** (`/things`) | Other Things for which this one is a **proxy** | The ZigBee bulbs behind a gateway |

The core model also includes **events** (asynchronous notifications), **security schemes** and **forms/protocol bindings** (HTTP, MQTT, CoAP, WebSockets). It applies to any entity: a sensor, a robot, a package on a truck, a digital asset.

:::note[Beyond the slides: property, action or event?]
- **Property**: a *state* that can be read (and sometimes written). "The lamp is on."
- **Action**: an operation that *takes time* or changes something in a non-trivial way. "Fade out over 10 seconds."
- **Event**: something that *happens*, on the initiative of the Thing. "Overheating!"
:::

### Thing Description

:::tip[Definition]
A **web Thing is not the physical device**, but its **digital profile**, exposed on the Web so that applications can **discover** it, **read** its data (properties), **control** it (actions) and **receive notifications** (events). It is encoded in the **Thing Description** (TD), a **JSON-LD** document.
:::

![](../../../../assets/cloud-computing/thing-description.png)

A complete example of a lamp, along the lines of the one in the W3C specification:

```json
{
  "@context": "https://www.w3.org/2022/wot/td/v1.1",
  "id": "urn:dev:ops:32473-WoTLamp-1234",
  "title": "MyLampThing",
  "securityDefinitions": {
    "basic_sc": { "scheme": "basic", "in": "header" }
  },
  "security": "basic_sc",
  "properties": {
    "status": {
      "type": "string",
      "enum": ["on", "off"],
      "forms": [{ "href": "https://mylamp.example.com/status" }]
    }
  },
  "actions": {
    "toggle": {
      "forms": [{ "href": "https://mylamp.example.com/toggle" }]
    }
  },
  "events": {
    "overheating": {
      "data": { "type": "string" },
      "forms": [{
        "href": "https://mylamp.example.com/oh",
        "subprotocol": "longpoll"
      }]
    }
  }
}
```

| Part | Role |
| --- | --- |
| `@context` | The vocabulary: it makes the JSON a JSON-LD |
| `id`, `title` | Identity and name |
| `securityDefinitions`, `security` | Available security schemes, and the one in use |
| `properties`, `actions`, `events` | The three types of interaction |
| `forms` | **How** to interact: URL and, if needed, protocol, method and format |

An application that has never seen this lamp can read the TD and discover that `status` is `on` or `off` and where to read it. By default, reading a property is a `GET` and invoking an action is a `POST`. `@context`, `title`, `security` and `securityDefinitions` are **mandatory**.

### The W3C Standard

The TD and the Architecture are **W3C Recommendations**. The building blocks of the W3C WoT are:

| Block | Role |
| --- | --- |
| **Architecture** | Terms and overall structure: *Thing*, *Consumer*, *Intermediary* |
| **Thing Description** | The description of a Thing |
| **Binding Templates** | How to map interactions onto protocols (MQTT, CoAP, ...) |
| **Discovery** | How to find and obtain TDs |
| **Scripting API** | Optional, common API for developers |
| **Security guidelines** | Security and privacy |

The standard also lists the common deployment patterns: telemetry, device controllers, thing-to-thing, remote access, smart home gateways, edge devices, **digital twins**.

:::caution[Slide 10: date of the standard]
The slide says "Ratified 2024". **WoT Architecture 1.1** and **Thing Description 1.1** became Recommendations on **5 December 2023**. The small text in the picture is also partly meaningless, so do not try to memorize it. The links on slide 56 point to version 1.0, from April 2020.
:::

### Edge AI Convergence

A WoT gateway with **TensorFlow Lite** turns sensor streams into **on-premise inference**: decisions in milliseconds, less bandwidth, lower costs, more privacy. It is the meeting point between WoT and [edge computing](../13-edge-fog-computing/).

## The Semantic Web of Things

Ideally, any application could retrieve the JSON model of a Thing from its root URL and **understand** it. According to the slides, the Web Thing Model is not a standard, so it must be expressed with an existing one: this is what the **Semantic Web** and **linked data** are for.

:::tip[Definitions]
- **Semantic Web**: an extension of the Web that promotes **common data formats** for a **meaningful exchange of data between machines**.
- **Linked data**: a set of **best practices** to publish and connect structured data on the Web, so that computers can automatically understand the type and data of each resource.
:::

Most data on web pages are **unstructured**, and HTML alone has no vocabulary to say what the elements mean. With linked data, an application that knows the type of a resource can collect and combine data **from different sources**.

:::note[Beyond the slides: why JSON alone is not enough]
One sensor returns `{"temp": 21}`, another `{"t": 70}`, a third one `{"temperature": 294}`. A person guesses that they are Celsius, Fahrenheit and Kelvin. A program cannot. If all three refer to the **same concept** of a shared vocabulary, with the unit of measure, the program can compare them.
:::

### Knowledge Graphs

**Interoperability** can be addressed by annotating data with shared **knowledge bases**: vocabularies, ontologies, knowledge graphs.

A **knowledge graph** (KG) represents facts as a graph. Each fact is a **triple** `<subject, predicate, object>`:

```text
<Elton John, type, Musical Artist>
<Empty Sky, artist, Elton John>
<Sails, album, Empty Sky>
<Musical Artist, subClassOf, Artist>
<Artist, subClassOf, Person>
```

Formally, it is a quintuple $\langle E, L, T, P, A \rangle$:

| Symbol | Meaning | Example |
| --- | --- | --- |
| $E$ | **Entities** (constants) | Elton John |
| $L$ | **Literals**: strings, numbers (constants) | "Electric Piano"@en |
| $T$ | **Types** (unary predicates) | Album |
| $P$ | **Relations** (binary predicates) | artist |
| $A$ | **Axioms**: facts and general axioms | `type(Elton John, Musical Artist)` |

- **Facts**: types of entities, $t(e)$, and relations, $r(e_1, e_2)$ or $r(e, l)$.
- **General axioms**: at least the subtype relation, $\forall x \, (t_1(x) \rightarrow t_2(x))$, which gives a partial order over the types.

:::note[Beyond the slides: what axioms are for]
They allow **inference**. Nobody wrote that Elton John is a person, but it follows from three triples: he is a *Musical Artist*, every *Musical Artist* is an *Artist*, every *Artist* is a *Person*.
:::

**Open knowledge graphs**: **DBpedia** (automatically extracted from Wikipedia), **Wikidata**. Together with many others they form the **Linked Open Data Cloud**.

### RDF

:::tip[Definition]
**RDF** (*Resource Description Framework*) is a **data model** to represent data on the Web, based on **triples**, **directed labeled graphs** (sets of triples) and **URIs** (unique identifiers of resources).
:::

Everything can be a resource: a piece of information, a document, a concept. The names of the KG become **URIs**, shortened with prefixes:

```turtle
@prefix dbr:  <http://dbpedia.org/resource/> .
@prefix dbo:  <http://dbpedia.org/ontology/> .
@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

dbr:Elton_John     rdf:type         dbo:MusicalArtist .
dbr:Empty_Sky      dbo:artist       dbr:Elton_John .
dbo:MusicalArtist  rdfs:subClassOf  dbo:Artist .
dbr:Electric_Piano rdfs:label       "Electric Piano"@en , "Piano Elettrico"@it .
```

`dbr:Elton_John` is `http://dbpedia.org/resource/Elton_John`: unique in the world, and it can be opened in a browser.

:::caution[Slide 43: wrong prefix]
In the triple `<dbr:Elton_John, rdf:type, dbr:Musical_Artist>` the type should use the **ontology** prefix, `dbo:`, like the other types on the same slide (`dbo:Single`, `dbo:Album`). `dbr:` is for individual resources, `dbo:` for classes and properties.
:::

### Annotation Formats

RDF is a **heavy** standard to define vocabularies, too much for simple cases. There are lighter ways to use it:

| Format | Where | Notes |
| --- | --- | --- |
| **RDFa** | Attributes **inside HTML** | Simple and light. Search engines can understand a Thing without knowing its JSON |
| **Microdata** | Attributes inside HTML5 | Same purpose as RDFa |
| **JSON-LD** | **JSON** document | Suitable for APIs. The format of the Thing Description |

**Search engines** read these annotations and use them, e.g. for the information snippets shown in the results.

**Vocabularies** - A vocabulary is a set of **terms with their definition**. You can reuse an existing one, such as **schema.org** (e.g. `Product`), or create a new one. For Things, both: schema.org for general information, the Web Thing Model for the rest.

### RDFa

```html
<div vocab="http://model.webofthings.io/" typeof="WebThing">
  <h1 property="name">Raspberry Pi</h1>
  <p property="description">A simple WoT-connected Raspberry Pi.</p>
  <p>ID: <span property="id">1</span></p>
  <a property="url" href="http://devices.webofthings.io">Root URL</a>
  <div property="links" typeof="Properties">
    <a property="url" href="properties/">Properties of this web Thing</a>
  </div>
</div>
```

| Attribute | Meaning |
| --- | --- |
| `vocab` | The **vocabulary** used |
| `typeof` | The **type** of the element in that vocabulary |
| `property` | The **field** of the model that contains the value |

The user sees a normal page, a search engine finds a structured `WebThing`.

### JSON-LD

:::tip[Definition]
**JSON-LD** is a **JSON-based serialization of linked data**. It semantically extends JSON documents, by adding **context** and links, with keywords that start with `@`.
:::

| Keyword | Meaning |
| --- | --- |
| `@context` | URL of the **schema** used: it maps each key to its definition |
| `@id` | **Unique identifier** of the object, usually a URI |
| `@type` | URL that identifies the **type** of a value or object |

**From JSON to JSON-LD**:

```json
{
  "@context": "https://schema.org",
  "@id": "https://www.wikidata.org/entity/Q76",
  "@type": "Person",
  "name": "Barack Obama",
  "jobTitle": "44th President of the United States"
}
```

Without the first three lines it is ordinary JSON: `name` could be anything. With them, `name` means `https://schema.org/name`, the object is a `Person`, and it is the same person described in Wikidata. **Existing clients keep working**: they simply ignore the keys that start with `@`.

:::caution[Slide 53: errors in the JSON]
The last example has **two `@context` keys** in the same object, which JSON does not allow in practice: parsers usually keep only the last one, so the definition of `gender` is lost. Also, some quotes are typographic (`”`), which is a syntax error. The slide uses `"type"` instead of `"@type"`: it works, because schema.org defines `type` as an alias, but the general keyword is `@type`.
:::

**For Things**: the description of a device can be annotated with the `Product` schema of schema.org. All clients that know that context can process it automatically.

## Conclusions

- A **common application protocol is essential but not sufficient** for interoperability.
- A **standard set of APIs** and a **higher-level model**, describing metadata and functionality, are also needed.
- The **Web Thing Model** is a starting point, supported by a W3C working group.
- The battle for models and semantics is **strategic** and does not only involve open standards: in 2019 Apple, Google, Amazon and the Zigbee Alliance started a smart home standard over IP.

:::note[Beyond the slides: how that story continued]
The project on the slide, *Connected Home over IP*, is now called **Matter**, and the Zigbee Alliance is now the *Connectivity Standards Alliance*. Version 1.0 was released in October 2022.
:::

## Self-Test

**1.** What is the difference between IoT and WoT?

<details>
<summary>Solution</summary>

IoT is about connecting things and works on the lower layers with many incompatible protocols. WoT integrates things into the Web at the application layer, with HTTP, REST, JSON and WebSockets, hiding the differences below.

</details>

**2.** List the components of the IoT reference architecture. When is a gateway needed?

<details>
<summary>Solution</summary>

Sensor, actuator, device, gateway, IoT integration middleware, application. The gateway is needed when the device cannot connect directly to other systems: it forwards communication and translates protocols and formats.

</details>

**3.** Describe the four layers of the WoT.

<details>
<summary>Solution</summary>

Access (connecting Things to the Web with REST APIs), Find (describing and finding them), Share (sharing data securely), Compose (building applications and mashups).

</details>

**4.** Does the WoT replace MQTT?

<details>
<summary>Solution</summary>

No. It uses it below the Access layer and converts it into a uniform web interface.

</details>

**5.** Which integration pattern would you use for (a) a battery-powered ZigBee sensor, (b) a mains-powered lamp controlled from the phone at home, (c) 100,000 plugs with consumption analysis?

<details>
<summary>Solution</summary>

(a) Gateway. (b) Direct. (c) Cloud.

</details>

**6.** When is a WebSocket better than HTTP? What does it cost?

<details>
<summary>Solution</summary>

For real-time or event-driven data, when the server must push notifications: it avoids polling. The permanent connection consumes more battery and reduces scalability.

</details>

**7.** What are the three problems of findability?

<details>
<summary>Solution</summary>

Access (where to send requests), protocol format (which requests and how), protocol semantics (what they mean).

</details>

**8.** Distinguish properties, actions and events, with an example for a smoke detector.

<details>
<summary>Solution</summary>

Property: readable state, e.g. battery level. Action: invocable function, e.g. disable the alarm. Event: notification from the Thing, e.g. smoke detected.

</details>

**9.** What is a Thing Description, and why JSON-LD?

<details>
<summary>Solution</summary>

A document that describes metadata, properties, actions, events, security and protocol bindings of a Thing. JSON-LD keeps the simplicity of JSON and adds a context that gives each term a shared meaning, understandable by machines.

</details>

**10.** Write as RDF triples: "Room 202 is a room and contains lamp 7".

<details>
<summary>Solution</summary>

`<ex:Room202, rdf:type, ex:Room>` and `<ex:Room202, ex:contains, ex:Lamp7>`.

</details>

**11.** What do `@context`, `@id` and `@type` do?

<details>
<summary>Solution</summary>

`@context` maps the keys to the definitions of a vocabulary. `@id` uniquely identifies the object. `@type` states its type.

</details>

**12.** What are `vocab`, `typeof` and `property`?

<details>
<summary>Solution</summary>

RDFa attributes in HTML: the vocabulary, the type of the element, and the field to which the value belongs.

</details>

## Glossary

- **IoT** - Internet of Things, network of physical objects.
- **WoT** - Web of Things, integration of objects into the Web.
- **Sensor / actuator** - Reads from / acts on the physical world.
- **Middleware** - Software between applications and distributed platforms.
- **Gateway** - Intermediary that translates between protocols.
- **WebSocket** - Persistent, full-duplex connection between client and server.
- **HATEOAS** - Responses contain the links to the next actions.
- **CORS** - Mechanism that allows web pages to access other origins.
- **MQTT** - Lightweight publish/subscribe protocol.
- **CoAP** - REST-like protocol over UDP for limited devices.
- **mDNS** - Name resolution and discovery in the local network without a DNS server.
- **Mashup** - Application built by combining existing services.
- **Web Thing Model** - Model with metadata, properties, actions, things.
- **Thing Description** - JSON-LD document that describes a web Thing.
- **Ontology / vocabulary** - Shared definition of concepts and relationships.
- **Knowledge graph** - Knowledge represented as a graph of entities and relations.
- **RDF** - Data model based on subject-predicate-object triples.
- **RDFa** - RDF annotations in HTML attributes.
- **JSON-LD** - JSON with semantic context.
- **URI** - Unique identifier of a resource.
