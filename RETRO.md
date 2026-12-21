# Retrospective

## 1. What was the hardest bug you encountered, and how did you debug it?

One of the more challenging parts of building TokenTuner was implementing the cost optimization engine, particularly when combining multiple optimization strategies such as prompt caching and batch processing.

Initially, calculating the savings for each strategy independently was relatively straightforward. However, the challenge was ensuring that when both strategies were enabled, the same portion of the workload was not counted twice. Simply adding the individual savings could result in an unrealistically low optimized cost and misleading savings estimates.

I approached this by breaking the calculation into smaller, independent steps. I first calculated the baseline cost, then separated the batch-eligible portion of the workload from the remaining requests. Caching savings were applied only to the non-batch portion. This allowed both strategies to contribute to the final calculation without overlapping.

I also added unit tests covering individual optimization strategies, unsupported capabilities, and the combined caching and batch scenario. One particularly important test verifies that combining the two strategies does not double-count savings.

This experience reinforced an important lesson: financial calculations need to be correct before they need to be visually impressive. A dashboard can present results beautifully, but if the underlying calculations are inaccurate, the entire product loses credibility.

## 2. What is one technical decision you reversed during development, and why?

One important architectural decision I made during TokenTuner was how to divide responsibilities between the LLM and the backend cost engine.

Initially, it was tempting to let the AI handle more of the optimization process, including interpreting workloads, recommending models, and determining potential savings. This seemed like a straightforward approach because the application already relied on an LLM for understanding natural-language input.

However, as I worked through the implementation, I realized that relying on an LLM for financial calculations would introduce unnecessary uncertainty. LLM responses can vary, and even small inconsistencies in cost calculations could make the recommendations unreliable.

I changed the approach to use the LLM primarily for natural-language workload intake. It extracts structured information such as task type, request volume, token usage, and quality requirements. The extracted information is then validated using Zod before being passed to the backend.

All actual cost calculations and optimization logic are handled by deterministic TypeScript functions. This also makes the calculations easier to test independently.

The decision made the architecture slightly more involved because I had to maintain a clear boundary between AI processing and business logic. However, it resulted in a more predictable and testable system.

My main takeaway was that AI should be used where its flexibility provides value, while deterministic logic should handle operations where correctness and consistency are essential.

## 3. How did your prompts evolve during development? Give an example of a prompt that failed early and how you improved it.

The biggest learning experience with prompting came while implementing TokenTuner's AI-assisted workload intake.

My initial approach was relatively simple: provide the user's natural-language description to the LLM and ask it to convert the description into structured workload data. This worked for straightforward inputs, but it was not reliable enough for an application that depended on the extracted values for further calculations.

The problem was that natural-language descriptions often leave out important information. For example, a user might mention that they process customer support requests using an LLM but not specify the average input tokens, output tokens, or monthly request volume. An LLM could produce incomplete or inconsistent structured output if these cases were not handled explicitly.

I improved the prompting approach by making the expected output structure more explicit. I introduced a defined JSON structure, clarified which fields could be inferred, and required missing information to be represented rather than silently treated as known values.

I also added Zod validation on the backend. This was important because even a well-written prompt cannot guarantee that an LLM will always return valid data.

The application now separates extraction from validation. The LLM proposes structured values, Zod checks them, and the user can review or correct inferred information before proceeding.

This taught me that prompt engineering is not just about finding the right wording. It also involves defining clear contracts, handling uncertainty, validating outputs, and designing graceful failure paths.

## 4. Which AI coding tools did you use? What did you trust them with, and when did you catch them being wrong?

I primarily used ChatGPT as my AI development assistant while building TokenTuner.

I used it throughout the development process for understanding implementation approaches, discussing architecture, debugging TypeScript and backend issues, designing validation logic, writing test cases, and reviewing technical decisions.

I found it particularly useful when working through unfamiliar implementation details or when I needed to compare multiple approaches before writing code. For example, while developing the AI intake functionality, I used it to reason about structured extraction, schema validation, and how to handle incomplete LLM responses.

However, I did not treat generated code or suggestions as automatically correct. I used them as a starting point and verified important logic against the actual requirements and implementation.

One area where this mattered was the cost optimization engine. A straightforward approach to combining caching and batch savings could have counted overlapping savings twice. I treated this as a business-logic problem that needed an explicit calculation strategy and unit tests rather than simply accepting a suggested formula.

I trusted ChatGPT more for explaining concepts, generating initial implementation ideas, and helping investigate errors. I was more cautious when dealing with financial calculations, database operations, security, and API integrations.

My biggest takeaway was that AI coding tools improve development speed, but they do not replace engineering judgment. The developer still needs to understand the generated code, question assumptions, test edge cases, and take responsibility for the final implementation.

## 5. How would you rate yourself across the different areas of this assignment? What would you improve?

Looking back at TokenTuner, I would rate myself differently across the engineering areas involved.

**Architecture and technical decisions — 4/5**

I was able to separate the frontend, API, and shared packages, and make an important distinction between AI-assisted input processing and deterministic business logic. I would still improve my approach to planning scalability and identifying feature dependencies earlier.

**Backend engineering — 4.5/5**

I implemented the Express API, shared validation, cost engine, database persistence, lead capture, budget tracking, and shareable reports. I am particularly satisfied with keeping the core cost calculations testable. I would like to improve integration testing and operational monitoring.

**Frontend and user experience — 3.5/5**

I built the dashboard and integrated it with the backend, focusing on making cost comparisons and optimization recommendations understandable. However, I would spend more time on responsive behavior, accessibility, and usability testing with actual users.

**AI integration and prompt engineering — 4/5**

I implemented natural-language workload intake using OpenRouter, structured extraction, and Zod validation. I learned that reliable AI integration requires more than a prompt. I would improve this further with a larger set of evaluation examples, automated malformed-output tests, and better handling of ambiguous inputs.

**Testing and code quality — 4/5**

I added 28 automated tests covering the cost engine, LLM budget service, and lead API. I also verified linting, type-checking, and production builds. The main improvement would be expanding coverage to AI intake and frontend behavior.

Overall, I consider TokenTuner a valuable engineering exercise because it required me to make practical trade-offs under a deadline. If I continued developing it, my priorities would be broader provider coverage, stronger AI evaluation, more comprehensive testing, and validation with real users.