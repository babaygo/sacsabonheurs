import { Request, Response } from 'express';
import { Product } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { uploadToR2, cfImageUrl, deleteImagesFromR2 } from '../lib/bucket.js';
import { sendBackInStockEmail } from '../lib/email.js';

const includeCategories = { categories: { orderBy: { id: 'asc' as const } } };

function toStringArray(raw: unknown): string[] {
    const values = Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw];
    return values.map((v) => String(v).trim());
}

function alignAlts(alts: string[], count: number): string[] {
    return Array.from({ length: count }, (_, i) => alts[i] ?? '');
}

function parseCategoryIds(raw: unknown): number[] {
    const values = Array.isArray(raw) ? raw : raw === undefined || raw === null || raw === '' ? [] : [raw];
    return [...new Set(values.flatMap((v) => String(v).split(',')).map((v) => parseInt(v, 10)).filter((v) => !isNaN(v)))];
}

/**
 * Prévient par email les visiteurs inscrits à l'alerte de retour d'un produit,
 * puis marque ces alertes comme notifiées. Les erreurs d'envoi n'interrompent
 * jamais le flux appelant (enregistrement admin).
 */
async function notifyRestockSubscribers(product: Product) {
    try {
        const alerts = await prisma.restockAlert.findMany({
            where: { productId: product.id, notified: false },
        });
        if (alerts.length === 0) return;

        await Promise.allSettled(alerts.map((a) => sendBackInStockEmail(a.email, product)));

        await prisma.restockAlert.updateMany({
            where: { id: { in: alerts.map((a) => a.id) } },
            data: { notified: true },
        });
    } catch (error) {
        console.error('Erreur notification retour de stock :', error);
    }
}

