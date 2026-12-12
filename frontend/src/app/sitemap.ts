import { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/utils/getBaseUrl";
import { Product } from "@/types/Product";
import { Article } from "@/types/Article";
import { Category } from "@/types/Category";
import { Collection } from "@/types/Collection";

export const revalidate = 3600;

const SITE_URL = process.env.NEXT_PUBLIC_URL_FRONT!;
const PAGE_SIZE = 100;
const MAX_PAGES = 50;
const RETRY_DELAYS_MS = [2000, 5000, 15000];

async function fetchJson<T>(path: string): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
        if (attempt > 0) {
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt - 1]));
        }
        try {
            const res = await fetch(`${getBaseUrl()}${path}`, { next: { revalidate } });
            if (res.ok) return (await res.json()) as T;
            lastError = new Error(`HTTP ${res.status}`);
        } catch (error) {
            lastError = error;
        }
    }
    throw new Error(`Sitemap : impossible de charger ${path}`, { cause: lastError });
}

async function getAllVisibleProducts(): Promise<Product[]> {
    const products: Product[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
        const params = new URLSearchParams({
            visibleOnly: "true",
            limit: String(PAGE_SIZE),
            skip: String(page * PAGE_SIZE),
        });
        const data = await fetchJson<{ products: Product[]; hasMore: boolean }>(`/api/products?${params}`);
        products.push(...data.products);
        if (!data.hasMore) break;
    }
    if (products.length === 0) {
        throw new Error("Sitemap : l'API ne renvoie aucun produit");
    }
    return products;
}

async function getAllArticles(): Promise<Article[]> {
    const articles: Article[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
        const params = new URLSearchParams({ page: String(page), limit: "50" });
        const { data, pagination } = await fetchJson<{ data: Article[]; pagination: { pages: number } }>(
            `/api/articles?${params}`
        );
        articles.push(...data);
        if (page >= pagination.pages) break;
    }
    return articles;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Pages statiques
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: SITE_URL,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${SITE_URL}/boutique`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${SITE_URL}/blog`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${SITE_URL}/collections`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.85,
        },
        {
            url: `${SITE_URL}/a-propos`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${SITE_URL}/contact`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.5,
        },
        {
            url: `${SITE_URL}/faq`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.5,
        },

    ];

    const [products, articles, categories, collections] = await Promise.all([
        getAllVisibleProducts(),
        getAllArticles(),
        fetchJson<Category[]>("/api/categories"),
        fetchJson<Collection[]>("/api/collections"),
    ]);

    const productPages: MetadataRoute.Sitemap = products.map((product) => ({
        url: `${SITE_URL}/products/${product.slug}`,
        lastModified: new Date(product.updatedAt),
        changeFrequency: "weekly",
        priority: 0.8,
    }));

    const articlePages: MetadataRoute.Sitemap = articles
        .filter((article) => article.published)
        .map((article) => ({
            url: `${SITE_URL}/blog/${article.slug}`,
            lastModified: new Date(article.updatedAt),
            changeFrequency: "monthly",
            priority: 0.6,
        }));

    const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
        url: `${SITE_URL}/category/${category.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
    }));

    const collectionPages: MetadataRoute.Sitemap = collections.map((collection) => ({
        url: `${SITE_URL}/collections/${collection.slug}`,
        lastModified: new Date(collection.updatedAt),
        changeFrequency: "weekly",
        priority: 0.85,
    }));

    return [...staticPages, ...categoryPages, ...collectionPages, ...productPages, ...articlePages];
}
