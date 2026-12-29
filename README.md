# Skeins

Discover software directories, prepare listings, and check for links after submitting.

Use Node 24.5+ and run `npm ci`, then `npm run dev`. Run `npm test` for local tests. For production run `npm run build` and `npm start` (default port 3000). Static hosting alone lacks the inspection API.

## Workflow

1. Enter a public HTTPS website and choose **Import from website** to fill the product name and description from page metadata. Review before saving. Choose a product type for rule-based matching against catalog.js.
2. Use **View details** to copy the draft and open a directory. Check current eligibility and pricing. Some links lead to the homepage. Submit manually, then save a status and public listing URL.
3. In **Tracker**, choose **Check listing links** to check all tracked listing URLs for this project, regardless of filters. Keep Tracker open until checks finish. Export CSV includes all tracked rows and the latest result. Checks never change manual status.

A match means an anchor in the initial HTML points to the same hostname and path, ignoring www, trailing slash, query, fragment and HTTP versus HTTPS. The first match reports nofollow, sponsored and ugc when present. This cannot prove editorial endorsement, indexing or ranking impact. Redirect links, JavaScript, private pages, and bot restrictions can hide links. Absence of a match is inconclusive.

## Data and deployment

Reenter a URL to reopen its project. Records live in browser localStorage. Clearing storage removes them. No login or sync. The optional checks send URLs to the Node server, which requests public pages without cookies. Avoid private URLs or access tokens. Server requests are limited to HTTPS, public IPv4, four redirects, 2 MB HTML and a ten-second request timeout. The API rate limit is 30 requests per minute per client IP. Use outbound network restrictions and access controls before public deployment.

Direct requests pin the validated IP. Only on managed networks with a trusted outbound proxy enforcing public destinations, set SKEINS_TRUST_PROXY=1 and HTTPS_PROXY. In that mode the proxy resolves the host again. Use Node's --use-system-ca flag if required by your network.

## Research

- [ListEverywhere company extractor](https://github.com/bytepassperks/listeverywhere/blob/HEAD/backend/src/services/companyExtractor.ts) inspired editable profile imports. Skeins uses HTML metadata without paid extraction services.
- [LinkLaunch analytics](https://github.com/bsmit43/LinkLaunch/blob/HEAD/src/routes/dashboard/analytics/+page.svelte) inspired per-source reporting. Skeins separates observed links from submission status.
- [Where to Submit Your Startup](https://github.com/mmmmingos/where-to-submit-your-startup) illustrates directory link maintenance and time-stamped checks. Skeins dates each listing observation.

Directory icons are site favicons retrieved through Google’s favicon service.
