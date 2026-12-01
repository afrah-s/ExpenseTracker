import { Insight, IInsight } from './insight.model';
import { AnalyticsService } from '../analytics/analytics.service';

export class InsightService {
  public static async getUserInsights(userId: string): Promise<IInsight[]> {
    // Generate fresh rule-based insights dynamically
    await this.generateRuleBasedInsights(userId);

    return Insight.find({ userId }).sort({ createdAt: -1 }).limit(10);
  }

  private static async generateRuleBasedInsights(userId: string): Promise<void> {
    const [prediction, summary, trendsData] = await Promise.all([
      AnalyticsService.getPrediction(userId),
      AnalyticsService.getSummary(userId),
      AnalyticsService.getTrends(userId, 'daily'),
    ]);

    // Rule 1: Budget exceed warning
    if (prediction.isProjectedToExceedBudget) {
      const existing = await Insight.findOne({
        userId,
        title: 'Monthly Spend Warning',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      });

      if (!existing) {
        await Insight.create({
          userId,
          title: 'Monthly Spend Warning',
          message: `At your current daily average of ₹${(prediction.dailyAverage / 100).toFixed(0)}, you are projected to exceed your monthly budget by ₹${(prediction.projectedExceedAmount / 100).toFixed(0)}.`,
          type: 'warning',
          category: 'budget',
        });
      }
    } else if (summary.activeBudget && summary.totalExpense > 0 && summary.budgetUtilizationPercentage < 75) {
      const existing = await Insight.findOne({
        userId,
        title: 'Budget On Track',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      });

      if (!existing) {
        await Insight.create({
          userId,
          title: 'Budget On Track',
          message: `You've used ${summary.budgetUtilizationPercentage}% of your monthly budget so far (₹${(summary.totalExpense / 100).toFixed(0)} of ₹${(summary.activeBudget.amount / 100).toFixed(0)}). Keep it up!`,
          type: 'achievement',
          category: 'budget',
        });
      }
    }

    // Rule 2: Top spending category tip
    if (trendsData.breakdown && trendsData.breakdown.length > 0) {
      const top = trendsData.breakdown[0];
      const existing = await Insight.findOne({
        userId,
        title: 'Top Spending Category',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      });

      if (!existing) {
        await Insight.create({
          userId,
          title: 'Top Spending Category',
          message: `Your highest spend this month is in ${top.category} at ₹${(top.amount / 100).toFixed(2)}. Consider setting a category budget to keep it in check.`,
          type: 'tip',
          category: 'spending',
        });
      }
    }

    // Rule 3: Encouragement tip for positive cashflow
    if (summary.netSavings > 0) {
      const existing = await Insight.findOne({
        userId,
        title: 'Positive Cashflow',
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      });

      if (!existing) {
        await Insight.create({
          userId,
          title: 'Positive Cashflow',
          message: `Great job! Your current income exceeds your expenses with a net savings of ₹${(summary.netSavings / 100).toFixed(2)}.`,
          type: 'achievement',
          category: 'savings',
        });
      }
    }
  }
}
