import {ReportFactory} from "../../src/reports/factory";
import {ReportType, Report, ProductCategoriesReport} from "../../src/reports";
import {ProductDataStorageMock} from "./product.data-storage.mock";

export class ReportFactoryMock implements ReportFactory {
    public create(type: ReportType): Report<unknown> {
        switch (type) {
            case ReportType.PRODUCT_CATEGORIES:
                return new ProductCategoriesReport(new ProductDataStorageMock());
            default:
                throw new Error(`Unknown report type: ${type}`);
        }
    }
}
