"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/features/products/components/ProductCard";
import { EmptyResults } from "@/shared/components/listing/EmptyResults";
import { CheckOption, FilterGroup, OptionButton } from "@/shared/components/listing/FilterControls";
import { FilterDrawer } from "@/shared/components/listing/FilterDrawer";
import { FilterSidebar } from "@/shared/components/listing/FilterSidebar";
import { MobileFilterBar } from "@/shared/components/listing/MobileFilterBar";
import { ShopTopBar } from "@/shared/components/listing/ShopTopBar";
import type { FilterChip } from "@/shared/components/listing/types";
import { PRICE_RANGES, SORT_OPTIONS } from "../constants";
import type { CatalogueCategory, CatalogueCategoryNode, SortOption } from "../types";
import {
  buildCategoryTree,
  categoryTrail,
  paginationRange,
  pruneEmpty,
  subtreeCounts,
  totalPages,
  type CatalogueParams,
} from "../utils";
import type { ProductSummary, ShopProduct } from "@/features/products/types";

interface CatalogueViewProps {
  categories: CatalogueCategory[];
  categoryCounts: Record<string, number>;
  totalActive: number;
  products: ShopProduct[];
  total: number;
  page: number;
  pageSize: number;
  params: CatalogueParams;
  activeCategory: string | null;
  title: string;
  recommendations: ProductSummary[];
}

function flattenNodes(nodes: CatalogueCategoryNode[]): CatalogueCategoryNode[] {
  return nodes.flatMap((node) => [node, ...flattenNodes(node.children)]);
}

