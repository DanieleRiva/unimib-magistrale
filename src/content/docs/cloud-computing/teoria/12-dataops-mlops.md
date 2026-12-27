---
title: DataOps and MLOps
description: Data pipelines with microservices and publish/subscribe, DataOps, MLOps, differences from DevOps, the three MLOps setups, feature store, model registry, triggers, model drift and data drift.
sidebar:
  order: 12
---

:::note[Source]
Topic 02, slides *DataOps and MLOps*. It applies the principles of [DevOps](../11-devops/) to data and to machine learning.
:::

## Data Pipelines

:::tip[Definition]
A **data pipeline** is a set of actions that **extract, transform, process and serve** data from various sources. It is similar to ETL (*Extract, Transform, Load*), but its aim is to serve data for **data apps**.
:::

- **Data app**: umbrella term for tools that use data to **deliver insight** or **act automatically**.
- **Job**: one automated process. Example: take these columns from a database, enrich them with an external API, select some rows, replace missing values with the median, load everything into another database. A pipeline is made of **many jobs**.

| | Batch | Streaming |
| --- | --- | --- |
| **Processing** | Data is collected and processed in groups | **Continuous flow**, in real time |
| **Example** | Nightly sales report | Traffic sensor |

Mixed scenarios are often the norm.

## Microservices and Data Pipelines

Microservices very often communicate with a **publish/subscribe** system:

- A **producer** publishes a message on a **topic**.
- The **consumers** subscribed to the topic receive it.

