export interface DataStorage<T> {
    fetch(): Promise<Array<T>>;
}

export {Product, ProductCategory, ProductPrice} from "./product.types";
