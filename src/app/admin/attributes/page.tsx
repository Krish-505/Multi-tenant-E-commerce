'use client';

import { useState } from 'react';
import { Plus, Tag, Layers, ChevronRight, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const DEMO_ATTRIBUTES = [
  { id: 1, name: 'RAM', slug: 'ram', dataType: 'number', unit: 'GB', group: 'Performance', isFilterable: true, isVariantable: false },
  { id: 2, name: 'Processor', slug: 'processor', dataType: 'text', unit: null, group: 'Performance', isFilterable: true, isVariantable: false },
  { id: 3, name: 'Storage', slug: 'storage', dataType: 'number', unit: 'GB', group: 'Performance', isFilterable: true, isVariantable: false },
  { id: 4, name: 'Color', slug: 'color', dataType: 'select', unit: null, group: 'Appearance', isFilterable: true, isVariantable: true },
  { id: 5, name: 'Size', slug: 'size', dataType: 'select', unit: null, group: 'Dimensions', isFilterable: true, isVariantable: true },
  { id: 6, name: 'Screen Size', slug: 'screen_size', dataType: 'number', unit: 'inches', group: 'Display', isFilterable: true, isVariantable: false },
  { id: 7, name: 'Weight', slug: 'weight', dataType: 'number', unit: 'kg', group: 'Dimensions', isFilterable: false, isVariantable: false },
];

const DATA_TYPE_COLORS: Record<string, string> = {
  text: 'bg-blue-50 text-blue-700 border-blue-100',
  number: 'bg-violet-50 text-violet-700 border-violet-100',
  boolean: 'bg-teal-50 text-teal-700 border-teal-100',
  select: 'bg-amber-50 text-amber-700 border-amber-100',
  multi_select: 'bg-orange-50 text-orange-700 border-orange-100',
};

export default function AttributesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attributes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schema registry — drives forms, validation, variants, and imports.
          </p>
        </div>
        <Button className="gap-2 shadow-sm">
          <Plus className="h-4 w-4" />
          New Attribute
        </Button>
      </div>

      {/* Governance Notice */}
      <Card className="border-amber-200 bg-amber-50/60">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Tag className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">Attribute Governance Rules</p>
              <p className="text-xs text-amber-700 mt-1">
                Once an attribute is used by a product, its <strong>slug</strong> and <strong>data type</strong> are immutable.
                Deletion is soft-delete only. Select options may be extended but not removed if in use.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base font-semibold">{DEMO_ATTRIBUTES.length} attributes</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Filterable</TableHead>
                <TableHead>Variantable</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DEMO_ATTRIBUTES.map((attr) => (
                <TableRow key={attr.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">{attr.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{attr.slug}</TableCell>
                  <TableCell>
                    <Badge className={DATA_TYPE_COLORS[attr.dataType] ?? 'bg-muted text-muted-foreground'}>
                      {attr.dataType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{attr.unit ?? '—'}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 text-sm">
                      <Layers className="h-3 w-3 text-muted-foreground" />
                      {attr.group}
                    </span>
                  </TableCell>
                  <TableCell>
                    {attr.isFilterable ? (
                      <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100">Yes</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {attr.isVariantable ? (
                      <Badge variant="secondary" className="bg-violet-50 text-violet-700 border-violet-100">Yes</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="gap-2">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive">
                          <Trash2 className="h-3.5 w-3.5" /> Soft Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
