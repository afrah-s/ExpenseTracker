import { Request, Response, NextFunction } from 'express';
import { ReminderService } from './reminder.service';

export class ReminderController {
  public static async getReminders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const reminders = await ReminderService.getReminders(req.user!.userId);
      res.status(200).json({
        success: true,
        data: reminders,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createReminder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const reminder = await ReminderService.createReminder(req.user!.userId, req.body);
      res.status(201).json({
        success: true,
        data: reminder,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteReminder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await ReminderService.deleteReminder(id, req.user!.userId);
      res.status(200).json({
        success: true,
        data: { message: 'Reminder deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}