export function CatalogueView({
  categories,
  categoryCounts,
  totalActive,
  products,
  total,
  page,
  pageSize,
  params,
  activeCategory,
  title,
  recommendations,
}: CatalogueViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const categoryNodes = useMemo(() => {
    const tree = buildCategoryTree(categories);
    const totals = subtreeCounts(tree, categoryCounts);
    return flattenNodes(pruneEmpty(tree, totals));
  }, [categories, categoryCounts]);
  const totals = useMemo(
    () => subtreeCounts(buildCategoryTree(categories), categoryCounts),
    [categories, categoryCounts]
  );

  const queryString = useCallback(
    (overrides: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(overrides)) {
        if (value === null) next.delete(key);
        else next.set(key, value);
      }
      next.delete("page");
      const qs = next.toString();
      return qs ? `?${qs}` : "";
    },
    [searchParams]
  );

  const pageHref = useCallback(
    (target: number) => {
      const next = new URLSearchParams(searchParams.toString());
      if (target <= 1) next.delete("page");
      else next.set("page", String(target));
      const qs = next.toString();
      return `${pathname}${qs ? `?${qs}` : ""}`;
    },
    [pathname, searchParams]
  );

  const categoryHref = (slug: string | null) => {
    const base = slug ? `/catalogue/${slug}` : "/catalogue";
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    const qs = next.toString();
    return `${base}${qs ? `?${qs}` : ""}`;
  };

  const go = (overrides: Record<string, string | null>) => {
    router.push(`${pathname}${queryString(overrides)}`, { scroll: false });
  };

  const pages = totalPages(total, pageSize);
  const categoryLabel = categories.find((c) => c.slug === activeCategory)?.name;
  const priceLabel = PRICE_RANGES.find((r) => r.key === params.price)?.label;
  const filterCount = [activeCategory, params.price, params.inStock, params.onSale].filter(Boolean).length;

  const chips = [
    categoryLabel && { key: "category", label: categoryLabel, onRemove: () => router.push(categoryHref(null)) },
    priceLabel && { key: "price", label: priceLabel, onRemove: () => go({ prix: null }) },
    params.inStock && { key: "stock", label: "En stock", onRemove: () => go({ stock: null }) },
    params.onSale && { key: "promo", label: "En promotion", onRemove: () => go({ promo: null }) },
  ].filter(Boolean) as FilterChip[];

  const breadcrumb = useMemo(() => {
    const rootLabel = title === "La boutique" ? "Boutique" : title;
    if (!activeCategory) return [{ label: rootLabel }];
    const ancestors = categoryTrail(categories, activeCategory).map((node) => ({
      label: node.name,
      href: `/catalogue/${node.slug}`,
    }));
    return ancestors.length > 0 ? [{ label: "Boutique", href: "/catalogue" }, ...ancestors] : [{ label: rootLabel }];
  }, [activeCategory, categories, title]);

  const clearAll = () => router.push(params.query ? `${pathname}?q=${encodeURIComponent(params.query)}` : pathname);
  const clearSearch = () => go({ q: null });

  const controls = (
    <>
      <FilterGroup title="Catégorie">
        <OptionButton
          active={activeCategory === null}
          onClick={() => router.push(categoryHref(null))}
          count={totalActive}
        >
          Tout
        </OptionButton>
        {categoryNodes.map((node) => (
          <div key={node.id} style={{ paddingLeft: node.depth * 14 }}>
            <OptionButton
              active={activeCategory === node.slug}
              onClick={() => router.push(categoryHref(node.slug))}
              count={totals[node.slug]}
            >
              {node.name}
            </OptionButton>
          </div>
        ))}
      </FilterGroup>

      <FilterGroup title="Prix">
        <OptionButton active={params.price === null} onClick={() => go({ prix: null })}>
          Tous les prix
        </OptionButton>
        {PRICE_RANGES.map((range) => (
          <OptionButton key={range.key} active={params.price === range.key} onClick={() => go({ prix: range.key })}>
            {range.label}
          </OptionButton>
        ))}
      </FilterGroup>

      <FilterGroup title="Disponibilité">
        <CheckOption label="En stock" checked={params.inStock} onChange={(v) => go({ stock: v ? "1" : null })} />
        <CheckOption label="En promotion" checked={params.onSale} onChange={(v) => go({ promo: v ? "1" : null })} />
      </FilterGroup>
    </>
  );

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8 lg:px-12">
        <ShopTopBar
          trail={breadcrumb}
          title={title}
          count={total}
          sortValue={params.sort}
          sortOptions={SORT_OPTIONS}
          onSortChange={(value: SortOption) => go({ tri: value === "newest" ? null : value })}
        />

        <div className="grid gap-10 pb-20 pt-6 md:pb-28 lg:grid-cols-[220px_1fr] lg:gap-14 lg:pt-10">
          <FilterSidebar canClear={filterCount > 0} onClear={clearAll}>
            {controls}
          </FilterSidebar>

          <div className="min-w-0">
            <MobileFilterBar count={filterCount} chips={chips} onOpen={() => setIsFilterOpen(true)} />

            {params.query && (
              <p className="m-0 mb-6 flex flex-wrap items-center gap-x-3 text-[14px] text-[var(--som-ink)]">
                Résultats pour « {params.query} »
                <button type="button" onClick={clearSearch} className="btn-link min-h-0 text-[11px]">
                  Effacer la recherche
                </button>
              </p>
            )}

            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:gap-y-14">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>

                {pages > 1 && (
                  <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-1.5">
                    {page > 1 && (
                      <Link
                        href={pageHref(page - 1)}
                        aria-label="Page précédente"
                        className="flex h-10 w-10 items-center justify-center border border-[var(--som-border)] text-[var(--som-ink)] transition-colors hover:border-[var(--som-ink)]"
                      >
                        <ChevronLeft size={16} strokeWidth={1.5} />
                      </Link>
                    )}
                    {paginationRange(page, pages).map((item, index) =>
                      item === "ellipsis" ? (
                        <span key={`e${index}`} className="px-2 text-[13px] text-[var(--som-gray)]">
                          …
                        </span>
                      ) : (
                        <Link
                          key={item}
                          href={pageHref(item)}
                          aria-current={item === page ? "page" : undefined}
                          className={`flex h-10 min-w-10 items-center justify-center px-2 text-[13px] tabular-nums transition-colors ${
                            item === page
                              ? "bg-[var(--som-ink)] text-white"
                              : "border border-[var(--som-border)] text-[var(--som-ink)] hover:border-[var(--som-ink)]"
                          }`}
                        >
                          {item}
                        </Link>
                      )
                    )}
                    {page < pages && (
                      <Link
                        href={pageHref(page + 1)}
                        aria-label="Page suivante"
                        className="flex h-10 w-10 items-center justify-center border border-[var(--som-border)] text-[var(--som-ink)] transition-colors hover:border-[var(--som-ink)]"
                      >
                        <ChevronRight size={16} strokeWidth={1.5} />
                      </Link>
                    )}
                  </nav>
                )}
              </>
            ) : (
              <EmptyResults
                activeLabels={[...(params.query ? [`« ${params.query} »`] : []), ...chips.map((c) => c.label)]}
                suggestions={[]}
                clearLabel="Voir toute la boutique"
                onClearAll={() => router.push("/catalogue")}
                recommendations={
                  recommendations.length > 0 ? (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6">
                      {recommendations.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  ) : undefined
                }
              />
            )}
          </div>
        </div>
      </div>

      <FilterDrawer open={isFilterOpen} onClose={() => setIsFilterOpen(false)} resultCount={total} onClear={clearAll}>
        {controls}
      </FilterDrawer>
    </div>
  );
}
