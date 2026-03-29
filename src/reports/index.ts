export enum ReportType {
    PRODUCT_CATEGORIES,
}

export interface Report<T> {
    generate(): Promise<T>;
}

export {ProductCategoriesReport} from "./product-categories.report";
