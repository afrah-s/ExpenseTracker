import { Reminder, IReminder } from './reminder.model';
import { assertOwnership } from '../../utils/ownershipCheck';
import { AppError } from '../../utils/appError';

export class ReminderService {
  public static async getReminders(userId: string): Promise<IReminder[]> {
    return Reminder.find({ userId, isDeleted: false }).sort({ dueDate: 1 });
  }

  public static async createReminder(userId: string, data: any): Promise<IReminder> {
    return Reminder.create({
      userId,
      title: data.title,
      dueDate: new Date(data.dueDate),
      amount: data.amount,
      type: data.type || 'custom',
      recurrence: data.recurrence || 'none',
      channel: data.channel || 'both',
    });
  }

  public static async deleteReminder(reminderId: string, userId: string): Promise<void> {
    const reminder = await Reminder.findOne({ _id: reminderId, isDeleted: false });
    if (!reminder) {
      throw new AppError('Reminder not found', 404, 'NOT_FOUND');
    }

    assertOwnership(reminder.userId, userId, 'Reminder');

    reminder.isDeleted = true;
    await reminder.save();
  }
}
