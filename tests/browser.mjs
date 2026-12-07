import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Use a separately installed Playwright, or install it in your test environment.
const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : "playwright");
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:8095";
const browser = await chromium.launch();
const output = "test-artifacts";
await mkdir(output, { recursive: true });
const errors = [];
const key = "ice-dragon-profile-v1";

const SCENARIOS = {
  sunny: { code: 0, temp: 21, day: true, wind: 8, expected: "Панамку на голову", reward: "sunshine" },
  rain: { code: 61, temp: 13, day: true, wind: 14, expected: "Захвати зонт", reward: "rain-friend" },
  drizzle: { code: 51, temp: 14, day: true, wind: 7, expected: "Захвати зонт", reward: "rain-friend" },
  snow: { code: 73, temp: -7, day: true, wind: 10, expected: "Шапку не забудь", reward: "ice-home" },
  blizzard: { code: 75, temp: -12, day: false, wind: 26, expected: "Метель за окном", reward: "ice-home" },
  night: { code: 0, temp: 9, day: false, wind: 6, expected: "Для вечерней прогулки", reward: "night-watch" },
  storm: { code: 95, temp: 15, day: false, wind: 32, expected: "Переждём грозу", reward: "night-watch" },
  fog: { code: 45, temp: 8, day: true, wind: 4, expected: "Не теряемся в тумане" },
  wind: { code: 3, temp: 16, day: true, wind: 24, expected: "Можно на прогулку", reward: "wind-rider" },
  hot: { code: 0, temp: 31, day: true, wind: 5, expected: "Панамку на голову", reward: "sunshine" },
  frost: { code: 0, temp: -10, day: true, wind: 7, expected: "Шапку не забудь", reward: "ice-home" },
  warmNight: { code: 0, temp: 29, day: false, wind: 6, expected: "Для вечерней прогулки", reward: "night-watch" },
};

function response(w) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const times = Array.from({ length: 72 }, (_, i) => new Date(Date.parse(`${today}T00:00:00Z`) + i * 3600000).toISOString().slice(0, 16));
  const days = [0, 24, 48].map(i => times[i].slice(0, 10));
  const repeat = v => times.map(() => v);
  return {
    timezone: "UTC",
    current: { time: now.toISOString().slice(0, 16), temperature_2m: w.temp, apparent_temperature: w.temp - 2, relative_humidity_2m: 65, is_day: +w.day, precipitation: w.code >= 50 ? 0.5 : 0, weather_code: w.code, cloud_cover: w.code === 0 ? 0 : 90, pressure_msl: 1018, wind_speed_10m: w.wind, wind_direction_10m: 230, wind_gusts_10m: w.wind + 8 },
    hourly: { time: times, temperature_2m: repeat(w.temp), weather_code: repeat(w.code), precipitation_probability: repeat(w.code >= 50 ? 80 : 5), dew_point_2m: repeat(w.temp - 5), visibility: repeat(12000), uv_index: repeat(w.day && w.code === 0 ? 4 : 0) },
    daily: { time: days, weather_code: [w.code, w.code, 3], temperature_2m_max: [w.temp + 3, w.temp + 2, w.temp + 4], temperature_2m_min: [w.temp - 2, w.temp - 4, w.temp - 1], sunrise: days.map(d => `${d}T07:12`), sunset: days.map(d => `${d}T19:21`), uv_index_max: [4, 3, 2], precipitation_sum: [1, 0, 0] },
  };
}

async function session(scenario = "sunny", width = 390, seed) {
  const state = { scenario };
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: "reduce", acceptDownloads: true });
  await ctx.addInitScript(({ key, seed }) => {
    if (!localStorage.getItem("ice-dragon-city-v1")) localStorage.setItem("ice-dragon-city-v1", JSON.stringify({ name: "Москва", lat: 55.7558, lon: 37.6173 }));
    if (seed && !localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(seed));
  }, { key, seed });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.route("https://api.open-meteo.com/v1/forecast?**", async r => {
    await r.fulfill({ json: response(SCENARIOS[state.scenario]) }).catch(() => {});
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => errors.push(e.message));
  const read = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const open = async (query = "") => {
    await page.goto(`${origin}/${query}`);
    if (query.includes("mode=widget")) await page.waitForFunction(() => document.querySelector(".temp-glow")?.textContent?.includes("°C"));
    else await page.locator(".weather-coach").waitFor();
  };
  return { ctx, page, state, read, open };
}

