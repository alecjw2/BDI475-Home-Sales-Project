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
