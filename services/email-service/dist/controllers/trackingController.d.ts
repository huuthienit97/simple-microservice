import { Request, Response } from 'express';
import { TrackingService } from '../services/trackingService';
export declare class TrackingController {
    private trackingService;
    constructor(trackingService: TrackingService);
    getTrackingInfo(req: Request, res: Response): Promise<void>;
    getTrackingPixel(req: Request, res: Response): Promise<void>;
    trackLinkClick(req: Request, res: Response): Promise<void>;
    getTrackingStats(req: Request, res: Response): Promise<void>;
    getTrackingAnalytics(req: Request, res: Response): Promise<void>;
    getTrackingEventsByEmail(req: Request, res: Response): Promise<void>;
    createTrackingPixelUrl(req: Request, res: Response): Promise<void>;
    createTrackingLinkUrl(req: Request, res: Response): Promise<void>;
    trackCustomEvent(req: Request, res: Response): Promise<void>;
    cleanupOldTrackingData(req: Request, res: Response): Promise<void>;
    getEmailTracking(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=trackingController.d.ts.map