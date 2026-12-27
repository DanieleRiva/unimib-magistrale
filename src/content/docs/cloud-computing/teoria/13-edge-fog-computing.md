---
title: Edge and Fog Computing
description: Limits of the centralized cloud, edge computing, three-tier architecture, fog computing and the computing continuum, MEC, NFV, SDN, 5G network slicing, orchestration, offloading and security.
sidebar:
  order: 13
---

:::note[Source]
Topic 03 (*Computing Continuum*), slides *Edge and Fog Computing*. The next page, [Web of Things](../14-web-of-things/), deals with the devices at the far end of this continuum.
:::

## Why the Return to Distribution

The history of computing **oscillates between centralization and decentralization**:

| Period | Model |
| --- | --- |
| 1960s-80s | **Centralized** |
| 1980s-2000s | **Decentralized** |
| 2005-2015 | **Centralized** |
| 2016-today | **Distributed** |

:::note[Beyond the slides: what each period means]
Mainframes with terminals, then PCs and client-server, then the cloud, then edge and IoT. The slide only gives the periods.
:::

## The Limits of the Cloud

With billions of IoT devices, the centralized model runs into serious difficulties:

| Limit | Why | Example |
| --- | --- | --- |
| **Latency** | Distance between devices and data centers | An autonomous vehicle must decide in **< 10 ms**, a cloud round trip can take **> 100 ms** |
| **Bandwidth** | Sending huge volumes of raw data is expensive and inefficient | Streaming 4K video from 10,000 cameras |
| **Privacy** | Sending sensitive data to third parties raises **sovereignty** issues | Healthcare data or facial recognition often cannot legally leave the premises |
| **Volume and velocity** | IoT data accumulate quickly | |
| **Scalability and costs** | Everything must be stored, processed and analyzed in the cloud | |

## Edge Computing

:::tip[Definition]
**Edge computing** is a **distributed** IT paradigm that moves compute power **physically closer to where data is generated**, usually an IoT device or sensor.
:::

![](../../../../assets/cloud-computing/cloud-vs-edge.png)

It allows **faster processing**, **less bandwidth** and **data sovereignty**. In cloud computing, instead, the computation takes place in a central location, with higher costs and response times.

### The Smart Park Example

Cameras detect the free spaces in a car park:

| | Cloud approach | Edge approach |
| --- | --- | --- |
| **What is sent** | HD video 24/7 | An **integer**: the number of free spaces |
| **Where it is processed** | In the cloud | On a **local edge node** |
| **Result** | High bandwidth, latency and storage costs | Little bandwidth, real-time updates, privacy |

:::note[Beyond the slides: some numbers]
One HD camera at about 4 Mbit/s produces 4 × 86,400 / 8 = 43,200 MB, i.e. about **43 GB per day**. With 50 cameras it is over 2 TB per day. The number of free spaces, sent every 10 seconds in a 100-byte message, is less than 1 MB per day.
:::

### Key Aspects

- **Low latency, real time**. *Latency* is the time needed to send data between two points of a network: it grows with distance and congestion. Local servers do the essential analysis and pre-processing and take real-time decisions. Only the essential data go to the cloud.
- **Geographically distributed**: servers and storage are where the data are generated.
- **Reliable and resilient**: a constant connection to the cloud is not needed, results can be sent when the connection is available. And there is **no single point of failure**.

### Use Cases

| Domain | Examples |
| --- | --- |
| **Smart cities** | Traffic lights optimized in real time from camera feeds, video surveillance that detects incidents without sending the raw footage |
| **Industry 4.0** | Vibration sensors and local gateways, predictive maintenance alerts in milliseconds. Critical operations on-premise, even isolated from the network (*air-gapped*) |
| **Healthcare** | Wearables that detect arrhythmias locally and send only alerts, 5G ambulances that process data on the way to the hospital, easier compliance (e.g. HIPAA) |
| **Automotive (V2X)** | Emergency braking on board or at the near edge, cooperative perception |

**V2X (Vehicle-to-Everything)**: cars communicate with traffic lights, other cars and pedestrians through edge nodes, the **RSUs** (*Road Side Units*).

![](../../../../assets/cloud-computing/v2x-cooperative-perception.png)

**Cooperative perception**: car A wants to overtake truck B and asks the edge node if the lane is clear. The node knows, from the sensors of car C, that C is arriving, **hidden from A**, and answers no. The required latency is < 10 ms: impossible with the cloud.

