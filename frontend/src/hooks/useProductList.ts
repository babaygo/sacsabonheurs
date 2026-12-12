import { useEffect, useMemo, useRef, useState } from "react";
import { Product } from "@/types/Product";
import { SortOption } from "@/lib/constants/SortOptions";
import { getBaseUrl } from "@/lib/utils/getBaseUrl";

const PAGE_SIZE = 24;

interface UseProductListOptions {
    initialProducts: Product[];
    categorySlug?: string | null;
    selectedCollection: string | null;
    sortOption: SortOption | null;
    hideOutOfStock?: boolean;
}

async function fetchProductPage(page: number, category?: string | null) {
    const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        visibleOnly: "true",
    });
    if (page > 0) params.append("skip", String(page * PAGE_SIZE));
    if (category && category !== "all") params.append("category", category);

    const res = await fetch(`${getBaseUrl()}/api/products?${params.toString()}`, {
        cache: "no-store",
        credentials: "include",
    });
    if (!res.ok) throw new Error(`Erreur ${res.status}`);

    const data = await res.json();
    return {
        products: (data.products ?? []) as Product[],
        hasMore: Boolean(data.hasMore),
    };
}

export function useProductList({
    initialProducts,
    categorySlug,
    selectedCollection,
    sortOption,
    hideOutOfStock = false,
}: UseProductListOptions) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [hasMore, setHasMore] = useState(initialProducts.length >= PAGE_SIZE);
    const [page, setPage] = useState(0);
    const latestRequest = useRef(0);

    useEffect(() => {
        setPage(0);
    }, [categorySlug]);

    useEffect(() => {
        const requestId = ++latestRequest.current;

        fetchProductPage(page, categorySlug)
            .then((result) => {
                if (requestId !== latestRequest.current) return;
                setHasMore(result.hasMore);
                setProducts((prev) => {
                    if (page === 0) return result.products;
                    const seen = new Set(prev.map((p) => p.id));
                    return [...prev, ...result.products.filter((p) => !seen.has(p.id))];
                });
            })
            .catch(() => {});
    }, [categorySlug, page]);

    const sorted = useMemo(() => {
        let result = products;

        if (selectedCollection && selectedCollection !== "all") {
            const colId = parseInt(selectedCollection);
            result = result.filter((p) => p.collectionId === colId);
        }

        if (hideOutOfStock) {
            result = result.filter((p) => p.stock > 0);
        }

        if (!sortOption) return result;

        return [...result].sort((a, b) => {
            switch (sortOption) {
                case "price-asc": return a.price - b.price;
                case "price-desc": return b.price - a.price;
                case "name-asc": return a.name.localeCompare(b.name);
                case "name-desc": return b.name.localeCompare(a.name);
                case "date-asc": return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case "date-desc": return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                default: return 0;
            }
        });
    }, [products, selectedCollection, sortOption, hideOutOfStock]);

    return { sorted, products, page, setPage, hasMore };
}
