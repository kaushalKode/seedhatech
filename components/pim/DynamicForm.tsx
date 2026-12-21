'use html';
'use client';

import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/utils/cn';
import ImageUpload from '../ui/ImageUpload';

// Fields definition interface matching CategorySchema
export interface ISchemaField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'dropdown' | 'checkbox' | 'radio' | 'switch' | 'date' | 'image' | 'file' | 'multiselect' | 'tags';
  placeholder?: string;
  required: boolean;
  options?: string[];
  defaultValue?: any;
  displayOrder: number;
  helpText?: string;
  isConditional?: boolean;
  conditions?: {
    dependsOn: string;
    operator: 'equals' | 'not_equals' | 'contains';
    value: any;
  }[];
  groupName?: string;
}

interface DynamicFormProps {
  fields: ISchemaField[];
  onSubmit: (data: any) => void;
  onSecondarySubmit?: (data: any) => void;
  defaultValues?: Record<string, any>;
  submitButtonText?: string;
  secondarySubmitButtonText?: string;
  isLoading?: boolean;
}

// Compile Zod schema dynamically on-the-fly
export function generateZodSchema(fields: ISchemaField[]) {
  const schemaShape: Record<string, any> = {};

  fields.forEach((field) => {
    let fieldSchema: any;

    if (field.type === 'number') {
      fieldSchema = z.preprocess(
        (val) => (val === '' || val === undefined ? undefined : Number(val)),
        z.number({ message: `${field.label} must be a number` })
      );
      
      if (field.required) {
        fieldSchema = fieldSchema.refine((val: any) => val !== undefined && !isNaN(val as number), {
          message: `${field.label} is required`
        });
      } else {
        fieldSchema = fieldSchema.optional();
      }
    } else if (field.type === 'checkbox' || field.type === 'switch') {
      fieldSchema = z.boolean().default(false);
    } else if (field.type === 'multiselect' || field.type === 'tags') {
      fieldSchema = z.array(z.string());
      if (field.required) {
        fieldSchema = fieldSchema.min(1, `Please choose/enter at least one ${field.label}`);
      } else {
        fieldSchema = fieldSchema.default([]);
      }
    } else if (field.type === 'image' || field.type === 'file') {
      fieldSchema = z.array(z.string());
      if (field.required) {
        fieldSchema = fieldSchema.min(1, `At least one image is required`);
      } else {
        fieldSchema = fieldSchema.default([]);
      }
    } else {
      // Default to string
      fieldSchema = z.string();
      if (field.required) {
        fieldSchema = fieldSchema.min(1, `${field.label} is required`);
      } else {
        fieldSchema = fieldSchema.optional().or(z.literal(''));
      }
    }

    schemaShape[field.name] = fieldSchema;
  });

  return z.object(schemaShape);
}