## The Edge-Cloud Architecture

:::tip[Definition]
The **edge computing architecture** is a **federated network structure** that extends cloud services to the edge of the network, by introducing edge devices between terminal devices and the cloud.
:::

![](../../../../assets/cloud-computing/edge-three-tier.png)

| Layer | Made of | Role |
| --- | --- | --- |
| **Terminal** | Sensors, smartphones, smart cars, cameras | **Collects raw data** and sends it to the upper layer |
| **Edge** | Base stations, access points, routers, switches, **gateways** | Gives access to devices, **stores and processes** their data, sends the results to the cloud |
| **Cloud** | High-performance servers and storage | **Powerful computing** and storage |

**Collaborative processing**: tasks are distributed along the continuum. Time-sensitive data are handled at the edge, the cloud provides backup and heavy processing.

### Edge Gateways

**Gateways** are the cornerstone of the edge architecture. They are like a **mini-cloud** on site, with security, low latency and local autonomy:

- provide wireless connectivity
- perform **protocol translation** and **firewalling**
- process and transmit device data.

They communicate constantly with the devices through **agents** installed on them. Millions of gateways monitor billions of devices. Some devices can act as limited gateways, but usually gateways are separate.

### Open Issues Between Edge and Cloud

- High-latency communication between cloud and devices.
- Slow resource management and scaling.
- Edge devices (sensors, smartbands) have **few resources**, and cannot store and process complex data in real time.
- **Bottleneck**, if most devices connect to the same data center.
- Security and privacy in data transfer.

An **intermediate layer** is needed: the fog.

## Fog Computing and the Computing Continuum

:::tip[Definition]
**Fog computing** is a distributed computing model that provides **computing and storage resources at multiple layers of the network hierarchy**, from the edge to the cloud, with the goal of optimizing resource utilization and minimizing latency.
:::

![](../../../../assets/cloud-computing/computing-continuum.png)

The picture shows the continuum: **billions** of devices, **millions** of edge nodes, **thousands** of fog nodes, **hundreds** of data centers. Toward the cloud, nodes become fewer, more powerful and more distant.

| | Edge | Fog |
| --- | --- | --- |
| **Focus** | The device/network **boundary** | The whole **hierarchy**, from edge to cloud |
| **Position** | On the device or next to it | At **multiple layers** between edge and cloud |
| **Resources** | Limited | Greater: it handles the loads that edge devices cannot |

They are **complementary** approaches.

:::note[Beyond the slides: an analogy]
A small clinic (edge) treats urgent cases immediately with few tools. The local hospital (fog) has more equipment and covers a district. The national research center (cloud) has everything, but it is far away: you do not go there for a cut, but it is where the data of all patients are studied.
:::

### Characteristics of Fog Computing

| Characteristic | How it is achieved |
| --- | --- |
| **Distributed infrastructure** | **Fog nodes**, a sort of small data center, at multiple layers. They have processing, storage and networking, and **filter data** between edge and cloud |
| **Scalability** | Resources added where they are needed, **decentralized management**, dynamic allocation, **offloading** to the cloud |
| **Delay tolerant** | It keeps working despite network delays or disruptions: local processing, redundancy, offloading, scheduling and priorities |
| **Cost and energy efficiency** | Data processed close to the source, no continuous transmission, less dependence on the cloud, greener computing |
| **Mobility** | It adapts to the movement of devices and users |

**Mobility** is achieved through:

1. **Handover management**: service continuity when a device moves from one fog node to another.
2. **Context awareness**: services adapted to the user's context.
3. **MEC**: servers with low latency and high bandwidth for mobile devices, especially with 5G.

:::caution[Slide 16: "fog modes"]
It is a typo for **fog nodes**.
:::

### Mobile Edge Computing (MEC)

**Virtualized** computing, storage and memory resources are made available **inside the mobile radio network**, usually in the **RAN** (*Radio Access Network*), i.e. near the antennas.

![](../../../../assets/cloud-computing/mobile-edge-computing.png)

In the picture, the car sends its V2X data to the MEC next to the antenna and receives alerts. The robot is controlled by an industrial edge node. The central clouds are reached only through the mobile network.

:::note[Beyond the slides: the acronym]
ETSI has renamed it **Multi-access Edge Computing**, because it also applies to Wi-Fi and fixed networks. The slides use both names (20 and 23).
:::

## Enabling Technologies

