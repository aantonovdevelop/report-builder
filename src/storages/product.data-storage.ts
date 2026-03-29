import {DataStorage, Product} from "./index.ts";

export class ProductDataStorage implements DataStorage<Product> {
    public async fetch(): Promise<Array<Product>> {
        const response = await fetch("https://fakestoreapi.com/products").catch(error => {
            console.error("Error fetching products:", error);
        });

        if (!response?.ok) {
            throw new Error("Failed to fetch products");
        }

        // Better types checking, f.e. typebox
        return await response.json() as Array<Product>;
    }
}
