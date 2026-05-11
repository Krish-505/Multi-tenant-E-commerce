'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function NewProductClient({ categories }: { categories: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Standard Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id?.toString() || '');
  
  // Dynamic JSON Attributes Builder!
  const [dynamicAttrs, setDynamicAttrs] = useState([{ key: '', value: '' }]);

  const handleAddAttribute = () => {
    setDynamicAttrs([...dynamicAttrs, { key: '', value: '' }]);
  };

  const handleRemoveAttribute = (index: number) => {
    setDynamicAttrs(dynamicAttrs.filter((_, i) => i !== index));
  };

  const handleAttributeChange = (index: number, field: 'key' | 'value', val: string) => {
    const newAttrs = [...dynamicAttrs];
    newAttrs[index][field] = val;
    setDynamicAttrs(newAttrs);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Convert the array of {key, value} pairs into a standard JSON object
    const attributesJson: Record<string, string> = {};
    dynamicAttrs.forEach(attr => {
      if (attr.key.trim() && attr.value.trim()) {
        attributesJson[attr.key.trim()] = attr.value.trim();
      }
    });

    const payload = {
      name,
      sku,
      price: Number(price),
      categoryId: Number(categoryId),
      attributesJson
    };

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save product');
      }
      
      router.push('/admin/products');
      router.refresh();
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <p className="text-muted-foreground">Create a product with dynamic specifications.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Product Name</Label>
                <Input required value={name} onChange={e => setName(e.target.value)} placeholder="iPhone 16 Pro" />
              </div>
              <div className="space-y-2">
                <Label>SKU</Label>
                <Input required value={sku} onChange={e => setSku(e.target.value)} placeholder="IPH-16-PRO" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price (₹)</Label>
                <Input type="number" required value={price} onChange={e => setPrice(e.target.value)} placeholder="129999" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* The Dynamic Attributes Builder */}
        <Card className="border-primary/20 shadow-sm">
          <CardHeader>
            <CardTitle className="text-primary">Dynamic Specifications (JSON)</CardTitle>
            <CardDescription>Add custom key-value pairs that are unique to this product type (e.g. Memory, Color, Material).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dynamicAttrs.map((attr, index) => (
              <div key={index} className="flex items-center gap-3">
                <Input 
                  placeholder="e.g., RAM" 
                  value={attr.key} 
                  onChange={(e) => handleAttributeChange(index, 'key', e.target.value)}
                  className="flex-1"
                />
                <span className="text-muted-foreground font-mono">:</span>
                <Input 
                  placeholder="e.g., 8GB" 
                  value={attr.value} 
                  onChange={(e) => handleAttributeChange(index, 'value', e.target.value)}
                  className="flex-1"
                />
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => handleRemoveAttribute(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            
            <Button type="button" variant="outline" size="sm" onClick={handleAddAttribute} className="gap-2 w-full mt-2 border-dashed">
              <Plus className="h-4 w-4" /> Add Custom Specification
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading} className="gap-2">
            <Save className="h-4 w-4" />
            {loading ? 'Saving...' : 'Save Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
