## Metrics
People will not use this tool every day. They may use it only a few times in a year. So, instead of counting daily users, I will focus on how many useful leads the tool gets every week.

## North Star: qualified reports per week
My main goal is to get useful reports every week.

-A report will be counted as qualified when:
It shows at least $1,000 monthly savings.
The user has also shared their email address.

This will help me understand how many users are actually saving money with the tool and how many can become potential customers.

## Three input metrics
-Visit to Saved Report Rate: How many people visit the website and complete and save their reports.

-Saved Report to Email Rate: How many users share their email after saving a report. This will help me understand whether users trust the results.

-Share-Link Visits per Saved Report: How many people open a report link`/r/` shared by another user. This can help bring more visitors to the website.

These three input metrics will help to record the results.

## What I would instrument first

Two tables already exist, so the first numbers come from SQL with no new tooling:
 
```sql
select date_trunc('week', l.created_at) as week,
       count(distinct l.report_id) as qualified_reports
from leads l
join reports r on r.id = l.report_id
where (r.current_monthly - r.optimized_monthly) >= 1000
group by 1
order by 1;
```
 
Nothing else is tracked yet. In this order I would add a small `events` table:
 
1. A share-link visit on `/r/[id]`, with the referrer.
2. AI intake success versus fallback, with the reason (validation, timeout, limit).
3. A "workload started" event, so the visit to saved report rate has a real denominator.
4. A click on "Book a call".

## The number that would change my direction

If, after the first 500 saved reports, fewer than 5% (25 reports) have savings of $1,000 a month or more, the tool is attracting the wrong audience. I would change the audience and positioning, for example by aiming at teams above $5,000 a month through the gateway data channel, instead of buying more traffic.

If more than 20% of AI intake requests fail and users have to switch to the normal form, I will fix the AI intake problem before launching the tool.