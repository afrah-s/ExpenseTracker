import { User } from '../users/user.model';
import { RewardEvent } from './reward.model';
import { Expense } from '../expenses/expense.model';
import { AppError } from '../../utils/appError';
import { addUtcDays, dateKey, parseDateKey } from '../../utils/month';

export class RewardService {
  public static async getStreakStatus(userId: string) {
    const user = await User.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const todayKey = dateKey();
    const yesterdayKey = dateKey(addUtcDays(new Date(), -1));

    // Backfill streak from existing expenses if saveStreak is 0 or not yet updated today
    const recentExpenses = await Expense.find({ userId, isDeleted: false })
      .sort({ date: -1 })
      .select('date createdAt')
      .lean();

    if (recentExpenses.length > 0 && (user.saveStreak === 0 || !user.lastStreakUpdate)) {
      const uniqueDays = Array.from(
        new Set(
          recentExpenses.map((e) => dateKey(new Date(e.date || e.createdAt)))
        )
      ).sort((a, b) => (a > b ? -1 : 1));

      let computedStreak = 0;
      const anchor = uniqueDays[0];
      if (anchor === todayKey || anchor === yesterdayKey) {
        let cursor = parseDateKey(anchor);
        for (const day of uniqueDays) {
          const expected = dateKey(cursor);
          if (day === expected) {
            computedStreak++;
            cursor = addUtcDays(cursor, -1);
          } else {
            break;
          }
        }
      }

      if (computedStreak > 0) {
        user.saveStreak = computedStreak;
        user.lastStreakUpdate = parseDateKey(uniqueDays[0]);
        await user.save();
      }
    }

    const history = await RewardEvent.find({ userId }).sort({ createdAt: -1 }).limit(10);
    const bestEvent = await RewardEvent.findOne({ userId }).sort({ streakCount: -1 }).select('streakCount');

    const lastKey = user.lastStreakUpdate ? dateKey(user.lastStreakUpdate) : null;
    const todayLogged = lastKey === todayKey;
    const isStreakActive = todayLogged || lastKey === yesterdayKey;
    const currentStreak = isStreakActive ? user.saveStreak : 0;
    const longestStreak = Math.max(user.saveStreak || 0, bestEvent?.streakCount || 0);

    return {
      currentStreak,
      longestStreak,
      todayLogged,
      lastLoggedDate: user.lastStreakUpdate ?? null,
      saveStreak: currentStreak,
      lastStreakUpdate: user.lastStreakUpdate,
      recentEvents: history,
    };
  }
}
