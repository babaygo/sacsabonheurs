"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import toast from "react-hot-toast";
import { getBaseUrl } from "@/lib/utils/getBaseUrl";
import { Category } from "@/types/Category";
import { Trash } from "lucide-react";

async function deleteCategory(id: number) {
    try {
        const res = await fetch(
            `${getBaseUrl()}/api/admin/categories/${id}`,
            {
                method: "DELETE",
                credentials: "include",
                headers: { "Content-Type": "application/json" }
            }
        );

        if (!res.ok) {
            const { error } = await res.json();
            throw new Error(error || "Erreur inconnue");
        }
        return res.json();
    } catch (error: any) {
        toast.error(error.message);
    }
}

export function DeleteCategoryDialog({ category, onSuccess }: { category: Category, onSuccess: () => void }) {
    const [open, setOpen] = useState(false);
    const categoryId = category.id;
    const products = category.products ?? [];
    const deletedProducts = products.filter((p) => !p.categories?.some((cat) => cat.id !== categoryId));
    const detachedProducts = products.filter((p) => p.categories?.some((cat) => cat.id !== categoryId));

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => setOpen(true)} variant="destructive">
                    <Trash />
                    Supprimer
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Confirmer la suppression</DialogTitle>
                    <DialogDescription>
                        Êtes-vous sûr de vouloir supprimer cette catégorie ?
                    </DialogDescription>
                </DialogHeader>
                {products.length > 0 ? (
                    <div className="space-y-4">
                        <p>Cette catégorie sera définitivement supprimée.</p>
                        {deletedProducts.length > 0 && (
                            <div className="space-y-1">
                                <p className="font-semibold">
                                    {deletedProducts.length} produit(s) uniquement dans cette catégorie, supprimé(s) :
                                </p>
                                <ul className="list-disc list-inside text-sm text-muted-foreground">
                                    {deletedProducts.map((product) => (
                                        <li key={product.id}>{product.name}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {detachedProducts.length > 0 && (
                            <div className="space-y-1">
                                <p className="font-semibold">
                                    {detachedProducts.length} produit(s) conservé(s) dans leurs autres catégories :
                                </p>
                                <ul className="list-disc list-inside text-sm text-muted-foreground">
                                    {detachedProducts.map((product) => (
                                        <li key={product.id}>{product.name}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ) : (
                    <p>Cette catégorie sera définitivement supprimée.</p>
                )}

                <Button
                    className="w-full"
                    variant="destructive"
                    onClick={async () => {
                        const result = await deleteCategory(categoryId);
                        if (result) {
                            setOpen(false);
                            onSuccess();
                            toast.success("Catégorie supprimée avec succès !")
                        }
                    }}
                >
                    Supprimer
                </Button>
            </DialogContent>
        </Dialog>
    );
}
