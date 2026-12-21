import type { Request, Response } from "express";
import { getAvailabilityReportService, getSalesReportService } from "../services/report.service";
import { sendSuccess } from "../utils/response";
import type { AvailabilityReportQuery, SalesReportQuery } from "../validations/report.validation";

export async function getSalesReportHandler(req: Request, res: Response) {
  const query = req.query as unknown as SalesReportQuery;
  const report = await getSalesReportService(req.user!.id, query);
  return sendSuccess(res, 200, "Sales report retrieved successfully", report);
}

export async function getAvailabilityReportHandler(req: Request, res: Response) {
  const query = req.query as unknown as AvailabilityReportQuery;
  const report = await getAvailabilityReportService(req.user!.id, query);
  return sendSuccess(res, 200, "Availability report retrieved successfully", report);
}
