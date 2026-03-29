
import {DataStorage, Product} from "../../src/storages";

export class ProductDataStorageMock implements DataStorage<Product> {
    public async fetch(): Promise<Array<Product>> {
        return [{
            id: 1,
            title: "Product 1",
            price: 10,
            description: "Product 1 description",
            category: "Category 1",
            image: "https://example.com/product1.jpg"
        }, {
            id: 2,
            title: "Product 2",
            price: 20,
            description: "Product 2 description",
            category: "Category 1",
            image: "https://example.com/product2.jpg"
        }, {
            id: 3,
            title: "Product 3",
            price: 30,
            description: "Product 3 description",
            category: "Category 2",
            image: "https://example.com/product3.jpg"
        }, {
            id: 4,
            title: "Product 4",
            price: 40,
            description: "Product 4 description",
            category: "Category 2",
            image: "https://example.com/product4.jpg"
        }
        ];
    }

}
