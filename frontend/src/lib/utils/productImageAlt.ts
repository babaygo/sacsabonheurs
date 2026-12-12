import { Product } from "@/types/Product";

export function productImageAlt(product: Pick<Product, "name" | "imageAlts">, index: number, fallback?: string): string {
    return product.imageAlts?.[index]?.trim() || fallback || `${product.name} ${index + 1}`;
}
