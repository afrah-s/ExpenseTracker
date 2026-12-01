import { Request, Response, NextFunction } from 'express';
import { ExportService } from './export.service';
import { AppError } from '../../utils/appError';

export class ExportController {
  public static async exportData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const format = (req.query.format as string)?.toLowerCase() || 'csv';
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const userId = req.user!.userId;

      if (format === 'csv') {
        const csvData = await ExportService.generateCSV(userId, startDate, endDate);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=expenses_${Date.now()}.csv`);
        res.status(200).send(csvData);
      } else if (format === 'xlsx') {
        const buffer = await ExportService.generateXLSX(userId, startDate, endDate);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=expenses_${Date.now()}.xlsx`);
        res.status(200).send(buffer);
      } else if (format === 'pdf') {
        const buffer = await ExportService.generatePDF(userId, startDate, endDate);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=expenses_${Date.now()}.pdf`);
        res.status(200).send(buffer);
      } else {
        throw new AppError('Unsupported export format. Choose csv, xlsx, or pdf.', 400, 'INVALID_FORMAT');
      }
    } catch (error) {
      next(error);
    }
  }
}
