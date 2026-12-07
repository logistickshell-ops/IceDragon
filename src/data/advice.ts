import type { GameIconName, WeatherContext } from "./journey";

export interface WeatherAdvice {
  id: string;
  icon: GameIconName;
  title: string;
  text: string;
  action: string;
  reply: string;
  color: string;
}

export function weatherAdvice(w: WeatherContext): WeatherAdvice[] {
  const result: WeatherAdvice[] = [];
  const add = (id: string, icon: GameIconName, title: string, text: string, action: string, reply: string, color = "#83e8ed") => result.push({ id, icon, title, text, action, reply, color });
  const feels = w.apparent ?? w.temp;
  const snow = w.kind === "snow";
  const rainy = w.kind === "rain" || w.kind === "drizzle";
  const storm = w.kind === "storm";
  if (storm) {
    add("shelter", "umbrella", "Переждём грозу", "Лучше останься в помещении. На улице избегай одиноких деревьев, воды и открытых мест.", "Я в укрытии", "В укрытии спокойнее. Я с тобой!", "#c5acff");
    return result;
  }
  if (snow && w.wind >= 16) add("blizzard", "wind", "Метель за окном", "Надень шапку, шарф и непродуваемую куртку. Если можно, отложи прогулку.", "Утеплился", "Шарф повыше, крылья поближе!", "#a6e2ff");
  if (w.wind >= 35 || (w.gusts ?? 0) >= 50) add("gusts", "wind", "Осторожно, порывы", "Надень непродуваемую куртку. Держись подальше от деревьев и не раскрывай зонт на сильном ветру.", "Буду осторожнее", "Держимся крепче!", "#8ae4ff");
  if (snow || w.temp <= 5 || feels <= 3) add("warm-hat", "snow", "Шапку не забудь", feels <= -10 ? "Сильный мороз. Надень шапку, варежки и шарф, закрой открытые участки кожи." : "На улице холодно. Надень шапку и тёплую куртку, а в снег добавь шарф и варежки.", "Шапка со мной", "Вот теперь ушки не замёрзнут!", "#a6e2ff");
  if (rainy && w.wind < 35 && (w.gusts ?? 0) < 50) add("umbrella", "umbrella", "Захвати зонт", "Идёт дождь. Возьми зонт или дождевик и обувь, которая не промокнет.", "Зонт со мной", "Отлично, гуляем без мокрых носов!", "#77ceff");
  if (!snow && !rainy && (w.popNow ?? 0) >= 60 && w.temp > 2) add("rain-later", "umbrella", "Дождь может заглянуть", `Вероятность осадков около ${Math.round(w.popNow!)}%. Положи в сумку небольшой зонт.`, "Зонт в сумке", "Предусмотрительно!", "#77ceff");
  if (w.kind === "fog") add("fog", "cloud", "Не теряемся в тумане", "Видимость может быть ниже обычной. Будь заметнее у дороги и не спеши.", "Буду заметнее", "Мой фонарик покажет дорогу!", "#bcd8e6");
  if (w.isDay && (w.temp >= 26 || w.kind === "clear" && w.temp > 5)) add("panama", "hat", "Панамку на голову", w.temp >= 26 ? "Жарко. Надень панамку, возьми воду и выбирай тень для прогулки." : "Солнце выглянуло. Надень панамку, а для глаз пригодятся солнечные очки.", "Панамка со мной", "Панамка на месте. Летим в тень!", "#ffda8b");
  if (w.isDay && (w.uvIndex ?? 0) >= 3) add("sunscreen", "sun", "Защита от солнца", `УФ-индекс ${Math.round(w.uvIndex!)}. Нанеси солнцезащитный крем и не забывай про головной убор.`, "Крем нанесён", "Чешую тоже бережём!", "#ffca79");
  if (!w.isDay) add("night", "moon", "Для вечерней прогулки", "Возьми фонарик или светоотражатель. Ночью тебя должно быть хорошо видно у дороги.", "Фонарик со мной", "Зажигаю наш маленький маячок!", "#c7bdff");
  if (result.length === 0) add("jacket", "heart", "Можно на прогулку", w.temp < 18 ? "Возьми лёгкую куртку: в тени и на ветру бывает прохладнее, чем кажется." : "Погода спокойная. Возьми воду и выбери удобную одежду для прогулки.", "Я готов", "Тогда хорошей нам прогулки!", "#95ecc3");
  return result;
}

export function dragonSpeech(w: WeatherContext): string {
  const tips = weatherAdvice(w);
  const lines = [tips[0].title + "!", "Магия в воздухе!", "Как твои дела? Погладь меня!"];
  if (w.kind === "snow") lines.push("Моя ледяная стихия!", "Снежок на носу!");
  else if (w.kind === "storm") return "Переждём грозу дома!";
  else if (!w.isDay) lines.push("Звёзды уже проснулись.");
  else if (w.kind === "rain" || w.kind === "drizzle") lines.push("Капли играют музыку!");
  else if (w.kind === "cloudy") lines.push("Поймаем облачко?");
  return lines[Math.floor(Math.random() * lines.length)];
}