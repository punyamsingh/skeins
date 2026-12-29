import test from "node:test";
import assert from "node:assert/strict";
import { inspect, publicIP, validateTarget } from "./inspect.js";
const url = new URL("https://www.uneed.best/tool/test");
test("metadata import prioritizes site name and decodes entities", () => {
  assert.deepEqual(
    inspect({
      url,
      html: '<title>Other</title><meta property="og:site_name" content="Tools"><meta name="description" content="Sales &amp; support">',
    }),
    { product: "Tools", description: "Sales & support" },
  );
});
test("direct links match host and path and retain link attributes", () => {
  const site = "https://example.com/app";
  const html =
    '<a href="https://example.com.fake.org/app"></a><a href="https://example.com/other"></a>';
  assert.equal(inspect({ url, html }, site).found, false);
  assert.deepEqual(
    inspect(
      {
        url,
        html:
          html +
          '<a href="//www.example.com/app/?ref=launch" rel="UGC nofollow"></a>',
      },
      site,
    ),
    { found: true, rel: ["nofollow", "ugc"] },
  );
});
test("destination guard rejects internal IPs, unlisted domains and offsite redirects", () => {
  for (const ip of [
    "127.0.0.1",
    "10.0.0.1",
    "169.254.169.254",
    "192.168.1.2",
    "::1",
  ])
    assert.equal(publicIP(ip), false);
  validateTarget(url, "uneed.best");
  for (const link of [
    "https://uneed.best.fake.com/x",
    "https://uneed.best:9000/x",
    "http://uneed.best/x",
    "https://127.0.0.1/x",
  ])
    assert.throws(() => validateTarget(new URL(link), "uneed.best"));
  assert.throws(() =>
    validateTarget(new URL("https://example.org/test"), "example.org"),
  );
});
