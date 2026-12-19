# Landing copy
 
## Hero headline
 
What should your LLM bill actually cost?
 
(8 words)
 
## Subheadline
 
Describe your workload and see cheaper models, caching and batch savings in seconds. Free, no login.
 
(16 words)
 
## Primary CTA
 
**Check my LLM bill**
 
Buttons inside the app: "Fill the form from my description", "Save report and get a shareable link", "Email me the report".

## Social proof (MOCKED: placeholder quotes, not real customers)

These are only sample reviews created for the landing page design. They are not actual customer reviews.

"I just wrote one sentence about our support bot, and the report helped me understand where most of our money was going."
Example user, founding engineer (mocked)

"The report showed us which cost-saving options we were missing. It also clearly explained when there was no scope for saving more."
Example user, engineering lead (mocked)

"I shared the report link with my co-founder, and we both could see the same results within a minute."
Example user, technical founder (mocked)

These reviews are only for the initial page design. Before launching, they should be replaced with real customer feedback from CUSTOMER_CONVERSATIONS.md, after taking permission.

## Frequently Asked Questions (FAQ)

### Is my data stored?
Yes, but the data is stored in two separate places.

-When you save a report, we store details such as the models you use, monthly requests, token counts, usage percentages and calculated savings. This report gets a random link. Anyone who has that link can view it, but your email address and company name are not shown on the public report page.
-Your email, company name, role and spending range are stored separately in a private table. This information is not shown on the public page.
-If you use the AI box, the text you enter is sent to Google's Gemini API to fill in the form. We do not save that text in our own database. However, Google's free-tier terms may allow it to use the input to improve its products. So, please do not enter passwords, private information or customer data.
-You can also use the application without the AI feature.

### How accurate is this?
-The cost calculations use official model prices. The calculation is based on the number of tokens and the price per token. The sources and dates on which prices were checked are mentioned in PRICING_SOURCES.md.
-However, the final estimate also depends on the information you enter. Actual bills may be different because reasoning models can use extra output tokens, and discounts and caching results can vary.
-For model quality, I have used scores from the Artificial Analysis Intelligence Index. These scores give a general idea of model performance, but they do not guarantee how a model will perform on every task.
-The minimum quality level for each task is explained in MODEL_TIERS.md.

**I have also used two assumptions in the calculations:**

-90% cache hit rate.
-A certain percentage of easy requests can be handled by cheaper models.
-Before changing to a cheaper model, always test it with your own prompts.

If your current setup is already cost-efficient, the tool will show that instead of showing fake savings.

### Where do the prices and quality ratings come from?
Model prices are collected from the official pricing pages of:

-OpenAI
-Anthropic
-Google
-Mistral
-DeepSeek
-Together AI (for open-weight Muse models)

I have added the source links and the dates when I checked the prices in PRICING_SOURCES.md.

For model quality scores, I have used the Artificial Analysis leaderboard.
Model prices can change, so it is always better to check the latest prices. Some Gemini prices are also expected to change from 1 January 2027.

### Is it really free, and what does Meterline get?

It is free and needs no login.
Meterline sells discounted committed LLM capacity and runs a routing gateway.
If your estimated savings are above $1,000 a month, we offer you a call. 
If they are below $50 a month, we tell you honestly and offer a price-drop list instead. 
The Meterline discount in the numbers is a flat 20% off list price, applied last.

### Does it work without the AI box?
Yes. The form is the main path and the AI box only pre-fills it. 
If the AI fails, times out, or you reach the hourly limit, you get a clear message and the form keeps working. 
The AI never touches the numbers: every cost is calculated by plain code.

**Notes for the project (not for the page):** 
Meterline is a fictional company created for this assignment, and the "Book a call with Meterline" link in the app is a placeholder.