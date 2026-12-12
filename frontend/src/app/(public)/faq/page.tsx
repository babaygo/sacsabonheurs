import BreadCrumb from "@/components/shared/BreadCrumb";
import Link from "next/link";
import { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { DEFAULT_OPEN_GRAPH } from "@/lib/seo/seo";

export const metadata: Metadata = {
    title: "FAQ - Sacs à Bonheurs",
    description: "Questions fréquentes sur les sacs artisanaux Sacs à Bonheurs : disponibilité, commandes, livraison et entretien.",
    alternates: { canonical: "/faq" },
    openGraph: {
        ...DEFAULT_OPEN_GRAPH,
        url: "/faq",
        title: "FAQ - Sacs à Bonheurs",
        description: "Questions fréquentes sur les sacs artisanaux Sacs à Bonheurs : disponibilité, commandes, livraison et entretien.",
    },
};

type FaqSection = {
    id: string;
    title: string;
    inStructuredData: boolean;
    items: Array<{ id: string; q: string; a: string }>;
};

const faqSections: FaqSection[] = [
    {
        id: "disponibilite",
        title: "Disponibilité",
        inStructuredData: true,
        items: [
            {
                id: "nouveaux-articles",
                q: "Quand est-ce que les nouveaux articles sortent ?",
                a: "Nous publions régulièrement de nouveaux articles, restez attentif aux annonces sur Instagram.",
            },
            {
                id: "rupture-stock",
                q: "Les articles en rupture de stock vont-ils revenir ?",
                a: "Chaque sac est une pièce unique, cousue en un seul exemplaire. Une pièce affichée « Indisponible » est le plus souvent présentée sur un marché de créateurs : si elle n'y trouve pas preneur, elle revient en ligne. Cliquez sur « Me prévenir » depuis sa fiche pour recevoir un e-mail dès son retour, et découvrez en attendant les pièces similaires disponibles.",
            },
        ],
    },
    {
        id: "produits",
        title: "Produits",
        inStructuredData: true,
        items: [
            {
                id: "defectueux",
                q: "Que faire si mon article est défectueux ?",
                a: "Contactez notre service client avec des photos du défaut.",
            },
            {
                id: "entretien",
                q: "Comment entretenir mes articles ?",
                a: "Consultez les instructions d'entretien fournies dans la description de chaque produit.",
            },
            {
                id: "infos-article",
                q: "Puis-je avoir plus d'informations sur un article ?",
                a: "Oui, chaque fiche produit contient des détails complets, dans la description.",
            },
        ],
    },
    {
        id: "livraison",
        title: "Livraison",
        inStructuredData: true,
        items: [
            {
                id: "zone-livraison",
                q: "Livrez-vous à l'international ?",
                a: "Les livraisons sont actuellement disponibles uniquement en France métropolitaine.",
            },
            {
                id: "prix-livraison",
                q: "La livraison est-elle gratuite ?",
                a: "La livraison est gratuite à partir de 85€ d'achats.",
            },
            {
                id: "delais-livraison",
                q: "Quels sont les délais de livraison ?",
                a: "Le service de livraison Mondial Relay prévoit une livraison en 3 à 5 jours ouvrés.",
            },
        ],
    },
    {
        id: "commande",
        title: "Commande",
        inStructuredData: false,
        items: [
            {
                id: "commande-modifier-annuler",
                q: "Puis-je modifier ou annuler ma commande ?",
                a: "Le service de livraison Mondial Relay, prévois une livraison entre 3 à 5 jours ouvrés.",
            },
            {
                id: "commande-email-confirmation",
                q: "Je n'ai pas reçu d'email de confirmation, que faire ?",
                a: "Le service de livraison Mondial Relay, prévois une livraison entre 3 à 5 jours ouvrés.",
            },
            {
                id: "commande-colis-livre",
                q: "Mon colis est indiqué comme livré mais je n'ai rien reçu, que faire ?",
                a: "Le service de livraison Mondial Relay, prévois une livraison entre 3 à 5 jours ouvrés.",
            },
        ],
    },
    {
        id: "retour",
        title: "Retour et échange",
        inStructuredData: true,
        items: [
            {
                id: "retour-0",
                q: "Puis-je retourner un article ?",
                a: "Oui. Conformément à l'article L221-18 du Code de la consommation, vous disposez d'un délai de 14 jours à compter de la réception de votre commande pour exercer votre droit de rétractation, sans avoir à justifier votre décision. Contactez-nous via le formulaire de contact ou à sacsabonheurs@gmail.com pour initier le retour.",
            },
            {
                id: "retour-1",
                q: "Quelles sont les conditions de retour ?",
                a: "Le produit doit être retourné en parfait état, sans avoir été utilisé, dans les 14 jours suivant l'envoi de votre formulaire de rétractation. Tout article retourné en mauvais état ou ayant été utilisé ne pourra pas être remboursé.",
            },
            {
                id: "retour-2",
                q: "Les frais de retour sont-ils à ma charge ?",
                a: "Oui, les frais de retour sont à votre charge.",
            },
            {
                id: "retour-3",
                q: "Quand vais-je être remboursé ?",
                a: "Le remboursement est effectué dans les 14 jours suivant la réception de votre notification de rétractation, par le même moyen de paiement que celui utilisé lors de l'achat. Le remboursement inclut la totalité des sommes versées, frais de livraison compris.",
            },
        ],
    },
    {
        id: "paiement",
        title: "Paiement",
        inStructuredData: true,
        items: [
            {
                id: "moyens-paiement",
                q: "Quels moyens de paiement acceptez-vous ?",
                a: "Nous acceptons les paiements avec Visa, MasterCard, Apple Pay, Google Pay et Link. Les paiements sont gérés avec Stripe, nous ne collectons aucune donnée bancaire.",
            },
        ],
    },
];

export default function FAQPage() {
    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqSections
            .filter((section) => section.inStructuredData)
            .flatMap((section) => section.items)
            .map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
    };
    return (
        <div className="min-h-screen pt-4">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            <BreadCrumb
                items={[
                    { label: "Accueil", href: "/" },
                    { label: "FAQ" },
                ]}
            />
            <h1 className="mb-6">FAQ</h1>
            <div className="space-y-8">
                {faqSections.map((section) => (
                    <section key={section.id}>
                        <h2 className="text-xl font-bold mb-2">{section.title}</h2>
                        <div className="w-full">
                            {section.items.map((item) => (
                                <details key={item.id} id={item.id} name={section.id} className="group border-b">
                                    <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-left font-montserrat text-base font-medium hover:underline [&::-webkit-details-marker]:hidden">
                                        {item.q}
                                        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                                    </summary>
                                    <p className="pb-4 text-sm">{item.a}</p>
                                </details>
                            ))}
                        </div>
                    </section>
                ))}

                <section className="flex flex-col md:flex-row text-center items-center gap-8 md:gap-6 mt-10">
                    <div>
                        <h2 className="text-xl font-bold">Retours</h2>
                        <p className="text-sm">
                            Retours sous 14 jours pour recevoir un remboursement complet ou un échange.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Livraison en France métropolitaine</h2>
                        <p className="text-sm">
                            Expédition uniquement en France métropolitaine, tarifs disponibles lors du passage en caisse.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Support</h2>
                        <p className="text-sm">
                            Rendez-vous sur la page contact ou écrivez-nous à l&apos;adresse{" "}
                            <Link href="mailto:contact@sacsabonheurs.fr" className="text-primary underline">
                                contact@sacsabonheurs.fr
                            </Link>{" "}
                            pour toute assistance.
                        </p>
                    </div>
                </section>
            </div>
        </div>
    );
}
