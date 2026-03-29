import {Report, ReportType} from "./index";
import {ProductCategoriesReport} from "./product-categories.report";
import {ProductDataStorage} from "../storages/product.data-storage";

export interface ReportFactory {
    create(type: ReportType): Report<unknown>
}

export class ReportFactory implements ReportFactory {
    public create(type: ReportType): Report<unknown> {
        switch (type) {
            case ReportType.PRODUCT_CATEGORIES:
                return new ProductCategoriesReport(new ProductDataStorage());
            default:
                throw new Error(`Unknown report type: ${type}`);
        }
    }
}
