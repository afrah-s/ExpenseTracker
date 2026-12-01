import cron from 'node-cron';
import { Reminder } from '../modules/reminders/reminder.model';
import { User } from '../modules/users/user.model';
import { Expense } from '../modules/expenses/expense.model';
import { RewardEvent } from '../modules/rewards/reward.model';
import { EmailService } from './email.service';
import logger from '../utils/logger';

export const startCronJobs = (): void => {
  // 1. Process due reminders every 15 minutes
  cron.schedule('*/15 * * * *', async () => {
    try {
      const now = new Date();
      const dueReminders = await Reminder.find({
        dueDate: { $lte: now },
        isSent: false,
        isDeleted: false,
      }).populate('userId', 'email name');

      for (const reminder of dueReminders) {
        const user = reminder.userId as any;
        if (user && (reminder.channel === 'email' || reminder.channel === 'both')) {
          await EmailService.sendVerificationEmail(
            user.email,
            `Reminder: ${reminder.title} is due today!`
          );
        }
        reminder.isSent = true;
        await reminder.save();
      }
    } catch (err) {
      logger.error('Error processing cron reminders:', err);
    }
  });

  // 2. Daily Save-Streak calculation job (Midnight 00:05)
  cron.schedule('5 0 * * *', async () => {
    try {
      logger.info('Running daily save-streak job...');
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const endYesterday = new Date(yesterday);
      endYesterday.setHours(23, 59, 59, 999);

      const users = await User.find({ isDeleted: false });

      for (const user of users) {
        const yesterdayExpenses = await Expense.countDocuments({
          userId: user._id,
          isDeleted: false,
          date: { $gte: yesterday, $lte: endYesterday },
        });

        if (yesterdayExpenses > 0) {
          user.saveStreak += 1;
          user.lastStreakUpdate = new Date();
          await user.save();

          await RewardEvent.create({
            userId: user._id,
            eventType: 'streak_increment',
            streakCount: user.saveStreak,
            message: `🔥 Save streak increased to ${user.saveStreak} days!`,
          });
        }
      }
    } catch (err) {
      logger.error('Error calculating save streaks:', err);
    }
  });

  logger.info('Cron background service initialized.');
};
