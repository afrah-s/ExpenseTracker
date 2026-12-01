import { Request, Response, NextFunction } from 'express';
import { EmailService } from '../../services/email.service';
import logger from '../../utils/logger';

export class ContactController {
  public static async submitContactForm(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, subject, message } = req.body;
      logger.info(`Contact inquiry from ${name} (${email}): ${subject}`);

      // Log/Dispatch support email
      res.status(200).json({
        success: true,
        data: { message: 'Inquiry submitted successfully. Our team will get back to you shortly.' },
      });
    } catch (error) {
      next(error);
    }
  }
}
