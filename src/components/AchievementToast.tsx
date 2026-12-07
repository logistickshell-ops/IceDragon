import { ACHIEVEMENTS, REWARDS, type AchievementId } from "../data/journey";
import GameIcon from "./GameIcon";

export default function AchievementToast({ id, onOpen, onDismiss }: { id: AchievementId; onOpen: () => void; onDismiss: () => void }) {
  const a = ACHIEVEMENTS.find(item => item.id === id)!;
  const reward = REWARDS.find(r => r.id === a.reward)!;
  return <aside className="achievement-toast" role="status" aria-live="polite" data-snap-hide="">
    <span className="achievement-toast-icon"><GameIcon name={a.icon} size={24} /></span>
    <button className="achievement-toast-copy" onClick={onOpen}><small>Достижение · +{a.xp} XP</small><strong>{a.title}</strong><span>Открыто: {reward.name}. В профиль</span></button>
    <button type="button" className="achievement-toast-close" aria-label="Закрыть уведомление о достижении" onClick={onDismiss}><GameIcon name="close" size={13} /></button>
  </aside>;
}