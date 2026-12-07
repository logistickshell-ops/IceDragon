import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

async function moduleFrom(path) {
  const result = await build({ entryPoints: [path], bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent" });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}

const J = await moduleFrom("src/data/journey.ts");
const A = await moduleFrom("src/data/advice.ts");
const W = await moduleFrom("src/data/weather.ts");
const { advanceProfile, createProfile, parseProfile, hasReward, wears, equipmentFor, levelInfo, adviceKey, SESSION_GAP, ACHIEVEMENTS, REWARDS } = J;
const start = new Date(2026, 6, 12, 12).getTime();
const weather = (change = {}) => ({ kind: "cloudy", temp: 16, apparent: 15, wind: 8, isDay: true, cityKey: "55.75,37.62", uvIndex: 1, ...change });
const step = (p, event, time = start) => advanceProfile(p, event, time);

test("catalogue: 13 unique achievements, 13 working rewards", () => {
  assert.equal(ACHIEVEMENTS.length, 13);
  assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, 13);
  assert.equal(new Set(REWARDS.map(r => r.id)).size, 13);
  for (const a of ACHIEVEMENTS) assert.ok(REWARDS.some(r => r.id === a.reward));
});

test("malformed, null, old-version and incorrectly typed storage are safe", () => {
  for (const raw of [null, "{", "null", "[]", '{"version":99}']) assert.equal(parseProfile(raw, start).name, "Айс");
  const p = parseProfile(JSON.stringify({ version: 1, name: "<A>\u0000", visits: "3", pats: -1, earned: null, weatherSeen: ["snow", "fake", "snow"], equipped: { head: "ice-crown" }, conditions: [true] }), start);
  assert.equal(p.name, "A"); assert.equal(p.visits, 0); assert.equal(p.pats, 0);
  assert.deepEqual(p.weatherSeen, ["snow"]); assert.deepEqual(p.equipped, {});
});

test("reloads and StrictMode mounts do not count as new visits", () => {
  let p = step(createProfile(start), { type: "visit" }).profile;
  assert.equal(p.visits, 1);
  p = step(p, { type: "visit" }).profile;
  p = step(p, { type: "visit" }, start + 5 * 60000).profile;
  assert.equal(p.visits, 1);
});

test("3 visits separated by 30 minutes unlock the friendship ribbon once", () => {
  let p = createProfile(start);
  for (let i = 0; i < 3; i++) p = step(p, { type: "visit" }, start + i * SESSION_GAP).profile;
  assert.equal(p.visits, 3); assert.ok(p.earned["return-three"]);
  assert.ok(wears(p, "friend-ribbon"));
  assert.deepEqual(step(p, { type: "visit" }, start + 2 * SESSION_GAP).unlocked, []);
});

test("weather refreshes are not visits", () => {
  let p = step(createProfile(start), { type: "visit" }).profile;
  for (let i = 0; i < 20; i++) p = step(p, { type: "observe", weather: weather() }, start + i * 60000).profile;
  assert.equal(p.visits, 1); assert.equal(p.weatherSeen.length, 1); assert.equal(p.cities.length, 1);
});

test("heartbeats prevent a long active session from becoming extra visits", () => {
  let p = step(createProfile(start), { type: "visit" }).profile;
  for (let i = 1; i <= 60; i++) p = step(p, { type: "heartbeat" }, start + i * 60000).profile;
  assert.equal(step(p, { type: "visit" }, start + 61 * 60000).profile.visits, 1);
});

test("sunshine opens and equips sunglasses; night-time clear does not", () => {
  const sunny = step(createProfile(start), { type: "observe", weather: weather({ kind: "clear" }) }).profile;
  assert.ok(hasReward(sunny, "shades")); assert.ok(wears(sunny, "shades"));
  const night = step(createProfile(start), { type: "observe", weather: weather({ kind: "clear", isDay: false }) }).profile;
  assert.ok(!hasReward(night, "shades")); assert.ok(wears(night, "moon-lantern"));
});

test("rain, snow, frost, wind and night award their respective cosmetics", () => {
  const checks = [
    [weather({ kind: "rain" }), "rainbow-umbrella"],
    [weather({ kind: "drizzle" }), "rainbow-umbrella"],
    [weather({ kind: "snow" }), "aurora-scarf"],
    [weather({ temp: -8 }), "aurora-scarf"],
    [weather({ wind: 20 }), "wind-ribbons"],
    [weather({ isDay: false }), "moon-lantern"],
  ];
  for (const [w, reward] of checks) assert.ok(hasReward(step(createProfile(start), { type: "observe", weather: w }).profile, reward), reward);
});

test("five different weather types open the crown; repeated types do not", () => {
  let p = createProfile(start);
  for (const kind of ["cloudy", "cloudy", "rain", "fog", "snow", "clear"]) p = step(p, { type: "observe", weather: weather({ kind }) }).profile;
  assert.equal(p.weatherSeen.length, 5); assert.ok(hasReward(p, "ice-crown"));
  assert.equal(J.crownVisible(equipmentFor(p), weather({ kind: "storm" })), false);
  assert.equal(J.crownVisible(equipmentFor(p), weather({ kind: "snow" })), false);
  assert.equal(J.crownVisible(equipmentFor(p), weather({ kind: "clear" })), true);
});

test("demo events cannot grant achievements or increment any statistic", () => {
  const p = createProfile(start);
  for (const type of ["observe", "pat", "catch", "photo", "advice"]) {
    const result = step(p, { type, weather: weather({ kind: "clear" }), demo: true, adviceId: "panama" });
    assert.equal(result.profile, p); assert.deepEqual(result.unlocked, []);
  }
  assert.equal(equipmentFor(p, true).eyewear, "shades");
  assert.equal(hasReward(p, "shades"), false);
});

test("cloud catching checks weather and is rate limited", () => {
  const initial = createProfile(start);
  assert.equal(step(initial, { type: "catch", weather: weather({ kind: "clear" }) }).profile.cloudCatches, 0);
  const first = step(initial, { type: "catch", weather: weather() }).profile;
  assert.equal(first.cloudCatches, 1); assert.ok(wears(first, "cloud-pet"));
  const second = step(first, { type: "catch", weather: weather() }, start + 50).profile;
  assert.equal(second.cloudCatches, 1);
  assert.equal(step(second, { type: "catch", weather: weather() }, start + 10000).profile.cloudCatches, 2);
});

test("pats count once a second; tenth pat opens the heart without replacing the star", () => {
  let p = step(createProfile(start), { type: "pat", weather: weather() }).profile;
  assert.ok(wears(p, "star-pin"));
  p = step(p, { type: "pat", weather: weather() }, start + 50).profile;
  assert.equal(p.pats, 1);
  for (let i = 1; i < 10; i++) p = step(p, { type: "pat", weather: weather() }, start + 1000 * i).profile;
  assert.ok(hasReward(p, "heart-charm")); assert.ok(wears(p, "star-pin"));
});

test("a reward can only be equipped after unlocking; one charm at a time", () => {
  let p = createProfile(start);
  assert.equal(step(p, { type: "equip", reward: "ice-crown" }).profile, p);
  p = step(p, { type: "pat", weather: weather() }).profile;
  p = step(p, { type: "photo", weather: weather() }).profile;
  assert.ok(wears(p, "star-pin"));
  p = step(p, { type: "equip", reward: "photo-medal" }).profile;
  assert.ok(wears(p, "photo-medal")); assert.ok(!wears(p, "star-pin"));
  p = step(p, { type: "equip", reward: "photo-medal" }).profile;
  assert.equal(p.equipped.charm, undefined);
});

test("same advice cannot be farmed by refreshing or double clicking", () => {
  const w = weather({ kind: "clear", temp: 21 });
  let p = createProfile(start);
  for (let i = 0; i < 10; i++) p = step(p, { type: "advice", weather: w, adviceId: "panama" }, start + i * 10).profile;
  assert.equal(p.adviceKeys.length, 1);
  assert.ok(p.adviceKeys.includes(adviceKey(w, "panama", start)));
  p = step(p, { type: "advice", weather: weather({ kind: "rain" }), adviceId: "umbrella" }).profile;
  p = step(p, { type: "advice", weather: weather({ temp: -10 }), adviceId: "warm-hat" }).profile;
  assert.equal(p.adviceKeys.length, 3); assert.ok(hasReward(p, "gold-panama"));
});

test("an unavailable or fabricated advice does not count", () => {
  const p = createProfile(start);
  const w = weather({ kind: "storm" });
  assert.equal(step(p, { type: "advice", weather: w, adviceId: "panama" }).profile.adviceKeys.length, 0);
  assert.equal(step(p, { type: "advice", weather: w, adviceId: "fake-tip" }).profile.adviceKeys.length, 0);
});

test("three distinct cities unlock compass; coordinate duplicates do not", () => {
  let p = createProfile(start);
  for (const cityKey of ["moscow", "moscow", "almaty", "paris"]) p = step(p, { type: "observe", weather: weather({ cityKey }) }).profile;
  assert.equal(p.cities.length, 3); assert.ok(hasReward(p, "explorer-compass"));
});

test("awards survive round trip, do not duplicate XP, preserve explicit unequipping", () => {
  let p = step(createProfile(start), { type: "observe", weather: weather({ kind: "clear" }) }).profile;
  const xp = levelInfo(p).xp;
  p = step(p, { type: "equip", reward: "shades" }).profile;
  p = parseProfile(JSON.stringify(p), start);
  p = step(p, { type: "observe", weather: weather({ kind: "clear" }) }, start + 100).profile;
  assert.equal(levelInfo(p).xp, xp); assert.equal(wears(p, "shades"), false);
});

test("names are trimmed and sanitised; empty name falls back", () => {
  const p = createProfile(start);
  assert.equal(step(p, { type: "name", name: "  <Снежок>\u0000 " }).profile.name, "Снежок");
  assert.equal(step(p, { type: "name", name: " " }).profile.name, "Айс");
  assert.equal(step(p, { type: "name", name: "а".repeat(30) }).profile.name.length, 24);
});

test("advice: storm safety wins over sun, temperature and rain", () => {
  const tips = A.weatherAdvice(weather({ kind: "storm", temp: 32, uvIndex: 9, wind: 50 }));
  assert.deepEqual(tips.map(t => t.id), ["shelter"]);
  assert.ok(!tips[0].text.includes("Возьми зонт"));
});

test("advice: blizzard, frost, rain, sun and night are appropriate", () => {
  const cases = [
    [weather({ kind: "snow", temp: -12, wind: 26 }), "blizzard"],
    [weather({ temp: -12 }), "warm-hat"],
    [weather({ kind: "rain" }), "umbrella"],
    [weather({ kind: "clear", temp: 21 }), "panama"],
    [weather({ kind: "clear", temp: 31, uvIndex: 7 }), "panama"],
    [weather({ kind: "fog", temp: 10 }), "fog"],
    [weather({ kind: "clear", isDay: false, temp: 17 }), "night"],
    [weather({ temp: 17 }), "jacket"],
  ];
  for (const [w, first] of cases) assert.equal(A.weatherAdvice(w)[0].id, first);
  const snow = A.weatherAdvice(weather({ kind: "snow", temp: -2, popNow: 100 }));
  assert.ok(!snow.some(t => t.id === "umbrella" || t.id === "rain-later"));
  const night = A.weatherAdvice(weather({ kind: "clear", isDay: false, temp: 27, uvIndex: 8 }));
  assert.ok(!night.some(t => t.id === "panama" || t.id === "sunscreen"));
});

test("advice: in dangerous gusts no umbrella recommendation", () => {
  const tips = A.weatherAdvice(weather({ kind: "rain", gusts: 60 }));
  assert.equal(tips[0].id, "gusts"); assert.ok(!tips.some(t => t.id === "umbrella"));
});

test("every demo preset has valid advice, but cannot unlock weather rewards", () => {
  for (const scene of W.SCENE_PRESETS) {
    const w = weather(scene);
    assert.ok(A.weatherAdvice(w).length > 0, scene.id);
    assert.deepEqual(step(createProfile(start), { type: "observe", weather: w, demo: true }).unlocked, []);
  }
});