| Technology | Role |
| --- | --- |
| **Containers** | Lightweight packaging for edge applications |
| **NFV** (*Network Functions Virtualization*) | Network appliances (firewalls, routers) become **software** |
| **Gateways** | Protocol translation, firewall, preliminary processing |
| **Orchestration** | Coordinates resources in heterogeneous cloud-fog-edge environments. K3s and KubeEdge distribute the load based on SLA metrics |
| **Unikernels** | Application and OS libraries compiled into **a single tiny binary**, for extreme efficiency. Perhaps the future |

### NFV and SDN

![](../../../../assets/cloud-computing/sdn-nfv.png)

:::note[Beyond the slides: the two acronyms in the picture]
The slide shows the picture without explaining it.

- **SDN** (*Software-Defined Networking*, left): separates the **control plane** (deciding where packets go) from the **forwarding plane** (moving them). A central **controller** programs the switches through the *southbound* interface, and offers applications a *northbound* interface. The network becomes programmable.
- **NFV** (right): network functions that used to be dedicated hardware (routing, load balancer, firewall, DPI) become **software in VMs**, on standard servers.

In short: SDN virtualizes **control** of the network, NFV virtualizes its **functions**. They are independent, but work best together.
:::

### Network Slicing

From 2G to 4G the goal was always to improve the **data rate**. 5G also focuses on **latency, reliability, number of users and energy consumption**, which are just as important and enable new services. **Virtualization** plays a fundamental role.

:::tip[Definition]
A **network slice** is a **separate, specialized virtual network** that runs on a **shared physical infrastructure**. It is created with NFV and SDN.
:::

![](../../../../assets/cloud-computing/network-slicing.png)

- **Customization**: each slice has dedicated resources (QoS, bandwidth). A slice for video streaming and one for connected cars have opposite needs.
- **Business model**: slices are created by the **network operator** and *sold* to the **slice tenant**, the service provider.
- **Edge integration**: MEC nodes host the virtual functions in the RAN, bringing the slice close to the user.

**The three 5G service classes** mentioned in the conclusions:

| Class | Name | For |
| --- | --- | --- |
| **eMBB** | *Enhanced Mobile Broadband* | High data rates: video, VR |
| **URLLC** | *Ultra-Reliable Low-Latency Communications* | Vehicles, remote surgery, industrial robots |
| **mMTC** | *Massive Machine-Type Communications* | Huge numbers of low-power sensors |

:::note[Beyond the slides: a slice is like a VM]
The hypervisor divides a physical server into isolated VMs, each with its own resources and purpose. Slicing does the same with a whole network, from the antenna to the core.
:::

## Kubernetes at the Edge

Managing 5 servers in a data center is easy. Managing **10,000 distributed nodes with unstable connections** is not.

| Need | Solution |
| --- | --- |
| **Little memory** | **K3s**: lightweight binary, without non-essential drivers, runs in < 512 MB of RAM |
| **Edge autonomy** | If the connection to the control plane is lost, the node must **keep its local Pods running** (e.g. the safety stop of a factory) |
| **Split architecture** | **KubeEdge**: the control part (*CloudCore*) is in the cloud, the agent (*EdgeCore*) on the device |

