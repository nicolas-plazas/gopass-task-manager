import { Request, Response, NextFunction } from 'express';
import { GetDashboardMetricsUseCase } from '../../../domain/use-cases/dashboard/GetDashboardMetricsUseCase';

export class DashboardController {
  constructor(private readonly getDashboardMetricsUseCase: GetDashboardMetricsUseCase) {}

  async getMetrics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const metrics = await this.getDashboardMetricsUseCase.execute(req.userId!);
      res.json({ success: true, data: metrics });
    } catch (err) {
      next(err);
    }
  }
}
