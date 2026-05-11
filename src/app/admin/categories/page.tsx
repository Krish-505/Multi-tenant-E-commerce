'use client';

import { useState } from 'react';
import { ChevronRight, Layers, Plus, FolderTree, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Category {
  id: number;
  name: string;
  slug: string;
  status: string;
  attributeCount: number;
  children?: Category[];
}

const DEMO_CATEGORIES: Category[] = [
  {
    id: 1, name: 'Electronics', slug: 'electronics', status: 'active', attributeCount: 0,
    children: [
      { id: 2, name: 'Mobiles', slug: 'mobiles', status: 'active', attributeCount: 5 },
      { id: 3, name: 'Laptops', slug: 'laptops', status: 'active', attributeCount: 7 },
    ],
  },
  {
    id: 4, name: 'Fashion', slug: 'fashion', status: 'active', attributeCount: 0,
    children: [
      {
        id: 5, name: 'Men', slug: 'men', status: 'active', attributeCount: 0,
        children: [
          { id: 6, name: 'Shirts', slug: 'men-shirts', status: 'active', attributeCount: 4 },
        ],
      },
    ],
  },
  { id: 7, name: 'Groceries', slug: 'groceries', status: 'active', attributeCount: 3 },
];

function CategoryRow({ cat, depth = 0 }: { cat: Category; depth?: number }) {
  const [open, setOpen] = useState(depth === 0);
  const hasChildren = cat.children && cat.children.length > 0;

  return (
    <>
      <tr className="border-b border-border hover:bg-muted/30 transition-colors">
        <td className="py-3 px-4">
          <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 24}px` }}>
            {hasChildren ? (
              <button onClick={() => setOpen(!open)} className="text-muted-foreground hover:text-foreground transition-colors">
                <ChevronRight className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} />
              </button>
            ) : (
              <span className="w-4" />
            )}
            <Layers className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">{cat.name}</span>
          </div>
        </td>
        <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{cat.slug}</td>
        <td className="py-3 px-4">
          <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100">
            {cat.status}
          </Badge>
        </td>
        <td className="py-3 px-4">
          {cat.attributeCount > 0 ? (
            <Badge variant="outline">{cat.attributeCount} attributes</Badge>
          ) : (
            <span className="text-xs text-muted-foreground">No attributes mapped</span>
          )}
        </td>
        <td className="py-3 px-4 w-10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="gap-2">
                <Plus className="h-3.5 w-3.5" /> Add Subcategory
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 text-destructive">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </td>
      </tr>
      {open && hasChildren && cat.children!.map((child) => (
        <CategoryRow key={child.id} cat={child} depth={depth + 1} />
      ))}
    </>
  );
}

export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Hierarchical category tree — each category drives its own attribute schema.
          </p>
        </div>
        <Button className="gap-2 shadow-sm">
          <Plus className="h-4 w-4" />
          New Category
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-0 flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FolderTree className="h-4 w-4 text-muted-foreground" />
            Category Tree
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 px-4 text-xs font-medium text-muted-foreground">Category</th>
                <th className="py-2 px-4 text-xs font-medium text-muted-foreground">Slug</th>
                <th className="py-2 px-4 text-xs font-medium text-muted-foreground">Status</th>
                <th className="py-2 px-4 text-xs font-medium text-muted-foreground">Attribute Schema</th>
                <th className="py-2 px-4 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CATEGORIES.map((cat) => (
                <CategoryRow key={cat.id} cat={cat} />
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
