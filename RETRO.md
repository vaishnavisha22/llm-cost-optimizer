# Retro
 
## 1. The hardest bug, and how I found it
One of the most difficult parts of this project was getting the report-saving feature to work. I kept getting the same error message: "Could not save the report". Initially, I thought it was just one small issue, but after fixing it, another error appeared.

I decided to check the actual error in the terminal by adding console.error instead of relying only on the message shown on the website.

The first error was ENOTFOUND. After checking my .env.local file, I realised that I had put the Supabase key in the place where the project URL was supposed to be. So the application was trying to connect to an incorrect address.

After correcting that, I got another error saying "Invalid API key". This time, I found that I had used the publishable key instead of the secret key in the server-side variable.

Once I corrected that, the next error was 42501 permission denied for table reports. The problem was related to database permissions. The table had been created using SQL, but the required access had not been granted to the service_role.

Finally, saving reports started working, but the share page failed during the build. Next.js was complaining about data being read outside Suspense. I moved the database-reading part into a separate child component and wrapped it in Suspense. That solved the issue.

-What I initially suspected:
 TODO — Add what you honestly thought was wrong before checking the terminal error.

The biggest thing I learned from this experience was not to keep guessing when something goes wrong. Checking the actual error saved me a lot of time. I also started running npm run build before pushing changes because some problems were not caught by TypeScript or ESLint alone. CI also helped me catch an issue related to a generated folder that was present on my laptop but not available in the repository.

## 2. A decision I reversed
At first, I wanted to divide the models into three quality categories: Frontier, Strong and Efficient. But after looking at the Artificial Analysis benchmark scores, I realised that three categories were not enough to represent the differences between models.

For example, GPT-6 Luna had a score of 28, while Mistral Small 4 had a score of 4. If I kept only three categories, both could end up in the same group even though their benchmark results were quite different.

So I changed the system to four quality tiers, using 55, 35 and 20 as the cut-off points. I also added minimum quality requirements depending on the task and the quality level selected by the user.

For example, a classification task can use a lower-tier model when the user wants to save money. But for coding and agentic tasks, I kept a higher minimum quality requirement.

These cut-offs are still based partly on my own judgement. For example, Sonnet 5.5 scores 55 and falls in Tier 1, whereas Gemini 4 Hydrogen scores 54 and falls in Tier 2. I have mentioned this limitation in MODEL_TIERS.md rather than pretending that these boundaries are perfect.

I also made two other changes while researching models. Initially, I selected a Gemini Live model because it appeared to be the cheapest option, but later realised that it was designed for voice-related use cases. I replaced it with Gemini 3.5 Flash-Lite.

I also decided not to use Groq for the open-weight models because its listed Llama models required contacting sales. Instead, I used Together AI, where I could find published pricing.

## 3. How my intake prompt evolved
This section is not complete yet because I still need to test the live intake feature properly.

I want to check how accurately the application understands normal descriptions of workloads and converts them into structured inputs.

The first version of the prompt: TODO.

An actual input that caused an incorrect result: TODO.

What the incorrect output looked like: TODO.

Why I think it happened: TODO.

What I changed in the prompt or code to fix it: TODO.

What I want to test next: TODO.

Some things included in the final implementation are handling unknown values with null, tracking inferred fields, converting monthly usage correctly, removing code fences from AI responses and validating the output with Zod.

The final prompt is in `PROMPTS.md`.
 
I will update this section after testing the actual feature instead of writing about problems that I have not personally encountered.

## 4. How I used AI coding tools


What I did not completely rely on AI for:

I was particularly careful with pricing and benchmark information. Some numbers suggested by Google's AI summary did not match the official provider websites. I noticed differences while checking Groq pricing, so I decided to verify prices directly from the providers' official pages.

For benchmark scores, I referred to the Artificial Analysis leaderboard. I did not want to include models in the application without having a reliable pricing source or benchmark reference. For example, I kept Gemini 4 Neon out until I could verify both.

The customer conversations are also supposed to come from my own discussions with real people, not AI-generated examples. TODO — Confirm that all three conversations have been completed and documented.

A few times when AI made mistakes and I noticed them:



## 5. Self-rating
These ratings are my current assessment of the work I have done during this project. There are still areas where I need more practice, especially in understanding the code without depending on AI assistance in many cases.

| Area | Rating | Reason |
|---|---|---|

| Discipline | 7/10 | I committed and wrote a log entry every day, but I left the customer conversations late. |

| Code quality | 7/10 | The project has TypeScript, automated tests and green CI checks. However, I still need to understand some parts of the code better because I used AI assistance at parts I was new in.

| Design sense | 7/10 | I maintained a consistent dark theme using shared colour variables. Lighthouse also gave good scores, although I could improve the visual design with more custom illustrations.

| Problem-solving | 7/10 | I managed to identify and fix several errors by checking logs and testing different solutions. Sometimes I needed guidance to understand the actual cause.

| Product thinking | 6/10 | I tried to make the tool clear about its limitations and avoid showing unrealistic savings. However, I could have spent more time understanding what real users need.

-What I would improve next :-

If I had more time, I would work on a few things.

First, I would verify a sending domain so that transactional emails have a better chance of reaching users successfully.

I would also like to build the actual price-drop alert feature instead of only collecting email addresses for it.

Another improvement would be to create a fixed set of workload descriptions and use them to test every change made to the AI intake prompt. This would help me understand whether a new version is actually better than the previous one.

Finally, I would improve the pricing calculations by including Gemini cache storage costs as well.

Overall, this project helped me understand that building an application is not just about writing code. Testing, checking information, handling errors and understanding the actual problem are equally important.


