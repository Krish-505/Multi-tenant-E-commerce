'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface DynamicAttributeField {
  slug: string;
  name: string;
  dataType: string;
  isRequired: boolean;
  options?: { label: string; value: string }[];
}

interface DynamicProductFormProps {
  attributes: DynamicAttributeField[];
  zodSchema: z.ZodObject<any>;
  onSubmit: (data: any) => void;
  defaultValues?: any;
}

export function DynamicProductForm({ attributes, zodSchema, onSubmit, defaultValues }: DynamicProductFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(zodSchema),
    defaultValues: defaultValues || {},
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {attributes.map((attr) => {
          const error = errors[attr.slug]?.message as string;

          return (
            <div key={attr.slug} className="flex flex-col gap-2">
              <label htmlFor={attr.slug} className="text-sm font-medium">
                {attr.name} {attr.isRequired && <span className="text-red-500">*</span>}
              </label>

              {attr.dataType === 'text' && (
                <Input id={attr.slug} {...register(attr.slug)} placeholder={`Enter ${attr.name}`} />
              )}

              {attr.dataType === 'number' && (
                <Input
                  id={attr.slug}
                  type="number"
                  {...register(attr.slug, { valueAsNumber: true })}
                  placeholder={`Enter ${attr.name}`}
                />
              )}

              {attr.dataType === 'boolean' && (
                <div className="flex items-center space-x-2 h-10">
                  <Checkbox
                    id={attr.slug}
                    onCheckedChange={(checked) => setValue(attr.slug, checked === true)}
                    defaultChecked={defaultValues?.[attr.slug] || false}
                  />
                  <label htmlFor={attr.slug} className="text-sm">
                    Yes
                  </label>
                </div>
              )}

              {attr.dataType === 'select' && attr.options && (
                <Select
                  onValueChange={(val) => setValue(attr.slug, val)}
                  defaultValue={defaultValues?.[attr.slug] || ''}
                >
                  <SelectTrigger id={attr.slug}>
                    <SelectValue placeholder={`Select ${attr.name}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {attr.options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
      >
        Save Attributes
      </button>
    </form>
  );
}