:::note[Beyond the slides: what standard Kubernetes would do]
When a node does not respond, the standard control plane marks it `NotReady` and after about 5 minutes evicts its Pods, recreating them on other nodes. In a data center this is right: the node is probably broken. At the edge it is wrong: the node is fine, only the connection is missing, and the sensor it controls is not reachable from another node. This is why adapted distributions are needed. See [Kubernetes architecture](../../laboratorio/06-kubernetes/#architecture).
:::

## Technical Challenges

### Resources and Service Placement

- **Resource orchestration**: CPU, memory and energy at the edge are **finite**, unlike the (almost) infinite cloud. Algorithms are needed for load balancing, admission control and autoscaling, on unreliable networks.
- **Service placement**: *where* should a service run, on the device, at the edge or in the cloud? The goal is to **minimize latency and energy and maximize throughput**.

| | Device | Edge/Fog | Cloud |
| --- | --- | --- | --- |
| **Latency** | Minimal | Low | High |
| **Resources** | Very few | Medium | Practically unlimited |

It is an **NP-hard** combinatorial problem that must be solved **dynamically**, so heuristics or game theory are used. The system must also adapt: move heavy tasks (e.g. AI inference) to the edge, but go back to the device or the cloud if the connection fails.

### Offloading

:::tip[Definition]
**Offloading** is the transfer of a task from a device to a more powerful node, in the fog or in the cloud.
:::

- **To the fog**: when low latency is needed (VR/AR) or data are too large to go far.
- **To the cloud**: for heavy computation (big data, ML training).

**Questions to decide**: is the network stable (5G or 3G)? Is the battery low (offload to save energy)? Is the local queue full (load balancing)?

| Decision | Based on |
| --- | --- |
| **Static** | Predefined rules, from the features of the application |
| **Dynamic** | Real-time state of the network and battery |
| **Hybrid** | A combination of the two |

**ML-based** systems predict network conditions and optimize decisions dynamically, for QoS and energy efficiency.

:::note[Beyond the slides: when offloading pays off]
Compare the time to do it locally with the time to send it and have it done:

$$
T_{local} = \frac{C}{f_{device}} \qquad T_{offload} = \frac{D}{B} + \frac{C}{f_{server}} + RTT
$$

where $C$ is the number of CPU cycles, $D$ the data to send, $B$ the bandwidth and $f$ the CPU speed. **Offload if $T_{offload} < T_{local}$**.

**Example**: a photo of 2 MB (16 Mbit) needs 10 Gcycles. The phone has 2 GHz → 5 s. An edge server has 20 GHz, with 100 Mbit/s and RTT 10 ms → 0.16 + 0.5 + 0.01 = **0.67 s**: offload. With 3G at 2 Mbit/s → 8 + 0.5 + 0.1 = 8.6 s: better locally.

So offloading is convenient for tasks with **a lot of computation and few data**, on a good network.
:::

### Data and Mobility

- **Data reduction**: raw streams are filtered at the edge and only the insights are sent.
- **Caching**: which contents to keep at the edge (as in a CDN), with limited storage and moving users.
- **Privacy vs utility**: keeping data local protects them, but a global model needs everyone's data. The solution is **federated learning**.
- **Service migration**: live migration of VMs or containers to **follow the user** (*Follow Me Cloud*), e.g. a car that moves between 5G towers.
- **Handoff costs**: migration costs downtime and bandwidth, to be weighed against the benefit of proximity.
- **Heterogeneity**: consistent QoS while changing network (Wi-Fi, 5G, LTE).

:::note[Beyond the slides: federated learning]
Each node trains the model **on its own data** and sends only the **weights** to a server, which averages them and sends back the improved model. The data never leave the node. Example: smartphone keyboards that learn new words without sending what you type.
:::

### Security

| Risk | Why at the edge | Mitigation |
| --- | --- | --- |
| **Physical security** | Cloud servers are in bunkers, edge nodes on street lamps: theft, tampering, fake nodes | **TPM** chips, **Secure Boot** |
| **Network surface** | Billions of devices = billions of attack vectors (botnets such as **Mirai**) | **Zero Trust**, network segmentation |
| **Data sovereignty** | Data must stay within a jurisdiction, e.g. a country or a factory | Filtering rules on the **edge gateways** |
| **Privacy** | Sensitive data, e.g. faces | Local analysis, only metadata sent; **federated learning** |

**Zero Trust** means that no device is trusted just because it is inside the network: every access is authenticated and authorized.

## Decentralized FaaS

A research example presented in class: a **federation of geographically distributed edge nodes**, each able to run functions ([FaaS](../07-serverless/)). There is no central coordinator.

![](../../../../assets/cloud-computing/dfaas-architecture.png)

| Component of each node | Role |
| --- | --- |
| **Proxy** | Receives HTTP requests, and executes them locally or **forwards** them to another node |
| **FaaS platform** (OpenFaaS) | Creates, runs and manages functions |
| **Agent** | Manages and distributes the load: reads the metrics, talks to other agents over a **peer-to-peer network** and configures the proxy |

In the picture, `Req1` is served by node 1, while `Req2` arrives at node 1 but is forwarded to node *n*, which is less loaded.

**How it decides**, in three modules: prediction of the **incoming load** → model of **node performance** → **load distribution strategy**. The performance models are trained offline on data collected automatically, and then adapted online.

**Multi-agent reinforcement learning** (MARL): each node is an agent that learns when to process locally, forward or reject requests, in a shared environment.

- **Difficulties**: the environment is **non-stationary**, because the others are learning too. Each agent has **partial observability**. Computational complexity grows.
- **Result**: distributed agents with limited knowledge come close to the optimum, with a gap of about **4%** compared to MILP (*Mixed-Integer Linear Programming*, the exact centralized solution).

## Conclusions

- **Paradigm shift**: from the centralized cloud to a distributed **edge-cloud continuum**.
- **Complementarity**: fog and edge for real-time, privacy-sensitive, high-volume data. The cloud for heavy analytics and archives.
- **5G as an enabler**: network slicing and MEC deliver different services on one infrastructure.
- **Open challenges**: orchestration and security.
- **Future**: 6G and AI-native edge.

## Self-Test

**1.** What are the main limits of the centralized cloud for IoT?

<details>
<summary>Solution</summary>

Latency, bandwidth, privacy and data sovereignty, volume and velocity of data, scalability and costs.

</details>

**2.** Define edge computing and give an example with its benefits.

<details>
<summary>Solution</summary>

A distributed paradigm that moves computation close to where data are generated. Smart park: the local node analyzes the video and sends only the number of free spaces. Less bandwidth, real-time answers, privacy.

</details>

**3.** Describe the three-tier architecture.

<details>
<summary>Solution</summary>

Terminal layer (devices that collect raw data), edge layer (base stations, routers, gateways that store and process them), cloud layer (heavy computing and storage).

</details>

**4.** What is the difference between edge and fog?

<details>
<summary>Solution</summary>

Edge is about the boundary between device and network. Fog distributes resources over multiple layers, from edge to cloud, and takes on the loads that edge devices cannot handle. They are complementary.

</details>

**5.** How does fog computing support mobility?

<details>
<summary>Solution</summary>

Handover management, context awareness and Mobile Edge Computing.

</details>

**6.** What is a network slice? Who creates it and who uses it?

<details>
<summary>Solution</summary>

A separate, specialized virtual network on shared physical infrastructure, created with NFV and SDN. The network operator creates it and sells it to a slice tenant.

</details>

**7.** Distinguish SDN and NFV.

<details>
<summary>Solution</summary>

SDN separates the control plane from the forwarding plane and centralizes control in a programmable controller. NFV turns network appliances into software running on standard servers.

</details>

**8.** Why is standard Kubernetes not ideal at the edge? What are the solutions?

<details>
<summary>Solution</summary>

It needs too many resources and assumes a stable connection between nodes and control plane. K3s is a lightweight version. KubeEdge puts control in the cloud and an autonomous agent on the device, which keeps Pods running without a connection.

</details>

**9.** When should a task be offloaded to the fog, and when to the cloud?

<details>
<summary>Solution</summary>

To the fog when latency must be low or data are too large to send far. To the cloud when heavy computation is needed. The decision also depends on network, battery and local queue.

</details>

**10.** List two security risks specific to the edge, with mitigations.

<details>
<summary>Solution</summary>

Physical access to the nodes (TPM, Secure Boot). Very large attack surface, e.g. botnets (Zero Trust, network segmentation).

</details>

**11.** What are the components of a node in the decentralized FaaS architecture?

<details>
<summary>Solution</summary>

Proxy (manages and forwards HTTP requests), FaaS platform (runs functions), agent (manages and distributes the load, communicating with the others peer-to-peer).

</details>

## Glossary

- **Edge computing** - Processing close to where data are generated.
- **Fog computing** - Resources at multiple layers between edge and cloud.
- **Computing continuum** - Continuity of resources from device to cloud.
- **Latency** - Time needed to send data between two points.
- **Gateway** - Node that connects devices to the network, translating protocols.
- **RAN** - Radio Access Network, the part of the mobile network with the antennas.
- **MEC** - Mobile (Multi-access) Edge Computing.
- **V2X / RSU** - Vehicle-to-Everything, and its roadside nodes.
- **NFV** - Network functions as software.
- **SDN** - Networks with centralized, programmable control.
- **Network slice** - Specialized virtual network on shared infrastructure.
- **eMBB, URLLC, mMTC** - Classes of 5G services.
- **K3s / KubeEdge** - Kubernetes adapted to the edge.
- **Offloading** - Transferring a task to a more powerful node.
- **Service placement** - Choice of where to run a service.
- **Handover / handoff** - Passage of a device from one node to another.
- **Federated learning** - Distributed training that shares weights, not data.
- **Zero Trust** - No implicit trust, every access is verified.
- **TPM** - Chip that stores keys and verifies the integrity of a machine.
- **Unikernel** - Application and OS libraries in one minimal binary.
