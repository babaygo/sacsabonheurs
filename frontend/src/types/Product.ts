import { Category } from "./Category";
import { OrderItem } from "./OrderItem";

export interface Product {
    id: number;
    name: string;
    slug: string;
    description: string;
    metaDescription?: string | null;
    price: number;
    isOnSale: boolean;
    salePrice: number | null;
    salePercentage: number | null;
    stock: number;
    weight: number;
    height: number;
    lenght: number;
    width: number;
    images: string[];
    imageAlts?: string[];
    categories: Category[];
    orderItems: OrderItem[];
    createdAt: Date;
    updatedAt: Date;
    hidden: boolean;
    unavailable: boolean;
    color: string;
    material: string;
    collectionId?: number | null;
}
