import { test, expect } from "@playwright/test";
test("contact form handles acceptance and failure without losing messages", async ({
  page,
}) => {
  let accept = false;
  let requests = 0;
  await page.route("https://formsubmit.co/ajax/**", async (route) => {
    requests++;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: accept ? "true" : "false" }),
    });
  });
  await page.goto("/");
  await page.locator("#contact summary").click();
  await page.getByRole("button", { name: "Send message" }).click();
  expect(requests).toBe(0);
  await page.getByLabel("Your name", { exact: true }).fill("Test visitor");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  await page
    .getByLabel("Your message", { exact: true })
    .fill("A test message about an AI project.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#message-status")).toContainText(
    "couldn’t confirm",
  );
  await expect(page.getByLabel("Your message", { exact: true })).toHaveValue(
    "A test message about an AI project.",
  );
  accept = true;
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("#message-status")).toContainText(
    "has been submitted",
  );
  await expect(page.getByLabel("Your message", { exact: true })).toHaveValue(
    "",
  );
  await expect(
    page.getByRole("link", { name: "Message on WhatsApp" }),
  ).toHaveAttribute("href", /^https:\/\/wa.me\/2348129240412\?text=/);
  expect(await page.locator("body").innerText()).not.toContain("\u2014");
});
test("homepage and project stories render at desktop and mobile widths", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("#work article svg")).toHaveCount(6);
    await expect(page.locator("#foundations .grid a")).toHaveCount(3);
    await expect(page.getByText(/ToksAfrica/)).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator("#about img").scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator("#about img")
          .evaluate((img) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    if (width === 1440 || width === 390)
      await page.screenshot({
        path: `test-results/home-${width}.png`,
        fullPage: true,
      });
  }
  for (const id of [
    "jschool",
    "jai",
    "neurofocus",
    "grainguard",
    "jconvert",
    "jenom",
  ]) {
    await page.goto(`/case-study.html?project=${id}`);
    await expect(page.locator("h1")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name:
          id === "grainguard" ? "From detection to decisions" : "Current scope",
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/case-study.html?project=jschool");
  await expect(
    page.getByRole("link", { name: "Open Jschool" }),
  ).toHaveAttribute("href", "https://jschool.onrender.com/");
  await expect(page.locator(".school-studio")).toBeVisible();
  await page.screenshot({
    path: "test-results/jschool-mobile.png",
    fullPage: true,
  });
  await page.goto("/case-study.html?project=unknown");
  await expect(
    page.getByRole("heading", { name: "Project not found." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("CV navigation opens preview and downloads the supplied PDF", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "CV", exact: true })
    .click();
  await expect(page).toHaveURL(/\/cv.html$/);
  await expect(page.getByRole("heading", { name: "My CV." })).toBeVisible();
  await expect(page.locator(".cv-preview")).toHaveAttribute(
    "src",
    "/Temple-Gideon-CV.svg",
  );
  await expect(page.locator("img.cv-preview")).toHaveJSProperty("complete", true);
  await expect(page.locator("main object, main iframe, main embed, main [contenteditable]")).toHaveCount(0);
  const pdf = await page.request.get("/Temple-Gideon-CV.pdf");
  expect(pdf.ok()).toBe(true);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download CV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("Temple-Gideon-CV.pdf");
  expect(await download.failure()).toBeNull();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page
        .getByRole("navigation")
        .getByRole("link", { name: "CV", exact: true }),
    ).toBeVisible();
  }
  await page.screenshot({ path: "test-results/cv-mobile.png", fullPage: true });
});

test("mobile navigation, project details, clipboard and reduced motion", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  const menu = page.locator("#menu");
  await menu.click();
  await expect(page.locator("nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(page.locator("nav")).toBeHidden();
  for (const el of await page.locator("article summary").all()) {
    await el.click();
    await expect(el.locator("..")).toHaveAttribute("open", "");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.locator("#copy-email").click();
  await expect(page.locator("#copy-status")).toHaveText("Email copied.");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});
