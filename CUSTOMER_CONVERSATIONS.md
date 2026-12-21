# Customer Conversations — TokenTuner

**Project:** TokenTuner  
**Purpose:** Early customer discovery and validation  
**Research approach:** Informal conversations with three developers/students who use LLM APIs across different project contexts.

---

## 1. Overview

To understand how developers use large language models and the challenges they face when managing API costs, I spoke informally with three individuals from my network.

Each person represented a different usage context:

1. Hackathon development and rapid prototyping.
2. Major academic and engineering projects.
3. Personal projects, experimentation and research.

The objective was to understand:
- How frequently they use LLM APIs.
- What influences their model selection.
- Whether API costs are a concern.
- How they currently monitor and optimize usage.
- Whether they would find a dedicated LLM cost optimization tool useful.

These conversations were exploratory and intended to identify recurring problems rather than establish statistically representative market demand.

---

# 2. Conversation 1 — Hackathon Development

**Persona:** Student developer / Hackathon participant  
**Context:** Building AI-powered applications under tight deadlines.

### Background

The first conversation was with a friend who regularly participates in hackathons and used LLM APIs to integrate AI capabilities into prototypes.

During hackathons, the primary objective is to build a working solution within a limited period. LLMs are used for tasks such as:
- Integrating AI-powered features.
- Generating and summarizing content.
- Implementing chatbots and assistants.
- Experimenting with different prompts.
- Quickly testing different models and approaches.

### Key discussion points

**1. How do you choose which model to use?**

Model selection is generally driven by response quality, ease of integration and availability. When working under a deadline, developers tend to choose a model that works rather than spend significant time comparing alternatives.

**2. Do you monitor API usage and costs?**

Usage is not always monitored closely during hackathons. The focus is on getting the application working, and cost considerations often become more important when usage increases or API credits are limited.

**3. What makes cost optimization difficult?**

Changing models can affect output quality, and there is limited time to test multiple alternatives. Developers also need to understand whether a cheaper model can handle the same task reliably.

### Pain points identified

- Limited time for model comparison.
- Difficulty balancing cost and output quality.
- Lack of visibility into the cost implications of different model choices.
- Potentially unnecessary spending when experimenting with prompts and models.

### TokenTuner relevance

TokenTuner could help hackathon developers estimate workload costs and compare alternatives before committing to a particular model.

The ability to enter workload characteristics and quickly understand potential savings could reduce the time spent manually evaluating pricing options.

### Product insight

**Fast and simple cost estimation is valuable when developers are working under time constraints.**

---

# 3. Conversation 2 — Major Academic / Engineering Project

**Persona:** Student developer working on a larger academic or engineering project.  
**Context:** Developing an application with multiple features and ongoing LLM integration.

### Background

The second conversation was with a friend working on a larger project that involved multiple application components and AI-powered functionality.

Unlike a hackathon prototype, a major project usually involves longer development cycles, repeated testing and more sustained API usage.

LLMs may be used for:
- AI-powered application functionality.
- Processing user inputs.
- Generating responses and summaries.
- Assisting with development and debugging.
- Testing and improving application behaviour.

### Key discussion points

**1. Does API cost become a concern as the project grows?**

As the number of features and API interactions increases, the overall cost can become harder to estimate. A model that appears inexpensive for individual requests can become expensive when used repeatedly.

**2. How do you decide whether to change models?**

Model changes need to be evaluated against the application's requirements. A cheaper model is not necessarily a good replacement if it produces lower-quality responses or increases latency.

**3. How do you currently manage API costs?**

Cost awareness often comes from checking provider dashboards, pricing pages or usage information. However, comparing multiple models for a specific workload can require additional manual effort.

**4. What would make a cost optimization tool useful?**

A tool that takes workload details and presents estimated costs, savings and alternative model options would make the decision easier.

### Pain points identified

- Difficulty forecasting costs as application usage increases.
- Manual comparison of model pricing.
- Uncertainty about whether switching models will affect quality.
- Lack of a consolidated view of potential optimization opportunities.

### TokenTuner relevance

TokenTuner's workload-based analysis is relevant to this use case.

By entering information such as request volume, input tokens, output tokens and workload requirements, developers can obtain a cost estimate and explore possible optimization opportunities.

Model recommendations and cost comparisons can also help developers make more informed decisions.

### Product insight

**Developers need workload-specific cost estimates rather than relying only on individual model pricing.**

---

# 4. Conversation 3 — Personal Projects and Research

**Persona:** Developer / Technical learner experimenting with LLMs.  
**Context:** Personal projects, research and exploring different AI models.

### Background

The third conversation was with a friend who uses LLMs for personal projects, technical experimentation and research.

This usage pattern differs from production-oriented applications because the developer may frequently switch models, experiment with prompts and test different approaches.

Typical activities include:
- Exploring different LLM providers.
- Testing model capabilities.
- Building small AI-powered tools.
- Experimenting with prompts and parameters.
- Comparing response quality.
- Learning about new models and AI technologies.

