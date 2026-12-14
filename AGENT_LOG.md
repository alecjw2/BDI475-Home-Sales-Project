# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-12-13: Questions 7 and 8 on the report page

- **Asked:** "Awesome, here are the next two questions: Q7. For a selected number of bedrooms (exactly that number), which city has the lowest median sale price? Show every city's median sale price and number of sales for that bedroom count. Q8. For a selected price range, which city has the shortest median days on market? Show every city's median days on market and the number of sales used. And as always before you begin, please read both docs/data_description_sheet.md and AGENTS.md. When you are done, commit the changes and open a pull request into main"
- **Agent produced:** Two new sections on the report page with input controls (bedroom count; minimum and maximum price). Both update the chart and the written answer as the inputs change. Days on market uses the same rule as Question 5.
- **Checked or changed:** Compared the page's answers with an independent Python calculation of the CSV at several settings (3 bedrooms, 1 bedroom, a $400,000 maximum, the default range). They matched. Checked that the page has no console errors and no sideways scrolling at phone width. Fixed a confusing message for an empty price range.

## 2026-12-13: Keep Question 7 and 8 settings in the page address

- **Asked:** "Lets go back to problem 7 and 8. There are some minor things I would like you to fix. 1. Can you make it so that when the user copies the link, the filters they input go with the link"
- **Agent produced:** The bedroom and price inputs for Questions 7 and 8 are written to the page address as `beds`, `min` and `max`, and read back on load. Values that are not numbers are ignored.
- **Checked or changed:** Set inputs in a headless browser, opened the copied address in a new page, and checked the answers matched. Checked that bad values fall back to the defaults.

## 2026-12-13: The ten requested site features

- **Asked:** "Ok, the final site does not have all 10 items that I requested. 1. Filters and key numbers. Filters for campus area or city, year, number of bedrooms, and price range. Key numbers, such as the median sale price and the number of sales, are shown and update automatically when the filters change. ... 10. Data and methods section. ... Number 5 is the only one that the site has. Go through the list one by one and implement each of these somewhere is the site where it makes sense to go. Also Please update the README as well. And as always before you begin, please read both docs/data_description_sheet.md and AGENTS.md. When you are done, commit the changes and open a pull request into main" (abridged here; the full list is in the pull request description.)
- **Agent produced:** An "Explore the sales" section with filters for place, year, bedrooms, price range, living area (slider and number boxes), and garage, basement and fireplace (Any, Yes, No, Unknown). It shows key numbers, a map of places, a sales-per-year chart and a sortable table. A "Compare two places" section, a dark mode button, and a "Data and methods" section. Every Explore filter is saved in the page address. The README was updated to describe them.
- **Checked or changed:** Checked the key numbers against an independent Python calculation of the CSV: Gainesville, FL, 3 or more bedrooms, 2025 gave 1,715 sales, a $375,000 median and 34 days on market. Checked that the page has no console errors and no sideways scrolling at phone, tablet and desktop widths. Fixed phone map labels that overlapped and a phone table column that was too narrow.

## 2026-12-13: Map outline and Question 3 slope chart

- **Asked:** "Ok, it is looking good. There are two changes that I want made. 1. Can you please add a map image rather than just plotting the points on a blank background 2. For Question number 3, can you please make the chart look nicer / have better visuals. And as always before you begin, please read both docs/data_description_sheet.md and AGENTS.md. When you are done, commit the changes and open a pull request into main"
- **Agent produced:** A US outline image (`img/us-outline.svg`, made by `scripts/make_us_outline.mjs` from public-domain state boundaries) behind the Explore map, in the same longitude and latitude box as the dots. Question 3 is now a slope chart with a legend and a table of the same numbers.
- **Checked or changed:** Checked the page in a headless browser at phone, tablet and desktop widths, in light and dark modes: no console errors and no sideways scrolling. Checked that no city shares a rank with another, so the slope labels do not collide. Tightened the Question 3 table and legend on phones after seeing them wrap.

## 2026-12-13: Insight #1 on repeated street addresses

- **Asked:** "Answer the following on your site, in a section titled Insights. Each answer should be about 150 to 300 words. There is no single right answer. These are graded generously on whether you are specific and support what you say. Insight #1: Look at 2. The street address is not unique, in 5 things that will bite you from docs/data_description_sheet.md. Explain how you handled the problem and how it changed your analysis results, if it did. Show the effect with numbers, for example a median, a mean, or a ranking before and after your rule, and include at least one chart or table. When you are done, commit the changes and open a pull request into main"
- **Agent produced:** An "Insights" section with Insight #1 and a table computed in the browser from the CSV. It compares three rules on valid-price sales. The site's other questions are unchanged. Data and methods has a new bullet on repeated addresses, and the README describes the section.
- **Checked or changed:** Recomputed the table with an independent Python calculation of the CSV: the same counts and medians, the same 75 copies, and no change in city rank by median. Loaded the page in a headless browser at phone and desktop widths: no console errors and no sideways scrolling. Found that 75 valid rows repeat a parcel number, sale date and price, even though the data sheet says duplicates were merged. The site still counts them, and that was left for you to decide.

## 2026-12-14: Insight #2 on coding agent versus a notebook

- **Asked:** "Now add a second insight. The question is: Discuss how using a coding agent to perform the analysis was different from performing the analysis yourself with pandas or SQL in a Jupyter notebook, and which method you prefer. My answer is: [the answer as typed, shown on the page]"
- **Agent produced:** Insight #2 in the Insights section, with the question and the user's answer copied word for word. The answer is shown as written and not edited.
- **Checked or changed:** Compared the text on the page with the user's message word for word. Checked the page in a headless browser for console errors and sideways scrolling.
