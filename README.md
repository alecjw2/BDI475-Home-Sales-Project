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

## Explore the sales (site-wide filters)

The "Explore the sales" section sits at the top of the page. Every filter in it uses the valid-price rule (sale prices from $10,000 to $5,000,000 inclusive) and the price range you set.

- **Place type and place:** choose campus areas or cities, then one place. The key numbers, the chart and the table use that place. Clicking a dot on the map selects that place, and clicking it again clears it.
- **Sale year:** one year, or all years.
- **Bedrooms:** "at least" the number chosen, or any.
- **Sale price:** a minimum and a maximum, in dollars.
- **Living area:** a range with a slider and a number box for each end. The sliders and the number boxes stay in sync. A blank or 0 living area is unknown, and it is left out only once the range is narrowed from its full range.
- **Garage, basement, fireplace:** Any, Yes, No or Unknown. Blank values are Unknown, not No.
- **Key numbers:** the median sale price, the number of sales and the median days on market, for the sales that match.
- **Map:** a US outline (`img/us-outline.svg`, made by `scripts/make_us_outline.mjs`), with one dot per place at the median latitude and longitude of its sales. The outline is a silhouette with no state borders or street map, so nearby places can overlap.
- **Sales per year:** valid-price sales for every year in the data. The sale year filter does not change this chart.
- **Places table:** one row per place of the chosen type, with sales, median and mean sale price, and median days on market. Click a column heading to sort, and click it again to reverse the order.

Every Explore setting is saved in the page address (for example `?flevel=city&floc=Gainesville%2C+FL&fyear=2025&fbeds=3`), so a copied link opens with the same view. Questions 7 to 10 keep their own settings in the address as before.

## Question 3 chart

Question 3 is a slope chart. Each line runs from a city's rank with all rows (left) to its rank with valid prices (right). Blue lines moved up, red lines moved down, and grey lines kept their rank. A table under the chart gives the ranks and means.

## Compare two places

The "Compare two places" section puts two campus areas or cities side by side: number of sales, median and mean sale price, and median days on market. It uses the Explore filters, except the place filter, so each place is counted on its own.

## Insights

The "Insights" section sits above "Data and methods". Each insight answers one question about the data, with a table or chart computed in the browser from the CSV, and the insight's code is in `js/insights.js`. New insights go in that file and as new `<article class="insight">` blocks in the section.

- **Insight #1** asks how repeated street addresses should be handled. It compares the valid-price medians and sales counts under three rules: every row (what Questions 1 to 10 use), a rule that drops only copies of the same sale (same parcel number, sale date and price), and a rule that keeps one row per street address.

## Data and methods

The "Data and methods" section at the bottom of the page states the rules: the price rule, how days on market is computed (`contract_date` minus `list_date`, never `sale_date`), how missing values are handled for each filter, how map positions were set, and the dataset citation. It also lists the chart type used for each of Questions 1 to 10. Those questions use six chart forms: horizontal bars, paired bars, a slope chart, diverging bars, a box plot and a dot plot.

## Light and dark modes

The Dark mode button in the header switches between light and dark colors. Until you use it, the page follows your device's setting. Your choice is saved in this browser only.

## Checking the page

- Phone widths (about 360 px) and tablet widths have no sideways scrolling. The Explore table drops its mean column on phones so the rest fit.
- Both color modes keep the charts, the map and the controls readable.
- Key numbers were checked against an independent Python calculation of the CSV, for example Gainesville, FL, 3 or more bedrooms, 2025: 1,715 sales, median $375,000, median days on market 34 (on 1,410 sales with both dates).

## Tools we used

Anthropic. (2026). *Claude* [Haiku 5.5]. https://claude.ai

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

