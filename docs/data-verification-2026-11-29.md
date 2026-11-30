# Public data verification, November 29, 2026

## Measured client traffic

Google Analytics 4 recorded **8,952 new users across 19 current case-study client sites** during October 1–31, 2026, the most recent complete calendar month. The total sums one monthly report per property. A person visiting several sites can count on each. This measures traffic captured by the sites' instrumentation.

The authenticated Google Analytics Data API `properties.runReport` requests used the `newUsers` and `sessions` metrics, no dimensions, and a `hostName` in-list filter limited to the exact production apex and www names for each domain below. Every property reported the America/Los_Angeles timezone. The responses gave no sampling or other-row data-loss warnings. A separate Windsor GA4 query by account and hostname reconciled to the same new-user total after excluding all other hosts and duplicate properties.

The roster includes 21 published current-client case studies. One site had no matching production row and one lacked a matching property. Both were excluded. The measured set changed from September's 16 sites, so the two totals cannot establish a growth rate. Development, staging and preview hostnames were excluded.

## Case-study search results

Search Console's authenticated Web Search reports used the domain property for each client, final data and property-level aggregation. November 27 was the last finalized day available on November 29. August 30–November 27 inclusive contains 90 days in both years. For each client and year, summed daily totals across all 90 dates matched the ungrouped report. The percentage uses the prior year's impressions as the denominator and rounds once to the nearest whole percent.

| Domain property | 2025 impressions | 2026 impressions | YoY change | 2025 clicks | 2026 clicks |
| --- | ---: | ---: | ---: | ---: | ---: |
| chriswongdds.com | 16,254 | 17,771 | +9.33% | 197 | 278 |
| belizekids.org | 1,498 | 1,802 | +20.29% | 59 | 80 |

The public cards show **+9%** and **+20%** search impressions. These count appearances in Google Web Search results. They do not measure patients, donors or conversions.

## Social accounts

Prism's account totals were read on November 29, 2026 Pacific. The authenticated Ayrshare profile listed all three channels under the public handle `@the_design_prism`.

| Channel and source | Subscribers or followers | Activity | Public display |
| --- | ---: | ---: | --- |
| YouTube, Ayrshare account analytics | 24,600 subscribers (API-rounded) | 5,813,695 channel views | 24.6K subscribers, 5.8M channel views |
| Instagram, Ayrshare account analytics | 36,413 followers | 668 posts | 36.4K followers, 668 posts |
| TikTok, public profile | 13,678 followers | 541,010 likes | 13.7K followers, 541K likes |

YouTube returned its subscriber count and channel view count at 03:09 UTC November 30. The latter includes legacy gaming videos. Instagram returned its follower and media counts in the same minute. TikTok's public profile returned `userInfo.statsV2.followerCount` and `heartCount` at 03:10 UTC. A second profile read confirmed the follower count as likes advanced by one. The website displays the rounded likes total.

The sum is 24,600 + 36,413 + 13,678 = 74,691. The displayed **74K+** rounds down to the nearest thousand. YouTube rounds subscriber counts at the source, and a person can follow more than one channel. Historical individual Reel insights keep their original screenshot counts and post dates.

## Portfolio and reviews

The [published work catalog](https://www.design-prism.com/case-studies) has 25 case studies, including 21 for current clients and four archive pages. One client can have multiple websites. The figure counts published projects, so it cannot be used as a count of separate client businesses.

Direct HTTP GETs on November 29 verified a matching public homepage at 20 of these 21 destinations. [We Are Saplings](https://www.wearesaplings.com/) served its branded coming-soon page with HTTP 401. The homepage figure counts current-client case studies and does not depend on an external site being publicly accessible.

[Waikiki Dental](https://waikikidental.com/) reports 4.9 stars from 426 Google reviews. [Sacramento Dental Medicine](https://sacramentodentalmedicine.com/reviews) reports 4.8 stars from 632 Google ratings. Both client sites date their review snapshots August 24, 2026. The case studies now identify these as historical figures. The dental website cost guide similarly retains the dated May–August comparison for Dr. Wong, whose source counts are recorded in the [August audit](data-verification-2026-08-30.md).

## Prism Grow and partner offer

The [US App Store](https://apps.apple.com/us/app/prism-grow/id6829975700) and [Apple's US lookup](https://itunes.apple.com/lookup?id=6829975700&country=us) confirm version 1.7, released November 23, 2026, and iOS 18.0 or later. Version 1.6 became available November 19. The [production support page](https://prism-api-gamma.vercel.app/support) confirms email, Apple or Google signup and a usual website connection time of about one business day. The updated sign-in illustration is a first-launch screenshot from the 1.7 (15) simulator build. Bayview Dental's demo still reconciles to 30 tracked submissions over 28 days, with 21 appointment requests and nine contact messages. Its October example increased from 27 to 32, rounding to 19%.

The referral button on the [custom email guide](https://www.design-prism.com/custom-email-for-dental-practices) resolved to Google's own Workspace pricing page with its referral discount applied. The destination displayed up to 10% off for the first 12 months.

## Public claims and article scope

The live inventory checked 191 URLs, including every URL in the 101-entry sitemap, all 87 blog articles, and additional public routes. Redirects resolved to 189 distinct destinations. Search results, case-study facts, portfolio filters, traffic totals, social totals and product release numbers were checked against their respective systems. Historical experiments, sample budgets, demo screens and quoted research retain the dates and populations they describe.

The Wall of Love displays 108 curated Instagram comments from 108 distinct handles. Eight separate client notes come from five named clients. The old machine-readable count of 242 was the raw number of entries before curation, including replies outside the public wall. The JSON now uses the same selection as the page.

Historical articles now date launch pricing and rankings and link consequential industry figures to the original surveys or forecasts. Unsupported efficiency, referral-performance and conversion claims were removed. The AEO page links each research figure to its publisher. The old claim that 60% of all searches showed an AI summary has been replaced with [Pew's observation of 18% in a March 2025 US panel](https://www.pewresearch.org/short-reads/2025/07/21/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/).
