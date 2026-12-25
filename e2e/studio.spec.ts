import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

const button = (page:Page,name:string) => page.getByRole("button",{name,exact:true});
const sample = async (page:Page) => {
  await page.goto("/");
  await button(page,"Explore an example").click();
  await expect(page.getByRole("heading",{name:"Cream sweater"})).toBeVisible();
};
const photo = async (name:string,color="tan") => ({
  name, mimeType:"image/png",
  buffer:await sharp({create:{width:240,height:200,channels:3,background:color}}).png().toBuffer(),
});
const localAccess = (page:Page) => page.route("**/api/session",route => route.fulfill({
  json:{authorized:true,configured:true,clothsy:true,vision:true},
}));

test("responsive studio, keyboard focus, offline sample and access disabled",async ({page,context}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.screenshot({path:"screenshots/start.png",fullPage:true});
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link",{name:"WearWise"})).toBeFocused();
  await button(page,"Explore an example").click();
  await expect(page.getByText(/Live try-on needs/)).toBeVisible();
  await button(page,"Fitting room").click();
  await expect(page.getByRole("button",{name:/Generate preview/})).toBeDisabled();
  await button(page,"Close").click();
  await context.setOffline(true);
  await button(page,"Edit piece").focus();
  await page.keyboard.press("Enter");
  await expect(button(page,"Close")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button(page,"Edit piece")).toBeFocused();
  await button(page,"Select Black trousers").click();
  await expect(page.getByText("My black trousers")).toBeVisible();
  await button(page,"Select Cream sweater").click();
  await page.getByLabel("No limit").check();
  await page.screenshot({path:"screenshots/board.png",fullPage:true});
  for (const width of [1280,844,740,390,375,360]) {
    await page.setViewportSize({width,height:width===844?390:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (width === 390) await page.screenshot({path:"screenshots/mobile.png",fullPage:true});
  }
  await button(page,"City layers").click();
  await expect(page.locator(".canvas img")).toHaveJSProperty("complete",true);
  expect(await page.locator(".canvas img").evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test("edited color reranks, all decisions, restore manual cost and clear",async ({page}) => {
  await sample(page);
  for (const color of ["black","cream"]) {
    await button(page,"Edit piece").click();
    await page.getByLabel("Color").fill(color);
    await button(page,"Save details").click();
    await expect(page.locator(".products .product").first()).toContainText(color === "black" ? "$16" : "$18");
  }
  await page.locator(".products .product").filter({hasText:"$48"}).click();
  await page.getByLabel("No limit").check();
  const verdict = page.locator(".verdict h2");
  await expect(verdict).toHaveText("Thrift · $18");
  await page.getByLabel("Exclude thrift").check();
  await expect(verdict).toHaveText("Buy · $48");
  await page.getByLabel("Item cap").fill("12");
  await expect(verdict).toHaveText("Skip · $0");
  await button(page,"My wardrobe").click();
  await button(page,"Use sample closet on Everyday neutrals").click();
  await expect(verdict).toHaveText("Recreate · $0");
  await expect(page.locator(".summary")).toContainText("All new ");
  await expect(page.locator(".summary")).toContainText("Selected spend ");
  await expect(page.locator(".summary")).toContainText("$0");
  await page.screenshot({path:"screenshots/recreate.png",fullPage:true});
  await button(page,"My wardrobe").click();
  await button(page,"Remove My cream sweater").click();
  await page.goBack();
  await expect(page.locator(".summary")).toContainText("$48");
  await expect(verdict).toHaveText("Skip · $0");
  await button(page,"Session").click();
  await button(page,"Clear my data").click();
  await button(page,"Clear and sign out").click();
  await expect(page.getByText("Session images and choices cleared.")).toBeVisible();
});

test("mixed invalid, valid, duplicate; local tagging and no automatic transfer",async ({page}) => {
  const paid:string[]=[];
  page.on("request",req=>{ if (/api\/(detect|images|tryons)/.test(req.url())) paid.push(req.url()); });
  await page.goto("/");
  const image=await photo("look.png");
  await page.getByLabel("Choose saved looks").setInputFiles([image,{...image,name:"copy.png"},{...image,name:"broken.png",buffer:Buffer.from("invalid")}]);
  await expect(button(page,"Import locally")).toBeDisabled();
  await page.getByRole("checkbox").check();
  await button(page,"Import locally").click();
  await expect(page.getByText(/Duplicate skipped/)).toBeVisible();
  await expect(page.getByText(/broken.png/)).toBeVisible();
  await expect(page.locator(".rail button")).toHaveCount(1);
  await button(page,"Tag manually").click();
  await page.getByLabel("Category").selectOption("top");
  await page.getByLabel("Type",{exact:true}).fill("sweater");
  await page.getByLabel("Color").fill("cream");
  await button(page,"Save details").click();
  await expect(page.locator(".products")).toContainText("$18");
  await button(page,"My wardrobe").click();
  await expect(page.getByText(/No pieces yet/)).toBeVisible();
  await button(page,"Add from photo").click();
  await page.getByLabel("Gallery files").setInputFiles(image);
  await page.getByLabel(/I have image rights/).check();
  await button(page,"Import locally").click();
  await page.getByLabel("Category").selectOption("top");
  await button(page,"Save to wardrobe").click();
  await expect(button(page,"Remove Top")).toBeVisible();
  expect(paid).toEqual([]);
});

test("public board link imports pins and matches a tagged piece",async ({page}) => {
  const image = await photo("pin.png","#f3e6d4");
  await page.route("**/api/board",route => route.fulfill({
    json:{board:"outfits",pins:[{name:"pin.jpg",type:"image/png",data:image.buffer.toString("base64")}],skipped:0,note:"Imported the latest public pins from this board."},
  }));
  await page.goto("/");
  await button(page,"Find my look").click();
  await page.getByLabel("Pinterest board link").fill("https://www.pinterest.com/demo/outfits/");
  await expect(button(page,"Import board")).toBeDisabled();
  await page.getByRole("checkbox").check();
  await button(page,"Import board").click();
  await expect(page.locator(".rail button")).toHaveCount(1);
  await button(page,"Tag manually").click();
  await page.getByLabel("Category").selectOption("top");
  await page.getByLabel("Type",{exact:true}).fill("sweater");
  await page.getByLabel("Color").fill("cream");
  await button(page,"Save details").click();
  await expect(page.locator(".products")).toContainText("$18");
});

test("removing a pending image discards its late result",async ({page}) => {
  await localAccess(page);
  let release!:()=>void;
  const gate = new Promise<void>(resolve=>{release=resolve;});
  await page.route("**/api/detect",async route => {
    await gate;
    await route.fulfill({json:{garments:[],provider:"Fixture"}});
  });
  await page.goto("/");
  await page.getByLabel("Choose saved looks").setInputFiles(await photo("pending.png"));
  await page.getByLabel(/I have image/).check();
  await page.getByLabel(/Analyze with/).check();
  const pending=page.waitForRequest("**/api/detect");
  await button(page,"Import & analyze").click();
  await pending;
  await button(page,"Remove look").click();
  release();
  await expect(button(page,"Explore an example")).toBeVisible();
  await expect(page.locator(".rail")).toHaveCount(0);
});