try {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    const { ctx, page, read, open } = await session(id);
    await open();
    assert.equal(await page.locator(".coach-copy h3").innerText(), scenario.expected, id);
    const p = await read();
    assert.equal(p.visits, 1, `${id}: one visit`);
    if (scenario.reward) assert.ok(p.earned[scenario.reward], `${id}: reward`);
    if (id === "sunny") assert.equal(await page.locator(".widget-hero .prop-shades").count(), 1);
    if (["rain", "drizzle", "storm"].includes(id)) assert.equal(await page.locator(".widget-hero .prop-umbrella-top").count(), 1);
    if (["snow", "blizzard"].includes(id)) assert.equal(await page.locator(".widget-hero .prop-beanie").count(), 1);
    if (id === "storm") assert.equal(await page.locator(".gear-storm-helmet, .gear-straw").count(), 0);
    if (["frost", "warmNight"].includes(id)) assert.equal(await page.locator(".gear-straw, .prop-shades").count(), 0, `${id}: no sun hat or glasses`);
    await page.locator(".coach-accept").click();
    assert.equal((await read()).adviceKeys.length, 1, `${id}: accepted`);
    assert.equal(await page.locator(".coach-accept").isDisabled(), true);
    if (id === "rain") {
      assert.equal(await page.locator(".widget-hero").getAttribute("data-snap-hide"), null);
      await page.locator(".widget-shell").evaluate(el => { el.scrollTop = 0; });
      await page.screenshot({ path: `${output}/rain-main.png` });
    }
    await page.reload();
    await page.locator(".weather-coach").waitFor();
    assert.equal((await read()).visits, 1, `${id}: no reload farming`);
    assert.equal(await page.locator(".coach-accept").isDisabled(), true, `${id}: advice persisted`);
    console.log(`PASS ${id}: advice, weather gear, reward, persistence`);
    await ctx.close();
  }

  {
    const { ctx, page, open, read } = await session("wind");
    await open();
    assert.equal(await page.locator(".gear-cloudpet").count(), 0, "pet locked initially");
    await page.getByRole("button", { name: "Поймать облако", exact: true }).click();
    assert.ok((await read()).earned["cloud-catcher"]);
    assert.equal((await read()).cloudCatches, 1);
    assert.equal(await page.locator(".widget-hero .gear-cloudpet").count(), 1, "unlocked cloud pet is visible");
    assert.equal((await read()).pats, 0, "catch does not also pat");
    await page.getByRole("button", { name: "Погладить дракона", exact: true }).click();
    assert.ok((await read()).earned.hello);
    assert.equal(await page.locator(".widget-hero .reward-charm").count(), 1);
    await page.getByRole("button", { name: "Профиль дракона", exact: true }).click();
    await page.getByLabel("Как зовут дракона?").fill("Снежок");
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    assert.equal((await read()).name, "Снежок");
    await page.screenshot({ path: `${output}/profile-dragon.png` });
    await page.getByRole("tab", { name: /Достижения/ }).click();
    await page.locator('[data-achievement="cloud-catcher"]').scrollIntoViewIfNeeded();
    assert.ok(await page.locator('[data-achievement="cloud-catcher"]').getAttribute("class").then(c => c.includes("is-earned")));
    await page.screenshot({ path: `${output}/profile-achievements.png` });
    await page.getByRole("button", { name: "Получены", exact: true }).click();
    assert.equal(await page.locator(".achievement-row").count(), 3);
    await page.getByRole("tab", { name: "Гардероб", exact: true }).click();
    assert.equal(await page.getByRole("button", { name: "Ледяная корона: пока закрыто", exact: true }).isDisabled(), true);
    await page.getByRole("button", { name: "Снять: Тучка-питомец", exact: true }).click();
    assert.equal((await read()).equipped.companion, undefined);
    await page.getByRole("button", { name: "Надеть: Тучка-питомец", exact: true }).click();
    assert.equal((await read()).equipped.companion, "cloud-pet");
    await page.screenshot({ path: `${output}/profile-wardrobe.png` });
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page.reload(); await page.locator(".weather-coach").waitFor();
    assert.equal((await read()).name, "Снежок");
    assert.ok((await read()).earned.hello);
    console.log("PASS catching, pet, pat, profile editing, filters, wardrobe, Escape, reload");
    await ctx.close();
  }

  {
    const { ctx, page, read, open } = await session("sunny");
    await open("?scene=rain");
    assert.equal(await read(), null, "initial demo must not create progress");
    await page.getByRole("button", { name: "Погладить дракона", exact: true }).click();
    await page.getByRole("button", { name: "Поймать облако", exact: true }).click();
    await page.locator(".coach-accept").click();
    assert.equal(await read(), null);
    for (const name of ["Очки", "Снежки", "Метель", "Фонарик", "Жара", "Гроза", "Туман", "Змей", "Какао", "Радуга", "Пекло"]) {
      await page.getByRole("button", { name: new RegExp(name) }).click();
      await page.locator(".weather-coach").waitFor();
      assert.equal(await read(), null, `demo ${name}: no progress`);
    }
    await page.getByRole("button", { name: /Live/ }).click();
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.earned.sunshine, key);
    assert.equal((await read()).visits, 1);
    assert.equal((await read()).cloudCatches, 0);
    assert.equal((await read()).pats, 0);
    console.log("PASS all demo scenes: no awards, no counters; returning to Live resumes progress");
    await ctx.close();
  }

  {
    const { ctx, page, open, read } = await session("sunny", 320);
    await open();
    await page.getByRole("button", { name: "Параметры", exact: true }).click();
    await page.getByLabel("Все аксессуары дракона", { exact: true }).uncheck();
    await page.getByRole("button", { name: "Закрыть", exact: true }).click();
    assert.equal(await page.locator(".prop-shades, .gear-straw, .reward-charm").count(), 0);
    assert.ok((await read()).earned.sunshine, "hidden gear does not revoke rewards");
    await page.getByRole("button", { name: "Профиль дракона", exact: true }).click();
    await page.getByRole("tab", { name: "Гардероб", exact: true }).click();
    await page.getByRole("button", { name: "Снять: Солнечные очки", exact: true }).click();
    await page.getByRole("button", { name: "Надеть: Солнечные очки", exact: true }).click();
    assert.equal(await page.locator(".prop-shades").count(), 0, "wardrobe does not override master visual switch");
    const overflow = await page.evaluate(() => { const p = document.querySelector(".profile-dialog"); return p.scrollWidth > p.clientWidth; });
    assert.equal(overflow, false);
    await page.screenshot({ path: `${output}/profile-320.png` });
    console.log("PASS 320px layout and settings priority");
    await ctx.close();
  }

  {
    const { ctx, page, open, read } = await session("rain");
    await open();
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.getByRole("button", { name: "Снимок", exact: true }).click()]);
    await download.saveAs(`${output}/dragon-postcard.png`);
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.earned.photographer, key);
    assert.equal((await read()).photos, 1);
    assert.equal(await page.locator(".shot-preview").count(), 1);
    console.log("PASS snapshot download: photo achievement only after image creation");
    await ctx.close();
  }

  {
    const seed = { version: 1, name: "Айс", createdAt: Date.now() - 3 * 86400000, visits: 2, lastActiveAt: Date.now() - 31 * 60000 };
    const { ctx, page, open, read } = await session("sunny", 1100, seed);
    await open();
    assert.equal((await read()).visits, 3);
    assert.ok((await read()).earned["return-three"]);
    assert.equal((await read()).equipped.charm, "friend-ribbon");
    await page.getByRole("button", { name: "Профиль дракона", exact: true }).click();
    await page.getByRole("tab", { name: "Гардероб", exact: true }).click();
    await page.getByRole("button", { name: "Снять: Солнечные очки", exact: true }).click();
    await page.screenshot({ path: `${output}/profile-desktop.png` });
    await page.keyboard.press("Escape");
    await page.reload(); await page.locator(".weather-coach").waitFor();
    assert.equal((await read()).visits, 3);
    assert.equal(await page.locator(".widget-hero .prop-shades").count(), 0);
    console.log("PASS third visit award, desktop profile, explicit unequipping survives refresh");
    await ctx.close();
  }

  {
    const { ctx, page, open } = await session("rain");
    await page.addInitScript(() => {
      localStorage.setItem("ice-dragon-profile-v1", JSON.stringify({ version: 1, name: "Айс", createdAt: Date.now(), visits: 1, lastActiveAt: Date.now(), pats: 0 }));
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k, v) {
        if (k === "ice-dragon-profile-v1") throw new DOMException("Storage blocked", "SecurityError");
        return original.call(this, k, v);
      };
    });
    await open();
    await page.getByRole("button", { name: "Погладить дракона", exact: true }).click();
    await page.waitForTimeout(1100);
    await page.getByRole("button", { name: "Погладить дракона", exact: true }).click();
    await page.getByRole("button", { name: "Профиль дракона", exact: true }).click();
    assert.equal(await page.getByRole("alert").count(), 1);
    assert.ok(await page.getByRole("alert").innerText().then(t => t.includes("не разрешил сохранение")));
    const pats = await page.locator(".dragon-facts > div").filter({ hasText: "Поглаживаний" }).locator("dd").innerText();
    assert.equal(pats, "2", "stale persisted data must not overwrite unsaved in-memory progress");
    console.log("PASS blocked profile storage: application works, honest warning shown");
    await ctx.close();
  }

  {
    const { ctx, page, read } = await session();
    await ctx.unroute("https://api.open-meteo.com/v1/forecast?**");
    await ctx.route("https://api.open-meteo.com/v1/forecast?**", async route => {
      const latitude = Number(new URL(route.request().url()).searchParams.get("latitude"));
      if (latitude > 50) await new Promise(r => setTimeout(r, 1200));
      const data = latitude > 50 ? SCENARIOS.sunny : { code: 3, temp: 18, day: true, wind: 8 };
      await route.fulfill({ json: response(data) }).catch(() => {});
    });
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Сменить город", exact: true }).click();
    await page.getByRole("button", { name: "Алматы", exact: true }).click();
    await page.locator(".weather-coach").waitFor();
    await page.waitForTimeout(1400);
    assert.equal((await page.locator(".top-title").textContent()).trim(), "Алматы");
    assert.ok((await page.locator(".temp-glow").innerText()).includes("18"));
    assert.deepEqual((await read()).cities, ["43.24,76.89"]);
    assert.equal((await read()).earned.sunshine, undefined, "stale sunny response must not award sunshine");
    console.log("PASS fast city change: cancelled response cannot overwrite weather or award progress");
    await ctx.close();
  }

  {
    const { ctx, page, read } = await session();
    await ctx.unroute("https://api.open-meteo.com/v1/forecast?**");
    let fail = true;
    await ctx.route("https://api.open-meteo.com/v1/forecast?**", async route => {
      if (fail) await route.abort("failed");
      else await route.fulfill({ json: response(SCENARIOS.sunny) });
    });
    await page.goto(origin);
    await page.getByRole("button", { name: "Ещё раз", exact: true }).waitFor();
    assert.equal(await read(), null, "network error cannot grant progress");
    await page.getByRole("button", { name: "Погладить дракона", exact: true }).click();
    assert.equal(await read(), null);
    fail = false;
    await page.getByRole("button", { name: "Ещё раз", exact: true }).click();
    await page.locator(".weather-coach").waitFor();
    assert.equal((await read()).visits, 1);
    assert.ok((await read()).earned.sunshine);
    assert.equal((await read()).pats, 0);
    console.log("PASS network failure and retry: no fake weather awards, recovery works");
    await ctx.close();
  }

  {
    const { ctx, page, read, open, state } = await session("sunny");
    await open();
    for (const scenario of ["rain", "fog", "snow", "wind"]) {
      state.scenario = scenario;
      await page.reload(); await page.locator(".weather-coach").waitFor();
    }
    assert.ok((await read()).earned["weather-keeper"]);
    assert.equal(await page.locator(".widget-hero .reward-crown").count(), 1);
    state.scenario = "storm";
    await page.reload(); await page.locator(".weather-coach").waitFor();
    assert.equal(await page.locator(".widget-hero .reward-crown, .gear-storm-helmet").count(), 0);
    console.log("PASS five real weather types unlock the crown; it stays off in storms");
    await ctx.close();
  }

  {
    const { ctx, page, open, read } = await session("sunny");
    await open("?mode=widget&size=2x2");
    assert.equal(await read(), null);
    assert.equal(await page.locator(".cloud-target, .weather-coach, .profile-trigger").count(), 0);
    console.log("PASS widget mode remains compact and does not farm progress");
    await ctx.close();
  }

  assert.deepEqual(errors, []);
  console.log("All browser checks passed; no page errors.");
} finally {
  await browser.close();
}