import {Report} from "../reports";
import {ReportExporter} from "./index";

export class JSONExporter implements ReportExporter<string> {
    public async export(report: Report<unknown>): Promise<string> {
        return report.generate().then(data => JSON.stringify(data));
    }
}
