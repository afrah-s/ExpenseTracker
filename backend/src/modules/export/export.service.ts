import { Expense } from '../expenses/expense.model';
import { stringify } from 'csv-stringify/sync';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { dateKey } from '../../utils/month';

export class ExportService {
  public static async generateCSV(userId: string, startDate?: string, endDate?: string): Promise<string> {
    const expenses = await this.fetchUserExpenses(userId, startDate, endDate);

    const records = expenses.map((e: any) => ({
      Date: dateKey(new Date(e.date)),
      Category: e.categoryId?.name || 'Uncategorized',
      Type: e.categoryId?.type || 'expense',
      Amount: (e.amount / 100).toFixed(2),
      Currency: e.currency,
      PaymentMethod: e.paymentMethod,
      Description: e.description || '',
    }));

    return stringify(records, { header: true });
  }

  public static async generateXLSX(userId: string, startDate?: string, endDate?: string): Promise<Buffer> {
    const expenses = await this.fetchUserExpenses(userId, startDate, endDate);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Expenses');

    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Type', key: 'type', width: 15 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Currency', key: 'currency', width: 10 },
      { header: 'Payment Method', key: 'paymentMethod', width: 18 },
      { header: 'Description', key: 'description', width: 30 },
    ];

    expenses.forEach((e: any) => {
      worksheet.addRow({
        date: dateKey(new Date(e.date)),
        category: e.categoryId?.name || 'Uncategorized',
        type: e.categoryId?.type || 'expense',
        amount: e.amount / 100,
        currency: e.currency,
        paymentMethod: e.paymentMethod,
        description: e.description || '',
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  public static async generatePDF(userId: string, startDate?: string, endDate?: string): Promise<Buffer> {
    const expenses = await this.fetchUserExpenses(userId, startDate, endDate);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 30 });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      doc.fontSize(18).text('Spendtracker Financial Statement', { align: 'center' });
      doc.moveDown();

      doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`);
      doc.moveDown();

      expenses.forEach((e: any, index: number) => {
        doc
          .fontSize(10)
          .text(
            `${index + 1}. [${dateKey(new Date(e.date))}] ${e.categoryId?.name || 'Item'}: ${e.currency} ${(e.amount / 100).toFixed(2)} (${e.paymentMethod}) - ${e.description || 'No description'}`
          );
      });

      doc.end();
    });
  }

  private static async fetchUserExpenses(userId: string, startDate?: string, endDate?: string) {
    const filter: Record<string, any> = { userId, isDeleted: false };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    return Expense.find(filter).populate('categoryId', 'name type').sort({ date: -1 });
  }
}