export default function DynamicForm({
  fields = [],
  onSubmit,
  onSecondarySubmit,
  defaultValues = {},
  submitButtonText = "Submit Details",
  secondarySubmitButtonText = "Save Draft",
  isLoading = false
}: DynamicFormProps) {
  // Sort fields by displayOrder
  const sortedFields = [...fields].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  // Initialize Zod schema
  const validationSchema = generateZodSchema(sortedFields);

  // Initialize react-hook-form
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      ...sortedFields.reduce((acc, field) => {
        acc[field.name] = field.defaultValue !== undefined ? field.defaultValue : (field.type === 'checkbox' || field.type === 'switch' ? false : (field.type === 'multiselect' || field.type === 'tags' || field.type === 'image' || field.type === 'file' ? [] : ''));
        return acc;
      }, {} as Record<string, any>),
      ...defaultValues
    }
  });

  // Watch all values to resolve conditional visibility in real-time
  const watchedValues = watch();

  // Reset form values if fields configuration or initial values change
  useEffect(() => {
    reset({
      ...sortedFields.reduce((acc, field) => {
        acc[field.name] = field.defaultValue !== undefined ? field.defaultValue : (field.type === 'checkbox' || field.type === 'switch' ? false : (field.type === 'multiselect' || field.type === 'tags' || field.type === 'image' || field.type === 'file' ? [] : ''));
        return acc;
      }, {} as Record<string, any>),
      ...defaultValues
    });
  }, [fields, reset]);

  // Check if a field meets its conditional rules
  const checkFieldVisibility = (field: ISchemaField): boolean => {
    if (!field.isConditional || !field.conditions || field.conditions.length === 0) {
      return true;
    }

    return field.conditions.every((cond) => {
      const parentValue = watchedValues[cond.dependsOn];
      
      if (cond.operator === 'equals') {
        // Stringify comparison to handle soft type matching (e.g. checkbox strings vs booleans)
        return String(parentValue) === String(cond.value);
      }
      if (cond.operator === 'not_equals') {
        return String(parentValue) !== String(cond.value);
      }
      if (cond.operator === 'contains') {
        return Array.isArray(parentValue) && parentValue.includes(cond.value);
      }
      return false;
    });
  };

  // Group fields by their groupName for display section structure
  const groups: Record<string, ISchemaField[]> = {};
  sortedFields.forEach((field) => {
    if (checkFieldVisibility(field)) {
      const gName = field.groupName || 'General Info';
      if (!groups[gName]) {
        groups[gName] = [];
      }
      groups[gName].push(field);
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {Object.keys(groups).map((groupName) => (
        <div key={groupName} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-xs space-y-5">
          <h4 className="text-sm font-semibold text-neutral-800 border-l-4 border-neutral-900 pl-3">
            {groupName}
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groups[groupName].map((field) => {
              const hasError = !!errors[field.name];
              const errorMessage = errors[field.name]?.message as string | undefined;

              return (
                <div key={field.name} className={cn("space-y-1.5", (field.type === 'textarea' || field.type === 'image' || field.type === 'file') && "md:col-span-2")}>
                  <label htmlFor={field.name} className="block text-xs font-semibold text-neutral-700">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>

                  {/* Render inputs based on type */}
                  {field.type === 'text' && (
                    <input
                      id={field.name}
                      type="text"
                      placeholder={field.placeholder}
                      {...register(field.name)}
                      className={cn("input-field", hasError && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                  )}

                  {field.type === 'number' && (
                    <input
                      id={field.name}
                      type="number"
                      placeholder={field.placeholder}
                      {...register(field.name, { valueAsNumber: true })}
                      className={cn("input-field", hasError && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                  )}

                  {field.type === 'textarea' && (
                    <textarea
                      id={field.name}
                      rows={3}
                      placeholder={field.placeholder}
                      {...register(field.name)}
                      className={cn("input-field h-24 resize-none", hasError && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                  )}

                  {field.type === 'date' && (
                    <input
                      id={field.name}
                      type="date"
                      {...register(field.name)}
                      className={cn("input-field", hasError && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                  )}

                  {field.type === 'dropdown' && (
                    <select
                      id={field.name}
                      {...register(field.name)}
                      className={cn("input-field appearance-none bg-no-repeat bg-right pr-10", hasError && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500")}
                    >
                      <option value="">Select {field.label}...</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === 'radio' && (
                    <div className="flex flex-wrap gap-4 pt-1.5">
                      {field.options?.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
                          <input
                            type="radio"
                            value={opt}
                            {...register(field.name)}
                            className="h-4 w-4 text-primary-600 border-neutral-300 focus:ring-primary-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === 'checkbox' && (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        id={field.name}
                        type="checkbox"
                        {...register(field.name)}
                        className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                      <span className="text-sm text-neutral-700 select-none">{field.placeholder || `Enable ${field.label}`}</span>
                    </div>
                  )}

                  {field.type === 'switch' && (
                    <Controller
                      name={field.name}
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <div className="flex items-center gap-3 pt-1.5">
                          <button
                            type="button"
                            onClick={() => onChange(!value)}
                            className={cn(
                              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500/20",
                              value ? "bg-neutral-900" : "bg-neutral-200"
                            )}
                          >
                            <span
                              className={cn(
                                "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
                                value ? "translate-x-5" : "translate-x-0"
                              )}
                            />
                          </button>
                          <span className="text-sm text-neutral-700 select-none">
                            {value ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      )}
                    />
                  )}

                  {(field.type === 'image' || field.type === 'file') && (
                    <Controller
                      name={field.name}
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <ImageUpload
                          value={value || []}
                          onChange={onChange}
                          maxImages={field.type === 'image' ? 5 : 2}
                        />
                      )}
                    />
                  )}

                  {field.type === 'multiselect' && (
                    <Controller
                      name={field.name}
                      control={control}
                      render={({ field: { value = [], onChange } }) => (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2 mb-2">
                            {value.map((val: string) => (
                              <span key={val} className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-100 text-neutral-700 text-xs font-semibold rounded-lg border border-neutral-200">
                                {val}
                                <button
                                  type="button"
                                  onClick={() => onChange(value.filter((v: string) => v !== val))}
                                  className="text-neutral-400 hover:text-neutral-600 font-bold"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                          <select
                            onChange={(e) => {
                              const selected = e.target.value;
                              if (selected && !value.includes(selected)) {
                                onChange([...value, selected]);
                              }
                              e.target.value = ''; // Reset select dropdown
                            }}
                            className="input-field"
                          >
                            <option value="">Select options...</option>
                            {field.options?.filter(opt => !value.includes(opt)).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    />
                  )}

                  {field.type === 'tags' && (
                    <Controller
                      name={field.name}
                      control={control}
                      render={({ field: { value = [], onChange } }) => (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {value.map((tag: string) => (
                              <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-lg border border-primary-200">
                                {tag}
                                <button
                                  type="button"
                                  onClick={() => onChange(value.filter((v: string) => v !== tag))}
                                  className="text-primary-500 hover:text-primary-700 font-bold"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="Type a tag and press Enter"
                            className="input-field"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = e.currentTarget.value.trim();
                                if (val && !value.includes(val)) {
                                  onChange([...value, val]);
                                  e.currentTarget.value = '';
                                }
                              }
                            }}
                          />
                        </div>
                      )}
                    />
                  )}

                  {/* Help Text */}
                  {field.helpText && (
                    <p className="text-[10px] text-neutral-400 font-normal">
                      {field.helpText}
                    </p>
                  )}

                  {/* Error Notification */}
                  {hasError && (
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      {errorMessage}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {sortedFields.length === 0 ? (
        <div className="text-center py-10 bg-white border border-neutral-100 rounded-2xl text-neutral-400">
          No schema fields available for this category yet.
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-accent font-semibold flex items-center justify-center gap-2 h-12 rounded-xl text-white cursor-pointer shadow-md bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50"
          >
            {isLoading ? 'Processing...' : submitButtonText}
          </button>
          {onSecondarySubmit && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void handleSubmit(onSecondarySubmit)()}
              className="w-full border border-neutral-200 text-neutral-700 font-semibold flex items-center justify-center gap-2 h-12 rounded-xl cursor-pointer disabled:opacity-50"
            >
              {secondarySubmitButtonText}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
