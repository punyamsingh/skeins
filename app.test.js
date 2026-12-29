import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
test("discovery, project isolation and manual listing validation", async () => {
  const { window } = new JSDOM(readFileSync("index.html", "utf8"), {
    url: "https://localhost/",
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  for (const k of [
    "window",
    "document",
    "localStorage",
    "Option",
    "Element",
    "SVGElement",
    "HTMLElement",
    "Node",
  ])
    globalThis[k] = window[k];
  const $ = (s) => document.querySelector(s);
  await import("./main.js");
  assert.equal($("#cards").childElementCount, 9);
  function open(site) {
    $("#find input").value = site;
    $("#find button").click();
  }
  open("example.com");
  globalThis.fetch = async () =>
    Response.json({ product: "Example", description: "Demo" });
  await $("#importSite").onclick({ currentTarget: $("#importSite") });
  assert.equal($("#profile textarea").value, "Demo");
  $("#profile select").value = "2";
  $("#profile .primary").click();
  assert.ok($("#cards").textContent.includes("Futurepedia"));
  assert.ok(!$("#cards").textContent.includes("BetaList"));
  $("#cards button").click();
  $("#cards .row:last-child button").click();
  $("#details select").value = "Live";
  for (const link of [
    "",
    "https://fakeproducthunt.com/item",
    "javascript:alert(1)",
    "https://producthunt.com/posts/test",
  ]) {
    const field = $("#details input");
    field.value = link;
    field.dispatchEvent(new window.Event("input", { bubbles: true }));
    $("#details .primary").click();
    assert.equal($("#details").open, !link.includes("/posts/test"));
  }
  $("[data-page=Tracker]").click();
  globalThis.fetch = async () =>
    Response.json({ found: true, rel: ["nofollow"] });
  await $("#verify").onclick();
  assert.match($(".evidence").textContent, /Direct link found .*nofollow/);
  $("#cards .row:last-child button").click();
  $("#details input").value = "https://producthunt.com/posts/new-test";
  $("#details .primary").click();
  assert.equal($(".evidence").textContent, "Not checked");
  assert.equal($("#cards").childElementCount, 1);
  $("[data-page=Discover]").click();
  open("second.org");
  $("#profile .primary").click();
  $("[data-page=Saved]").click();
  assert.equal($("#cards section"), null);
  $("[data-page=Discover]").click();
  open("example.com");
  $("#profile .primary").click();
  $("[data-page=Saved]").click();
  assert.equal($(".tag").textContent, "Live");
});
