# Scripts

Scripts that make data files for the site go here. An example is a script that writes a small JSON summary from `data/college_town_home_sales.csv`, so the site doesn't have to load the full 9 MB file.

If the site reads a file that a script made, commit both the script and the file it makes. Say in the main README how to run the script, so anyone can rerun it and get the same file.

Unless you switch to a framework that needs a build step (and update `.github/workflows/pages.yml` to match), the site must work as committed: GitHub Pages publishes the files as they are.

## make_us_outline.mjs

Makes `img/us-outline.svg`, the outline of the contiguous US that sits under the Explore map. Run it from the repository root:

```
npm install --no-save us-atlas@3 topojson-client@3 d3-geo@3
node scripts/make_us_outline.mjs
```

The boundaries come from the public-domain `us-atlas` package. The longitude and latitude box in the script must match the one in `js/report.js`.
