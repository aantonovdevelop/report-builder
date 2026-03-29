import {Report, ReportType} from "./index";
import {ProductCategoriesReport} from "./product-categories.report";
import {ProductDataStorage} from "../storages/product.data-storage";
import {AllProductsReport} from "./all-products.report";

export interface ReportFactory {
    create(type: ReportType): Report<unknown>
}

export class ReportFactory implements ReportFactory {
    public create(type: ReportType): Report<unknown> {
        switch (type) {
            case ReportType.PRODUCT_CATEGORIES:
                return new ProductCategoriesReport(new ProductDataStorage());
            case ReportType.ALL_PRODUCTS:
                return new AllProductsReport(new ProductDataStorage());
            default:
                throw new Error(`Unknown report type: ${type}`);
        }
    }
}
