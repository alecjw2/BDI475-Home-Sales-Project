# College Town Home Sales Site

## Live site

[https://your-username.github.io/your-repo-name/](https://alecjw2.github.io/BDI475-Home-Sales-Project/)

## Data notes

The report page (`index.html`) has one section per question. Every number is computed in the browser from `data/college_town_home_sales.csv` when the page loads, and nothing is precomputed.

- **Question 1** uses valid prices only: sale prices from $10,000 to $5,000,000 inclusive. It shows the median sale price of each city, with the number of sales in brackets, sorted from highest to lowest.
- **Question 2** uses all rows, with no price rule. It shows the mean and median of each city, with the gap (mean minus median, divided by median) sorted from largest to smallest.

- **Question 3** ranks the cities by mean sale price twice: once with all rows, and once with valid prices only. It shows which cities change rank, and by how many places. Rank 1 is the highest mean.
- **Question 4** uses valid prices only, grouped by the year of `sale_date`. It shows the percent change in each campus area's median sale price from 2024 to 2025, sorted from the largest increase to the largest decrease.
- **Question 7** uses valid prices only and the bedroom count typed in the box (exactly that number, from the `beds` column). It shows each city's median sale price, with the number of sales, sorted from lowest to highest.
- The Question 7 and 8 settings are saved in the page address (for example `?beds=3&min=10000&max=400000`), so a copied link opens with the same settings.
- **Question 8** uses the price range typed in the two boxes, both ends included, and always applies the valid-price rule on top of it. It shows each city's median days on market (contract_date minus list_date, as in Question 5), with the number of sales used, sorted from shortest to longest.

Cities are named as city and state together, for example "Champaign, IL". Campus areas are the `university` column. If cities or campus areas tie, all of them are named.

## Tools we used

Anthropic. (2026). *Claude* [Haiku 5.5]. https://claude.ai

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

