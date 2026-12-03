"use client";

import { useState, type DragEvent } from "react";
import { Loader2 } from "lucide-react";
import { AdminCard } from "@/shared/components/admin/ui/AdminCard";
import { Table, Td, Th, Tr } from "@/shared/components/admin/ui/Table";
import type { Product } from "@/features/products/types";
import { ProductIdentity } from "./ProductIdentity";
import { ProductPrice } from "./ProductPrice";
import { ProductRowActions } from "./ProductRowActions";
import { ReorderHandle } from "./ReorderHandle";
import { StockBadge, VisibilityBadge } from "./StockBadge";

interface ProductsTableProps {
  products: Product[];
  positions: Map<string, number>;
  pendingId: string | null;
  isReordering: boolean;
  onMove: (from: number, to: number) => void;
  onMoveCommit: (from: number, to: number) => void;
  onReorderEnd: () => void;
  onToggleVisibility: (product: Product) => void;
  onDelete: (id: string) => void;
}

export function ProductsTable({
  products,
  positions,
  pendingId,
  isReordering,
  onMove,
  onMoveCommit,
  onReorderEnd,
  onToggleVisibility,
  onDelete,
}: ProductsTableProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragOver = (event: DragEvent, index: number) => {
    if (draggedIndex === null) return;
    event.preventDefault();
    if (draggedIndex === index) return;
    onMove(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    onReorderEnd();
  };

  const handle = (product: Product, index: number) => (
    <ReorderHandle
      name={product.name}
      position={positions.get(product.id) ?? index + 1}
      isFirst={index === 0}
      isLast={index === products.length - 1}
      disabled={isReordering}
      onMoveUp={() => onMoveCommit(index, index - 1)}
      onMoveDown={() => onMoveCommit(index, index + 1)}
      onDragStart={() => setDraggedIndex(index)}
      onDragEnd={handleDragEnd}
    />
  );

  const rowClass = (index: number) => (draggedIndex === index ? "bg-[var(--som-primary-50)] opacity-60" : "");

  return (
    <AdminCard padded={false}>
      <div className="hidden md:block">
        <Table>
          <thead>
            <tr>
              <Th>
                <span className="inline-flex items-center gap-2">
                  Position
                  {isReordering && (
                    <Loader2 size={12} className="animate-spin" aria-label="Enregistrement de l'ordre…" />
                  )}
                </span>
              </Th>
              <Th>Produit</Th>
              <Th>Prix</Th>
              <Th>Stock</Th>
              <Th>Boutique</Th>
              <Th align="right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <Tr
                key={product.id}
                className={rowClass(index)}
                onDragOver={(event) => handleDragOver(event, index)}
                onDrop={(event) => event.preventDefault()}
              >
                <Td>{handle(product, index)}</Td>
                <Td>
                  <ProductIdentity product={product} />
                </Td>
                <Td>
                  <ProductPrice price={product.price} oldPrice={product.old_price} />
                </Td>
                <Td>
                  <StockBadge product={product} />
                </Td>
                <Td>
                  <span className="inline-flex items-center gap-2">
                    <VisibilityBadge active={product.is_active} />
                    {pendingId === product.id && (
                      <Loader2 size={14} className="animate-spin text-[var(--som-gray)]" aria-label="Mise à jour…" />
                    )}
                  </span>
                </Td>
                <Td align="right">
                  <ProductRowActions
                    product={product}
                    busy={pendingId === product.id}
                    onToggleVisibility={onToggleVisibility}
                    onDelete={onDelete}
                  />
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ul className="m-0 list-none p-0 md:hidden">
        {products.map((product, index) => (
          <li
            key={product.id}
            onDragOver={(event) => handleDragOver(event, index)}
            onDrop={(event) => event.preventDefault()}
            className={`border-b border-[var(--som-border)] p-4 last:border-b-0 ${rowClass(index)}`}
          >
            <div className="mb-3 flex items-center justify-between">
              {handle(product, index)}
              {isReordering && (
                <Loader2
                  size={14}
                  className="animate-spin text-[var(--som-gray)]"
                  aria-label="Enregistrement de l'ordre…"
                />
              )}
            </div>
            <ProductIdentity product={product} />
            <div className="mt-3 flex flex-wrap items-center gap-2 pl-[72px]">
              <ProductPrice price={product.price} oldPrice={product.old_price} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[72px]">
              <StockBadge product={product} />
              <VisibilityBadge active={product.is_active} />
            </div>
            <div className="mt-3">
              <ProductRowActions
                product={product}
                busy={pendingId === product.id}
                onToggleVisibility={onToggleVisibility}
                onDelete={onDelete}
              />
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
