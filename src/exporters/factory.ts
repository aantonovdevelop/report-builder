import {ExporterType, JSONExporter, ReportExporter, XLSXExporter} from "./index";

export interface ExporterFactory {
    create(type: ExporterType): ReportExporter<unknown>
}

export class ExporterFactory implements ExporterFactory {
    public create(type: ExporterType): ReportExporter<unknown> {
        switch (type) {
            case ExporterType.JSON:
                return new JSONExporter();
            case ExporterType.XLS:
                return new XLSXExporter();
            default:
                throw new Error(`Unsupported exporter type: ${type}`);
        }
    }
}
