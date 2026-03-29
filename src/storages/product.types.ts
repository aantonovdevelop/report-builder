export type ProductCategory = string;
export type ProductPrice = number;

export type Product = {
    id: number;
    title: string;
    price: ProductPrice;
    description: string;
    category: ProductCategory;
    image: string;
}