### Key discussion points

**1. Why do you experiment with different models?**

Different models can produce different results depending on the task. Experimentation helps developers understand which models are suitable for particular use cases.

**2. Is pricing considered when experimenting?**

Pricing matters, particularly when trying several models or repeatedly testing prompts. However, experimentation is often driven by curiosity and output quality rather than a predefined cost budget.

**3. What makes comparing models difficult?**

Model pricing structures and capabilities can differ. Developers need to consider input and output token costs, response quality and whether a particular model is suitable for the task.

**4. Would a tool that compares costs and alternatives be useful?**

A consolidated comparison could help developers understand the financial implications of experimenting with different models and identify potentially cheaper alternatives.

### Pain points identified

- Difficulty comparing different model providers.
- Pricing information spread across multiple platforms.
- Uncertainty about which model offers the best cost-to-quality balance.
- Repeated experimentation can create unexpected API expenses.

### TokenTuner relevance

TokenTuner can help developers compare the estimated cost of different model choices for a defined workload.

It can also make pricing information easier to understand by translating token usage and workload characteristics into estimated monthly costs.

### Product insight

**A centralized model comparison experience can make experimentation more cost-aware.**

---

# 5. Cross-Conversation Findings

Across the three conversations, several common themes emerged.

| Theme | Hackathon | Major Project | Personal / Research |
|---|---|---|---|
| Primary priority | Speed of development | Reliability and scalability | Experimentation |
| Cost awareness | Often secondary | Important as usage grows | Important during repeated testing |
| Model selection | Convenience and quality | Quality and workload suitability | Capability and experimentation |
| Main challenge | Limited evaluation time | Cost forecasting | Comparing models |
| Potential value of TokenTuner | Quick cost estimates | Workload-based optimization | Centralized comparison |

## Recurring problems

### 1. Pricing is difficult to compare

Developers may need to visit multiple provider websites to understand pricing differences. Comparing models becomes more complicated when input and output tokens have different rates.

### 2. Model selection is not purely a pricing decision

The cheapest model is not necessarily the best choice. Response quality, latency and task requirements all influence the decision.

### 3. Workload costs are difficult to estimate

Knowing the price per million tokens does not immediately tell a developer what an application will cost monthly.

Request volume and average token consumption need to be considered together.

### 4. Optimization is often reactive

Developers may only pay attention to API costs after usage increases or credits start running low. There is an opportunity to make cost estimation and optimization part of the development process.

---

# 6. Implications for TokenTuner

The conversations helped identify several product capabilities that could address these challenges.

| Customer need | TokenTuner capability |
|---|---|
| Estimate monthly API expenses | Workload-based cost calculator |
| Understand potential savings | Baseline vs. optimized cost comparison |
| Compare alternative models | Model routing recommendations |
| Identify repeated prompt overhead | Prompt caching analysis |
| Explore batch processing opportunities | Batch optimization analysis |
| Share findings with others | Shareable optimization reports |

## Product priorities suggested by the conversations

1. Keep workload input simple and understandable.
2. Provide transparent cost calculations.
3. Explain why a model is recommended or retained.
4. Present savings in both monthly and annual terms.
5. Make results easy to share and communicate.

---

# 7. Limitations

This was an initial qualitative discovery exercise involving three people from the developer's personal network.

The conversations provide useful early insights but do not establish:
- The size of the overall market.
- Willingness to pay for TokenTuner.
- Actual monthly spending across a representative developer population.
- The frequency with which developers would use the product.
- Conversion rates or commercial demand.

The participants also represent relatively similar technical backgrounds. Further validation should include independent developers, startup engineering teams and organizations operating LLM-powered applications in production.

The direct quotes in this document must be checked against the actual conversations before being treated as verbatim customer statements.

---

# 8. Next Steps

Based on the initial findings, the next validation activities would be:

- Speak with independent developers and startup engineering teams.
- Collect actual examples of LLM workloads and monthly API spending.
- Understand how frequently teams compare or switch models.
- Test whether developers find workload-based recommendations useful.
- Explore willingness to pay for cost monitoring and optimization.
- Validate whether shareable reports help communicate savings to engineering or business stakeholders.

---

# 9. Overall Conclusion

The three conversations highlighted different situations in which developers encounter LLM cost-management challenges.

Hackathon developers prioritize speed, developers working on larger projects need better cost forecasting, and developers experimenting with models want easier ways to compare pricing and capabilities.

Although their workflows differ, all three contexts point towards a common need: understanding the cost implications of LLM usage without having to manually compare every model and pricing structure.

TokenTuner addresses this opportunity by bringing workload-based cost estimation, optimization analysis and model recommendations into one workflow.

These conversations provide early qualitative direction for the product. Broader customer discovery and validation with actual usage and spending data are still required before drawing stronger conclusions about market demand.