import { expect, test } from "@playwright/test";
import sharp from "sharp";

// Only Playwright intercepts the app's HTTP boundary. No fixture flag exists in the server.
for (const scenario of ["success","expired","failed","pause","switch"]) {
  test(`consent-gated fitting: ${scenario}`, async ({page}) => {
    const button = (name:string) => page.getByRole("button",{name,exact:true});
    let uploads = 0, creates = 0, polls = 0;
    const image = async (background:string) => ({
      name:"fixture.png",mimeType:"image/png",
      buffer:await sharp({create:{width:100,height:120,channels:3,background}}).png().toBuffer(),
    });
    const shopper = await image("green"), garment = await image("blue");
    await page.clock.install();
    await page.route("**/api/session",r => r.fulfill({json:{authorized:true,configured:true,clothsy:true,vision:true}}));
    await page.route("**/api/images",r => r.fulfill({json:{handle:`image${++uploads}`}}));
    await page.route("**/api/tryons",r => {
      creates++;
      expect(r.request().postDataJSON()).toMatchObject({person:"image1",garment:"image2",consent:true});
      return r.fulfill({json:{handle:"job1"}});
    });
    let release!:()=>void;
    const gate = new Promise<void>(resolve => {release=resolve;});
    await page.route("**/api/status",async r => {
      expect(r.request().postDataJSON()).toEqual({handle:"job1"});
      polls++;
      if (scenario==="switch") await gate;
      if (scenario==="expired") return r.fulfill({status:410,json:{error:"Handle expired."}});
      const status = scenario==="failed" ? "failed" : polls===1 && scenario!=="switch" ? "pending" : "success";
      return r.fulfill({json:{status,resultUrl:`data:image/png;base64,${garment.buffer.toString("base64")}`}});
    });
    await page.goto("/");
    await button("Explore an example").click();
    await button("Try on with a product photo").click();
    await page.getByLabel("Shopper photo").setInputFiles(shopper);
    await expect(page.getByAltText("Shopper to send")).toBeVisible();
    await page.getByLabel("Garment photo").setInputFiles(garment);
    await expect(page.getByAltText("Garment to send")).toBeVisible();
    const submit = page.getByRole("button",{name:/Generate preview/});
    await expect(submit).toBeDisabled();
    expect(uploads+creates+polls).toBe(0);
    await page.getByRole("dialog").getByRole("checkbox").check();
    await submit.evaluate(el => { (el as HTMLElement).click(); (el as HTMLElement).click(); });
    await expect(page.getByText(/Generating preview/)).toBeVisible();
    await page.clock.fastForward(2600);
    await expect.poll(() => polls).toBe(1);
    if (scenario === "switch") {
      await button("Close").click();
      await button("Select Black trousers").click();
      release();
      await expect(page.getByRole("heading",{name:"Black trousers"})).toBeVisible();
      await expect(button("Reopen preview")).toHaveCount(0);
    } else if (scenario === "expired" || scenario === "failed") {
      await expect(page.getByText(scenario === "expired" ? /Handle expired/ : /Preview failed/)).toBeVisible();
      await expect(button("Prepare new generation")).toBeVisible();
    } else {
      if (scenario === "pause") {
        await page.clock.fastForward(91000);
        await expect(page.getByText(/Paused after/)).toBeVisible();
        await button("Resume preview").click();
      }
      await expect(page.getByAltText("AI-generated preview")).toBeVisible({timeout:6500});
      await button("Close").click();
      await button("Reopen preview").click();
      await expect(page.getByAltText("AI-generated preview")).toBeVisible();
    }
    expect(uploads).toBe(2);
    expect(creates).toBe(1);
  });
}