export async function getProducts(req: Request, res: Response) {
    try {
        const user = await (await import('../lib/utils.js')).getUser(req.headers);
        const isAdmin = user?.role === 'admin';
        const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 24;
        const skip = req.query.skip ? parseInt(req.query.skip as string, 10) : 0;
        const visibleOnly = req.query.visibleOnly === 'true';
        const categorySlug = req.query.category as string | undefined;

        const baseWhere = isAdmin && !visibleOnly ? {} : { hidden: false };
        const where = categorySlug && categorySlug !== 'all'
            ? { ...baseWhere, categories: { some: { slug: categorySlug } } }
            : baseWhere;

        const products = await prisma.product.findMany({
            where,
            include: includeCategories,
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });

        const totalCount = await prisma.product.count({ where });
        const hasMore = skip + limit < totalCount;

        res.json({ products, hasMore });
    } catch (error) {
        console.error('Erreur récupération produits :', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function getAdminProductById(req: Request, res: Response) {
    const id = Number(req.params.id);

    try {
        const product = await prisma.product.findUnique({ where: { id }, include: includeCategories });
        if (!product) return res.status(404).json({ error: 'Produit introuvable' });
        res.json(product);
    } catch (error) {
        console.error('Erreur récupération produit :', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function getProductBySlug(req: Request, res: Response) {
    const { slug } = req.params;
    try {
        const product = await prisma.product.findUnique({ where: { slug }, include: includeCategories });
        if (!product) return res.status(404).json({ error: 'Produit non trouvé' });
        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function getProductsByCategory(req: Request, res: Response) {
    const categoryIds = parseCategoryIds(req.params.categoryId);
    if (categoryIds.length === 0) return res.status(400).json({ error: 'Catégorie invalide' });
    try {
        const products = await prisma.product.findMany({ where: { categories: { some: { id: { in: categoryIds } } } }, include: includeCategories });
        if (!products) return res.status(404).json({ error: 'Produits non trouvés' });
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function createProduct(req: Request, res: Response) {
    try {
        const {
            name, slug, description, metaDescription, price,
            stock, weight, height, lenght, width, hidden, unavailable, color, material,
            collectionId,
        } = req.body;

        const categoryIds = parseCategoryIds(req.body.categoryIds);
        if (categoryIds.length === 0) return res.status(400).json({ error: 'Au moins une catégorie est requise' });

        const existingSlug = await prisma.product.findUnique({ where: { slug } });
        if (existingSlug) return res.status(400).json({ error: 'Ce slug existe déjà' });

        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
            return res.status(400).json({ error: 'Aucune image reçue.' });
        }

        const urls = await Promise.all(files.map(file => uploadToR2(file)));
        const cfUrls = urls.map(url => cfImageUrl(url));

        const product = await prisma.product.create({
            data: {
                name,
                slug,
                description,
                metaDescription: metaDescription?.trim() || null,
                price: parseFloat(price),
                stock: parseInt(stock),
                weight: parseFloat(weight),
                height: parseFloat(height),
                lenght: parseFloat(lenght),
                width: parseFloat(width),
                categories: { connect: categoryIds.map((id) => ({ id })) },
                images: cfUrls,
                imageAlts: alignAlts(toStringArray(req.body.imageAlts), cfUrls.length),
                hidden: hidden === 'true',
                unavailable: unavailable === 'true',
                color,
                material,
                collectionId: collectionId && collectionId !== 'null' && collectionId !== '' ? parseInt(collectionId) : null,
                isOnSale: false,
                salePrice: null,
                salePercentage: null
            },
        });

        res.json(product);
    } catch (error: any) {
        console.error('Erreur création produit :', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Ce slug existe déjà' });
        }
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function updateProduct(req: Request, res: Response) {
    const { id } = req.params;
    const {
        name, slug, description, metaDescription, price, stock,
        weight, height, lenght, width, hidden, unavailable, color, material,
        isOnSale, salePrice, salePercentage, collectionId,
    } = req.body;

    const categoryIds = parseCategoryIds(req.body.categoryIds);
    if (categoryIds.length === 0) return res.status(400).json({ error: 'Au moins une catégorie est requise' });

    try {
        const previous = await prisma.product.findUnique({ where: { id: parseInt(id) } });
        if (!previous) return res.status(404).json({ error: 'Produit introuvable' });

        const existingSlug = await prisma.product.findUnique({ where: { slug } });
        if (existingSlug && existingSlug.id !== parseInt(id)) {
            return res.status(400).json({ error: 'Ce slug existe déjà' });
        }

        if (req.body.removedImages) {
            Array.isArray(req.body.removedImages)
                ? await deleteImagesFromR2(req.body.removedImages)
                : await deleteImagesFromR2([req.body.removedImages]);
        }

        const keptImages = req.body.keptImages
            ? Array.isArray(req.body.keptImages)
                ? req.body.keptImages
                : [req.body.keptImages]
            : [];

        const uploaded = req.files && Array.isArray(req.files)
            ? await Promise.all((req.files as Express.Multer.File[]).map(file => uploadToR2(file)))
            : [];

        const cfUploaded = uploaded.map(url => cfImageUrl(url));
        const cfKept = keptImages.map((url: string) => cfImageUrl(url));

        const finalImages = [...cfKept, ...cfUploaded].slice(0, 7);
        const finalAlts = [
            ...alignAlts(toStringArray(req.body.keptImageAlts), cfKept.length),
            ...alignAlts(toStringArray(req.body.imageAlts), cfUploaded.length),
        ].slice(0, 7);

        const product = await prisma.product.update({
            where: { id: parseInt(id) },
            data: {
                name,
                slug,
                description,
                metaDescription: metaDescription?.trim() || null,
                price: parseFloat(price),
                stock: parseInt(stock),
                weight: parseFloat(weight),
                height: parseFloat(height),
                lenght: parseFloat(lenght),
                width: parseFloat(width),
                categories: { set: categoryIds.map((id) => ({ id })) },
                images: finalImages,
                imageAlts: finalAlts,
                hidden: hidden === 'true' ? true : false,
                unavailable: unavailable === 'true' ? true : false,
                color,
                material,
                isOnSale: isOnSale === 'true',
                salePrice: salePrice ? parseFloat(salePrice) : null,
                salePercentage: salePercentage ? parseFloat(salePercentage) : null,
                collectionId: collectionId && collectionId !== 'null' && collectionId !== '' ? parseInt(collectionId) : null,
            },
            include: includeCategories,
        });

        // Le produit redevient achetable après avoir été « indisponible »
        // (ex. pièce revenue d'une exposition physique) : on prévient les inscrits.
        const becameAvailable =
            previous.unavailable && !product.unavailable && product.stock > 0;
        if (becameAvailable) {
            await notifyRestockSubscribers(product);
        }

        res.json({ success: true, product });
    } catch (error: any) {
        console.error('Erreur mise à jour produit :', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Ce slug existe déjà' });
        }
        res.status(500).json({ error: 'Erreur serveur' });
    }
}

export async function deleteProduct(req: Request, res: Response) {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'ID invalide' });

    try {
        const product = await prisma.product.findUnique({ where: { id } });
        if (!product) return res.status(404).json({ error: 'Produit introuvable' });

        await deleteImagesFromR2(product.images);
        await prisma.product.delete({ where: { id } });

        res.json({ message: 'Produit supprimé avec succès' });
    } catch (error) {
        console.error('Erreur suppression produit :', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
}