The key principle is **decoupled communication**: producers do not know who subscribes, consumers do not know who publishes. New listeners and publishers can be added without disrupting existing processes ([messaging pattern](../10-microservices-patterns/#asynchronous-messaging)).

### Message Queue + Microservices = Agile Pipeline

A pipeline can be built by **chaining several microservices**. Each one:

1. **listens** for the arrival of some data
2. performs its **designated task**
3. optionally **publishes** its own messages to a topic, for the next stage.

It often also reads files or updates a database.

![](../../../../assets/cloud-computing/data-pipeline-microservices.png)

### Two Important Advantages

**Rolling updates (progressive delivery)**. Several microservices can listen to the same data without knowing about each other, and the platform delivers every message to every subscriber. To upgrade a stage:

1. The production version **stays online**.
2. The new version runs **in parallel**, consuming the same data and producing its own output.
3. Both outputs are monitored, and the old version is decommissioned when it is no longer useful.

Upgrades are therefore more frequent and carry less risk, sometimes none.

**Event replay**. Consumed messages do not disappear. Once published, they are **immutable** and can be retained even "forever" (in Kafka). A new pipeline can **replay the stream** and process every message ever received. If it is faster than the arrival rate, it will eventually catch up with the present.

:::note[Beyond the slides: load balancing or a copy to everyone?]
The slide puts both ideas together. In Kafka, the difference depends on the **consumer group**:

- Consumers in the **same group** share the messages: each message goes to only one of them. This is **load balancing**.
- **Different groups** each receive **all** the messages. This is what makes the parallel run of two versions possible.

Replay works because Kafka keeps a **log**, and each group only remembers its position (*offset*): to start again, just move the offset back.
:::

## DataOps

### From DevOps to DataOps

If pipelines are loosely coupled microservices, then they are **software products**, and software engineering methods can be applied to them. Microservices are the **key enabler**:

- Teams are organized around a specific microservice.
- Cross-functional teams with well-defined functions give more productivity and quality.
- New capabilities are integrated easily, without changing existing components.
- New versions run in parallel: less risk, faster innovation.
- The life cycle of each service is easier to maintain (correct, redeploy, resynchronize, decommission).

:::tip[Definition]
**DataOps** is a **collaborative data management practice** that improves the **communication, integration and automation of data flows** between **data managers** (data engineers, data architects) and **data consumers** (data scientists, business analysts, business teams) across an organization (Gartner).
:::

**Objectives**:

- Optimize the data and analytics life cycle in terms of **speed and quality**.
- In practice, reduce the **end-to-end cycle time**: from an idea to the charts and models that create value.
- Reliability and **data quality**.

**How**: with technology that automates the design, deployment and management of data deliveries, and by fostering collaboration among data scientists, analysts, data engineers, IT and quality assurance.

### What It Shares with DevOps

**Automation** (CI/CD), **testing**, **environment management** (sandbox, staging, production), **version management** (of **data and code**), **monitoring**.

### What Is Different

DevOps shows its limits with applications that process data in real time. Here **the application is a data flow**: data enters at one end, goes through many steps and exits as models, reports and dashboards. Taking care of the pipeline in production is the *Ops* aspect of data analysis.

The differences come from the specific nature of data science:

- **Repeatability** of results.
- Monitoring of **data quality** as well as performance: results can change quickly depending on the data.
- **Sandbox and production** are two different pipelines.

![](../../../../assets/cloud-computing/value-innovation-pipeline.png)

| | Value pipeline | Innovation pipeline |
| --- | --- | --- |
| **Direction** | Data → **production** → value | Idea → **development** → production |
| **What changes** | The **data** flows, the code is stable | The **code** changes, on controlled data |
| **Purpose** | Continuously deliver insight to the business | Create new analytics |

:::note[Beyond the slides: how to read the picture]
The two pipelines cross in *Production*. The horizontal bar says that quality must be checked on the **data** that flows (are today's values plausible?), the vertical one that it must be checked on the **code** before release (does the new version work?). In DevOps only the second check exists.
:::

### Orchestrators and Data Monitoring

**Orchestrators** manage the complexity of pipelines, handling data from extraction to consumption: storage, preparation, processing, visualization. Examples: **Apache NiFi, AWS Glue, Azure Data Factory, Airflow, Talend**.

![](../../../../assets/cloud-computing/dataops-process.png)

Compared with DevOps, the process has a **sandbox management** phase at the start, and **orchestration** both during CI and in production. The users change too: DevOps is for **software engineers**, comfortable with languages and tools. DataOps is for **data scientists, engineers and analysts** who just want to analyze data and build models.

**Statistical process control** (SPC) is a lean manufacturing tool. It measures the data and the operational characteristics of the pipeline, making sure that the **statistics remain within acceptable ranges**.

:::note[Beyond the slides: an example of SPC]
A pipeline loads about 10,000 orders a day. SPC knows the mean and the usual variability, and sets an acceptable range, e.g. from 8,500 to 11,500 (mean ± 3 standard deviations). One day 2,000 arrive: no software error, all tests pass, but the data are clearly incomplete. The alarm goes off **before** a wrong report reaches the management.
:::

## MLOps

The **life cycle of a machine learning model**:

1. Collect and process raw data
2. Analyze the data
3. Process the data for training
4. Construct, train and test the model
5. Validate and tune the model
6. Deploy and monitor the model

**Why MLOps?** The whole cycle must be **repeated many times**, because data change. By hand, it takes hours of work and the maintenance cost of the models is **added** to that of the software that uses them.

:::tip[Definition]
**MLOps** is a set of practices that apply **DevOps principles to machine learning**, to create machine learning products that you can **verify, trust and maintain in the long term**.
:::

It is the intersection between machine learning and DevOps practices: it speeds up development, ensures continuous delivery and reduces maintenance costs.

![](../../../../assets/cloud-computing/ml-pipeline.png)

**Shared with DevOps**: code and component testing, automation, continuous integration of code, continuous delivery into production, cross-team collaboration, feedback loops.

### MLOps vs DevOps

| | DevOps | MLOps |
| --- | --- | --- |
| **Goals** | Automate software quality checks and feedback loops | Support the **ML life cycle** with automated quality checks |
| **Components** | Continuous integration + continuous delivery | **Continuous training + continuous validation** |
| **Deployment cycles** | Frequent iterations | Long, continuous, resource-hungry **(re)training** cycles |
| **Team** | Software developer + QA engineer + DevOps | Data scientist + ML engineer + data engineer |
| **Main deliverable** | Code, executable | **Model, data, metadata**, training parameters, data processing pipeline |
| **Quality assurance** | Code tests | **Data and model validation** |

### Two Different Life Cycles

| | Software | Machine learning |
| --- | --- | --- |
| **Steps** | Coding → unit tests → peer review → approval → commit → test release → production release | Analyze data → prepare data → build model → evaluate → optimize → deploy → **monitor and retrain** |
| **Goal** | Cover **functional requirements** | **Optimize metrics** |
| **Quality depends on** | The code | Data, choice of algorithm, parameters |
| **Technology** | Mostly one tech stack | A combination of many libraries and tools |
| **Outcome** | **Deterministic** | **Changes** based on data |

### Roles and Challenges

![](../../../../assets/cloud-computing/mlops-roles.png)

- **Data and business needs evolve constantly**: models must be continuously realigned with production data and original goals.
- **No common language or tools** among business, data science and IT teams.
- **Data scientists** focus on building and evaluating models, and struggle to cover many other roles, especially at scale.

## Three MLOps Setups

| | 1. Manual implementation | 2. Continuous model delivery | 3. CI/CD of pipelines |
| --- | --- | --- | --- |
| **What is automated** | Nothing (no MLOps) | Training, validation and deployment of **new model versions** | Development, testing and deployment of the **pipelines themselves** |
| **What is deployed** | A **model** | A **training pipeline** | **New pipelines**, continuously |
| **Limit** | Slow, every update by hand | Pipelines still tested and deployed by hand | Complexity |

### 1. Manual Implementation

![](../../../../assets/cloud-computing/mlops-manual.png)

The picture is split into an **experimental stage** (data scientists, ML engineers) and a **deployment stage** (operational teams, software engineers):

1. Data are stored in a **data store**, then processed, analyzed and used to build the model, all by hand.
2. When it reaches the required performance, the model is pushed to a **code repository**.
3. The engineering team **manually integrates** it into the application.
4. Operations monitors performance. A dip may mean that the model must learn new trends.
5. Bugs and unexpected predictions are reported to the data science team, and **the cycle starts again by hand**.

### 2. Continuous Model Delivery

The main feature: the deployed model has a pipeline that **continuously trains it on new data**, even after deployment.

![](../../../../assets/cloud-computing/mlops-continuous-model-delivery.png)

| Component | Role |
| --- | --- |
| **Feature store** | **Shared repository of processed features**, with standard definitions. All pipelines, in experiments and in production, use the same data |
| **Automated model building** | Data processing, model selection, training, testing and validation. Human intervention only for exceptions. Modular code: models and data can be replaced |
| **Source repository** | Contains the modular code of the pipeline, from which it is deployed |
| **Automated training pipeline** | When triggered, fetches updated features, retrains and validates the model |
| **Model registry** | **Stores trained and validated models** with architecture, weights and versions, ready for deployment |
| **Model services** | The application retrieves the best model from the registry and uses its predictions |
| **Performance and user data collection** | New data and metrics, sent back to the feature store |
| **Trigger** | Starts the training pipeline |

:::caution[The key difference from the manual setup]
In the manual setup, a **model** goes into production. Here, a **pipeline** goes into production, and it produces the models. This is why a new model does not need a new project.
:::

**How the model creation pipeline works inside**: the features are split into training, test and validation sets. The metrics of each phase are stored, and an operator receives a summary to compare the models.

![](../../../../assets/cloud-computing/mlops-model-creation-pipeline.png)

#### When Is Retraining Triggered?

| Trigger | When |
| --- | --- |
| **Manual** | After a review by the data science team |
| **Scheduled** | At fixed times: weekends, low-traffic hours, every month |
| **Performance degradation** | A metric falls below a **threshold** |
| **Data changes** | A process detects significant changes in the input data (*data drift*). It is **proactive**: it retrains *before* performance drops |

If automatic retraining is impossible or too expensive, a new model is developed and deployed manually.

:::note[Beyond the slides: why the feature store matters so much]
It prevents **training-serving skew**. Suppose that in training the "average spending" of a customer is computed over 30 days by a Python script, and in production over 28 days by a Java service. The model receives numbers with a different meaning from those it learned from, and gives wrong predictions without any error message. With a feature store, the calculation is defined only once.
:::

**Advantages**: faster prototyping, easy swapping of models with different architectures, simpler deployment thanks to modularity. **Remaining problems**: pipelines are still **tested, debugged and deployed manually**, with possible incompatibilities when a component is updated.

### 3. Continuous Integration and Delivery of Pipelines

Building, testing and deploying the **pipelines themselves** is automated.

![](../../../../assets/cloud-computing/mlops-pipeline-cicd.png)

- **Pipeline CI**: builds the source code and runs the tests. The output is a set of components (packages, executables, artifacts) ready for deployment.
- **Pipeline CD**: automatically deploys new pipelines to the target environment.
- Components are **modular and containerized**, for reproducibility between development and production.

Two new elements compared with setup 2: the **tests** and the **package store**.

**Tests go beyond the code**:

| Test | What it checks |
| --- | --- |
| **Data validation** | Schema, quality, distribution |
| **Model validation** | Convergence, sanity of the outputs, performance on the test set |
| **Component integration** | Each component works and starts the next step |
| **End-to-end** | The whole pipeline |

Special attention goes to **data processing** (an error in scaling or in feature engineering silently ruins the model) and to **model analysis** (wrong metrics lead to wrong decisions).

**Package store**: centralized location for packaged and tested pipelines. It is to pipelines what the **model registry** is to models. Pipelines are then deployed to a test environment or directly to production, manually or automatically.

**Benefit**: teams can quickly try new features, architectures and hyperparameters, and stay up to date with ML trends.

## Issues: Model Drift and Data Drift

| | Model drift | Data drift |
| --- | --- | --- |
| **What changes** | The **business requirements or the concept** to predict | The **statistical distribution of the input data**, compared to training data |
| **Example** | *Fraud detection*: the company changes its definition of suspicious transaction | *Retail*: seasonality, new preferences, new products |
| **Consequence** | The model may need to be **redesigned** or retrained | The model may need to be **retrained** on recent data |

:::note[Beyond the slides: names used elsewhere]
What the slides call *model drift* is often called **concept drift** in the literature: the relationship between input and output, $P(Y \mid X)$, changes. **Data drift** changes the input distribution, $P(X)$. Many sources use *model drift* as a generic name for the loss of performance over time, whatever the cause. For the exam, use the definitions of the slides.
:::

### The Hardest Part of AI Is Not AI

**Only a small fraction of a real-world ML system is ML code** (Google, *Hidden Technical Debt in Machine Learning Systems*, NIPS 2015). Everything around it is much bigger.

![](../../../../assets/cloud-computing/ml-code-fraction.png)

## Self-Test

**1.** What is a data pipeline, and how can microservices implement one?

<details>
<summary>Solution</summary>

A set of actions that extract, transform, process and serve data for data apps. Each stage is a microservice that listens to a topic, performs its task and publishes the result to another topic.

</details>

**2.** How does a publish/subscribe system allow a stage to be updated without downtime?

<details>
<summary>Solution</summary>

The new version subscribes to the same topic and runs in parallel with the old one, receiving the same data. The two outputs are compared, and then the old version is decommissioned.

</details>

**3.** What is event replay?

<details>
<summary>Solution</summary>

Published messages are immutable and can be retained. A new consumer can read the stream from the beginning and process all historical data.

</details>

**4.** Define DataOps and list two differences from DevOps.

<details>
<summary>Solution</summary>

A collaborative data management practice to improve communication, integration and automation of data flows between data managers and data consumers. Differences: the application is a data flow, so **data quality** is monitored too (e.g. with SPC). There are two pipelines, value and innovation. Data are versioned as well as code. Orchestration is needed in production.

</details>

**5.** What replaces "CI + CD" in MLOps, and why?

<details>
<summary>Solution</summary>

Continuous training and continuous validation. The quality of a model depends on data, which change over time: even without changes to the code, the model must be retrained and validated.

</details>

**6.** Compare the three MLOps setups.

<details>
<summary>Solution</summary>

Manual: every step, integration and update is done by hand. Continuous model delivery: a training pipeline is deployed, which automatically retrains, validates and delivers new models. CI/CD of pipelines: the building, testing and deployment of the pipelines themselves are also automated.

</details>

**7.** What is the difference between feature store, model registry and package store?

<details>
<summary>Solution</summary>

Feature store: processed and standardized **features**. Model registry: trained and validated **models**, with versions. Package store: tested and packaged **pipelines**.

</details>

**8.** In December, a recommendation model performs worse because customers buy gifts. Model drift or data drift? What do you do?

<details>
<summary>Solution</summary>

Data drift: the distribution of the input data has changed (seasonality). Retrain on recent data, ideally with an automatic trigger that detects the change in the data.

</details>

**9.** Which triggers can start the training pipeline? Which is proactive?

<details>
<summary>Solution</summary>

Manual, scheduled, performance degradation, data changes. The last one is proactive: it acts before the model's performance gets worse.

</details>

## Glossary

- **Data pipeline** - Automated chain of jobs from data sources to data apps.
- **ETL** - Extract, Transform, Load.
- **Publish/subscribe** - Messaging in which producers and consumers are decoupled by topics.
- **Event replay** - Reprocessing of messages already consumed.
- **DataOps** - DevOps principles applied to data flows.
- **Orchestrator** - Tool that coordinates the jobs of a pipeline, e.g. Airflow.
- **SPC** - Statistical process control on data and pipelines.
- **MLOps** - DevOps principles applied to machine learning.
- **Feature** - Input variable of a model, derived from raw data.
- **Feature store** - Shared repository of standardized features.
- **Model registry** - Repository of versioned trained models.
- **Package store** - Repository of tested pipelines ready for deployment.
- **Continuous training** - Automatic retraining on new data.
- **Data drift** - Change in the distribution of input data.
- **Model drift** - The model no longer reflects the objectives or the phenomenon.
