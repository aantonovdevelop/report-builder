export interface DataStorage<T> {
    fetch(): Promise<Array<T>>;
}

export {Product} from "./product.types.ts";
export {ProductPrice} from "./product.types.ts";
export {ProductCategory} from "./product.types.ts";