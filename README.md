# [Food Licence](https://coolcode.ca/foodlicence/)

Search the federal food licence register by legal name or number. Check Nova Scotia premises separately, or search an official federal CSV on your device.

<!-- coolcode:guide -->
Start with the legal operator on the package. For trade names and included establishments you can open the CFIA export locally. If a business name includes quotation marks, you can search for the quoted words alone. A provincial permit answers a separate question about premises.
<!-- /coolcode:guide -->

Federal searches open CFIA. The optional CSV stays local. Nova Scotia permit rows come from the provincial open data file checked weekly.

Only submitting the federal form sends its fields to CFIA. File and provincial searches run in this tab. Closing it clears imported rows.

## Expand or customize

Edit the controls and examples in web/index.html and the matching rules in web/model.mjs. Run `node --test tests/*.test.mjs`, `python -m unittest discover -s tests` and `python scripts/build.py`. Then run `python scripts/collect.py` to populate dist/data. The collector reads the official URLs in that script. It checks required fields before publication. The source date and check time have different meanings. Run `python tests/browser_smoke.py` with Playwright and Chromium installed. Push to main to publish through Pages. The Pages workflow can also be run manually.

The federal form passes the entered fields to the [CFIA registry](https://apps.inspection.canada.ca/webapps/foodlicenceregistry/en). A visitor can choose its English entire-list CSV locally. No federal directory copy is published here. The optional recheck link sends just that licence number to CFIA. The importer preserves quoted nicknames even when the CSV wraps them in unescaped pairs. Blank licence numbers or legal names, repeated required headings and broken rows stop the import. Update the column names in web/model.mjs if the export changes.

The Nova Scotia [permit file](https://data.novascotia.ca/d/2shh-dv8p) is adapted under the Nova Scotia Open Government Licence. The data date comes from the publisher's row timestamp. A successful weekly download can still contain older details.

The Nova Scotia collector reads the public Socrata resource CSV and checks it against an independent count. Repeated permit rows are retained. A partial download, changed edition, missing column or count outside 2,000–50,000 stops publication. Use `--seed DIRECTORY` with `nsmeta` (metadata JSON), `nscount` (count JSON) and `nsfood` (CSV) for offline checks.
