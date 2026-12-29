import { lookup } from "node:dns/promises";
import https from "node:https";
import ipaddr from "ipaddr.js";
import { load } from "cheerio";
import { directories } from "./catalog.js";

export function validateTarget(url, domain) {
  if (
    url.protocol !== "https:" ||
    url.port ||
    url.username ||
    url.password ||
    !url.hostname.includes(".") ||
    ipaddr.isValid(url.hostname)
  )
    throw Error();
  if (
    domain &&
    (!directories.some((d) => d[1] === domain) ||
      !(url.hostname === domain || url.hostname.endsWith("." + domain)) ||
      url.pathname === "/")
  )
    throw Error();
}
export function publicIP(ip) {
  return ipaddr.IPv4.isValid(ip) && ipaddr.parse(ip).range() === "unicast";
}
const proxy =
  process.env.SKEINS_TRUST_PROXY === "1" && process.env.HTTPS_PROXY
    ? new https.Agent({ proxyEnv: { HTTPS_PROXY: process.env.HTTPS_PROXY } })
    : null;
async function fetchPage(url, domain, signal, remaining = 4) {
  validateTarget(url, domain);
  const { address } = await lookup(url.hostname, { family: 4 });
  if (!publicIP(address)) throw Error();
  signal.throwIfAborted();
  // Pin the checked address and retain the original TLS identity.
  const res = await new Promise((resolve, reject) => {
    https
      .get(
        {
          hostname: proxy ? url.hostname : address,
          servername: url.hostname,
          path: url.pathname + url.search,
          agent: proxy || false,
          signal,
          headers: {
            Host: url.hostname,
            Accept: "text/html",
            "User-Agent": "Skeins/1.0 (directory listing check)",
          },
        },
        resolve,
      )
      .on("error", reject);
  });
  if (
    [301, 302, 303, 307, 308].includes(res.statusCode) &&
    res.headers.location &&
    remaining
  ) {
    res.destroy();
    return fetchPage(
      new URL(res.headers.location, url),
      domain,
      signal,
      remaining - 1,
    );
  }
  if (
    res.statusCode !== 200 ||
    !/^text\/html\b/i.test(res.headers["content-type"] || "")
  ) {
    res.destroy();
    throw Error();
  }
  const parts = [];
  let size = 0;
  for await (const part of res) {
    if ((size += part.length) > 2_000_000) throw Error();
    parts.push(part);
  }
  return { html: Buffer.concat(parts).toString(), url };
}

export function inspect({ html, url }, site) {
  const $ = load(html);
  $("script,style,template,noscript").remove();
  if (!site) {
    const meta = (k) =>
      $(`meta[property="${k}"],meta[name="${k}"]`)
        .first()
        .attr("content")
        ?.trim();
    return {
      product: (
        meta("og:site_name") ||
        meta("og:title") ||
        $("title").first().text()
      )
        .split(/ [|–—-] /)[0]
        .trim()
        .slice(0, 90),
      description: (meta("description") || meta("og:description") || "").slice(
        0,
        500,
      ),
    };
  }
  const host = (u) => u.hostname.replace(/^www\./, "");
  const target = new URL(site);
  let base = url;
  try {
    base = new URL($("base[href]").first().attr("href") || "", url);
  } catch {}
  for (const el of $("a[href]")) {
    try {
      const dest = new URL($(el).attr("href"), base);
      if (
        !["https:", "http:"].includes(dest.protocol) ||
        host(dest) !== host(target) ||
        dest.port !== target.port ||
        dest.pathname.replace(/\/$/, "") !== target.pathname.replace(/\/$/, "")
      )
        continue;
      const rel = ($(el).attr("rel") || "").toLowerCase().split(/\s+/);
      return {
        found: true,
        rel: ["nofollow", "ugc", "sponsored"].filter((r) => rel.includes(r)),
      };
    } catch {
      continue;
    }
  }
  return { found: false, rel: [] };
}

export async function analyze({ site, domain, listing }) {
  if ((listing && !domain) || (domain && !listing)) throw Error();
  validateTarget(new URL(site));
  const signal = AbortSignal.timeout(10000);
  return inspect(
    await fetchPage(new URL(listing || site), domain, signal),
    listing ? site : null,
  );
}
