import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SHOP_SHORTCUTS } from "@/shared/config/navigation";
import { buildNavTree } from "./tree";
import type { NavCategory, NavCategoryNode } from "./types";

type ShopMenuProps = {
  open: boolean;
  categories: NavCategory[];
  isActive: (href: string) => boolean;
  onNavigate: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

const sectionLabel = "m-0 mb-5 text-[10px] uppercase tracking-[0.28em] text-[#9a9a9a]";

function CategoryBranch({
  node,
  isActive,
  onNavigate,
}: {
  node: NavCategoryNode;
  isActive: (href: string) => boolean;
  onNavigate: () => void;
}) {
  const href = `/catalogue/${node.slug}`;
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={isActive(href) ? "page" : undefined}
        className="inline-block text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--som-ink)] transition-colors hover:text-[var(--som-primary)]"
      >
        {node.name}
      </Link>
      {node.children.length > 0 && (
        <ul className="m-0 mt-3 flex list-none flex-col gap-2.5 border-l border-[#ececec] pl-3 p-0">
          {node.children.map((child) => {
            const childHref = `/catalogue/${child.slug}`;
            return (
              <li key={child.id}>
                <Link
                  href={childHref}
                  onClick={onNavigate}
                  aria-current={isActive(childHref) ? "page" : undefined}
                  className={`inline-block text-[13.5px] transition-[color,transform] duration-200 hover:translate-x-1 hover:text-[var(--som-ink)] motion-reduce:hover:translate-x-0 ${
                    isActive(childHref) ? "font-normal text-[var(--som-ink)]" : "font-light text-[#555]"
                  }`}
                >
                  {child.name}
                </Link>
                {child.children.length > 0 && (
                  <ul className="m-0 mt-1.5 flex list-none flex-col gap-1.5 pl-3 p-0">
                    {child.children.map((grand) => {
                      const grandHref = `/catalogue/${grand.slug}`;
                      return (
                        <li key={grand.id}>
                          <Link
                            href={grandHref}
                            onClick={onNavigate}
                            aria-current={isActive(grandHref) ? "page" : undefined}
                            className="inline-block text-[12.5px] font-light text-[#777] transition-colors hover:text-[var(--som-ink)]"
                          >
                            {grand.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export function ShopMenu({ open, categories, isActive, onNavigate, onMouseEnter, onMouseLeave }: ShopMenuProps) {
  const tree = buildNavTree(categories);
  const featured = categories.filter((category) => category.imageUrl).slice(0, 2);

  return (
    <>
      <div
        id="shop-panel"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        inert={!open}
        className={`absolute inset-x-0 top-full hidden border-t border-[#ececec] bg-white shadow-[0_18px_30px_-20px_rgba(0,0,0,0.18)] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none md:block ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <div className="py-10">
          <div className="container-som grid grid-cols-[180px_1fr_auto] gap-12 lg:gap-16">
            <div>
              <p className={sectionLabel}>La boutique</p>
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {SHOP_SHORTCUTS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className="group/item inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--som-ink)]"
                    >
                      {item.label}
                      <ArrowRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden
                        className="-translate-x-1 opacity-0 transition-all duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className={sectionLabel}>Catégories</p>
              <ul className="m-0 grid list-none grid-cols-2 gap-x-12 gap-y-8 p-0 lg:grid-cols-3">
                {tree.map((node) => (
                  <CategoryBranch key={node.id} node={node} isActive={isActive} onNavigate={onNavigate} />
                ))}
              </ul>
            </div>

            {featured.length > 0 && (
              <ul className="m-0 hidden list-none gap-4 p-0 lg:flex">
                {featured.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/catalogue/${category.slug}`}
                      onClick={onNavigate}
                      className="group/tile block w-[170px]"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--som-surface)]">
                        <Image
                          src={category.imageUrl!}
                          alt=""
                          fill
                          sizes="170px"
                          className="object-cover transition-transform duration-700 ease-out group-hover/tile:scale-[1.04] motion-reduce:transition-none"
                        />
                      </div>
                      <span className="mt-3 block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--som-ink)]">
                        {category.name}
                      </span>
                      <span className="mt-0.5 inline-block border-b border-[#bbb] text-[10px] uppercase tracking-[0.2em] text-[var(--som-gray)]">
                        Découvrir
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div
        aria-hidden
        onClick={onNavigate}
        className={`absolute inset-x-0 top-full -z-10 hidden h-screen bg-black/15 transition-opacity duration-200 md:block ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}
