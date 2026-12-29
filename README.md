# Skeins

A browser-local directory discovery and submission tracker for software launches.

Use Node 24 and run `npm ci`, then `npm run dev`. Run `npm test` for the jsdom workflow test and `npm run build` for a static site in dist/.

Enter a URL and select a product type. The catalog uses explicit product-type rules in main.js. It does not crawl the website. Choose View details to copy the listing draft and visit a directory. Check the directory’s current submission policy and fees before posting. Some links lead to the homepage. Directory icons are site favicons retrieved through Google’s favicon service.

Set status manually after submitting. Live requires a URL with a path on the directory domain. This checks URL format only. It does not inspect the page, confirm a backlink or measure traffic.

Reenter a website URL to return to its project. Data is keyed by normalized URL in localStorage and is lost if browser site data is cleared. There is no server, login, or sync.
