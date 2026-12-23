'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import ImageUpload from '@/components/ui/ImageUpload';
import { Plus, Edit2, Trash2, Save, Layers, CheckSquare, Grid, Tag, Compass, Sparkles, X, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PimWorkspaceClientProps {
  categories: any[];
  brands: any[];
  templates: any[];
}

export default function PimWorkspaceClient({
  categories: initialCategories,
  brands: initialBrands,
  templates
}: PimWorkspaceClientProps) {
  const { success, error } = useToast();
  
  // Lists states
  const [categories, setCategories] = useState(initialCategories);
  const [brands, setBrands] = useState(initialBrands);
  const [templateList, setTemplateList] = useState(templates);
  const [activeTab, setActiveTab] = useState<'categories' | 'brands' | 'schemas'>('schemas');

  // Modals state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<any>(null); // For edit
  const [activeBrand, setActiveBrand] = useState<any>(null); // For edit

  // Form states - Category
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catImage, setCatImage] = useState('');
  const [catOrder, setCatOrder] = useState(0);
  const [catActive, setCatActive] = useState(true);

  // Form states - Brand
  const [brandName, setBrandName] = useState('');
  const [brandSlug, setBrandSlug] = useState('');
  const [brandImage, setBrandImage] = useState('');
  const [brandCats, setBrandCats] = useState<string[]>([]);
  const [brandActive, setBrandActive] = useState(true);

  // Schema Builder states
  const [selectedSchemaCategoryId, setSelectedSchemaCategoryId] = useState(categories[0]?._id || '');
  const [schemaFields, setSchemaFields] = useState<any[]>([]);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [editingFieldName, setEditingFieldName] = useState<string | null>(null);

  // Schema field form states
  const [fieldName, setFieldName] = useState('');
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState<any>('text');
  const [fieldPlaceholder, setFieldPlaceholder] = useState('');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldHelpText, setFieldHelpText] = useState('');
  const [fieldGroupName, setFieldGroupName] = useState('General');
  const [fieldOptionsText, setFieldOptionsText] = useState(''); // comma separated
  const [fieldDisplayOrder, setFieldDisplayOrder] = useState(0);
  
  // Conditional fields rules in field builder
  const [fieldIsConditional, setFieldIsConditional] = useState(false);
  const [fieldCondDependsOn, setFieldCondDependsOn] = useState('');
  const [fieldCondValue, setFieldCondValue] = useState('');
  const [fieldCondOperator, setFieldCondOperator] = useState<'equals' | 'not_equals' | 'contains'>('equals');
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');

  const resetFieldForm = () => {
    setEditingFieldName(null);
    setFieldName('');
    setFieldLabel('');
    setFieldType('text');
    setFieldPlaceholder('');
    setFieldRequired(false);
    setFieldHelpText('');
    setFieldGroupName('General');
    setFieldOptionsText('');
    setFieldDisplayOrder(schemaFields.length + 1);
    setFieldIsConditional(false);
    setFieldCondDependsOn('');
    setFieldCondValue('');
    setFieldCondOperator('equals');
  };

  const handleOpenFieldEditor = (field: any) => {
    const condition = field.conditions?.[0];
    setEditingFieldName(field.name);
    setFieldName(field.name || '');
    setFieldLabel(field.label || '');
    setFieldType(field.type || 'text');
    setFieldPlaceholder(field.placeholder || '');
    setFieldRequired(Boolean(field.required));
    setFieldHelpText(field.helpText || '');
    setFieldGroupName(field.groupName || 'General');
    setFieldOptionsText((field.options || []).join(', '));
    setFieldDisplayOrder(field.displayOrder || 0);
    setFieldIsConditional(Boolean(field.isConditional));
    setFieldCondDependsOn(condition?.dependsOn || '');
    setFieldCondValue(condition?.value || '');
    setFieldCondOperator(condition?.operator || 'equals');
    setIsFieldModalOpen(true);
  };

  // ----------------------------------------------------
  // CATEGORIES CRUD OPERATIONS
  // ----------------------------------------------------
  const handleOpenCatModal = (cat: any = null) => {
    if (cat) {
      setActiveCategory(cat);
      setCatName(cat.name);
      setCatSlug(cat.slug);
      setCatImage(cat.image || '');
      setCatOrder(cat.displayOrder || 0);
      setCatActive(cat.isActive !== false);
    } else {
      setActiveCategory(null);
      setCatName('');
      setCatSlug('');
      setCatImage('');
      setCatOrder(0);
      setCatActive(true);
    }
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = activeCategory ? `/api/admin/categories/${activeCategory._id}` : '/api/admin/categories';
      const method = activeCategory ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName,
          slug: catSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          image: catImage,
          displayOrder: catOrder,
          isActive: catActive
        })
      });
      const data = await res.json();

      if (data.success) {
        success(data.message);
        setIsCategoryModalOpen(false);
        // Refresh local list
        const catRes = await fetch('/api/admin/categories');
        const catData = await catRes.json();
        if (catData.success) setCategories(catData.categories);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to save category.');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? All schema field mapping will be lost.')) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        success('Category deleted.');
        setCategories(categories.filter(c => c._id !== id));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Deletion failed.');
    }
  };

  // ----------------------------------------------------
  // BRANDS CRUD OPERATIONS
  // ----------------------------------------------------
  const handleOpenBrandModal = (brand: any = null) => {
    if (brand) {
      setActiveBrand(brand);
      setBrandName(brand.name);
      setBrandSlug(brand.slug);
      setBrandImage(brand.image || '');
      setBrandCats(brand.categories?.map((c: any) => typeof c === 'object' ? c._id : c) || []);
      setBrandActive(brand.isActive !== false);
    } else {
      setActiveBrand(null);
      setBrandName('');
      setBrandSlug('');
      setBrandImage('');
      setBrandCats([]);
      setBrandActive(true);
    }
    setIsBrandModalOpen(true);
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = activeBrand ? `/api/admin/brands/${activeBrand._id}` : '/api/admin/brands';
      const method = activeBrand ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: brandName,
          slug: brandSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          image: brandImage,
          categories: brandCats,
          isActive: brandActive
        })
      });
      const data = await res.json();

      if (data.success) {
        success(data.message);
        setIsBrandModalOpen(false);
        // Refresh local list
        const brandRes = await fetch('/api/admin/brands');
        const brandData = await brandRes.json();
        if (brandData.success) setBrands(brandData.brands);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to save brand.');
    }
  };

  const toggleBrandCat = (catId: string) => {
    if (brandCats.includes(catId)) {
      setBrandCats(brandCats.filter(id => id !== catId));
    } else {
      setBrandCats([...brandCats, catId]);
    }
  };

  const handleDeleteBrand = async (id: string) => {
    if (!confirm('Are you sure you want to delete this brand?')) return;
    try {
      const res = await fetch(`/api/admin/brands/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        success('Brand deleted.');
        setBrands(brands.filter(b => b._id !== id));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Deletion failed.');
    }
  };

  // ----------------------------------------------------
  // CATEGORY SPECIFICATIONS SCHEMA BUILDER
  // ----------------------------------------------------
  const handleLoadSchema = async (categoryId: string) => {
    if (!categoryId) return;
    try {
      setLoadingSchema(true);
      setSelectedSchemaCategoryId(categoryId);
      const res = await fetch(`/api/admin/schemas?categoryId=${categoryId}`);
      const data = await res.json();
      if (data.success && data.schema) {
        setSchemaFields(data.schema.fields || []);
      } else {
        setSchemaFields([]);
      }
    } catch (err) {
      error('Failed to load category schema.');
    } finally {
      setLoadingSchema(false);
    }
  };

  const handleApplyTemplate = (tempName: string) => {
    const selectedTemplate = templateList.find(t => t.name === tempName);
    if (!selectedTemplate) return;
    
    if (confirm(`Applying template will replace current schema fields for this category. Continue?`)) {
      setSchemaFields(selectedTemplate.fields || []);
      success(`Applied template: ${tempName}`);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || schemaFields.length === 0) {
      error('Enter a template name and add at least one field first.');
      return;
    }
    const response = await fetch('/api/admin/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: templateName.trim(), description: templateDescription, fields: schemaFields })
    });
    const data = await response.json();
    if (!data.success) return error(data.message || 'Failed to save template.');
    setTemplateList((current) => [...current, data.template]);
    setTemplateName('');
    setTemplateDescription('');
    success('Field template saved.');
  };

  const handleDeleteTemplate = async (templateId: string) => {
    const response = await fetch(`/api/admin/templates/${templateId}`, { method: 'DELETE' });
    const data = await response.json();
    if (!data.success) return error(data.message || 'Failed to delete template.');
    setTemplateList((current) => current.filter((template) => template._id !== templateId));
    success('Template deleted.');
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldName || !fieldLabel) {
      error('Name and Label are required.');
      return;
    }

    const options = fieldOptionsText
      ? fieldOptionsText.split(',').map(o => o.trim()).filter(Boolean)
      : [];

    const newField: any = {
      name: fieldName.trim().replace(/[^a-zA-Z0-9]/g, ''),
      label: fieldLabel.trim(),
      type: fieldType,
      placeholder: fieldPlaceholder,
      required: fieldRequired,
      options,
      displayOrder: Number(fieldDisplayOrder),
      helpText: fieldHelpText,
      groupName: fieldGroupName || 'General',
      isConditional: fieldIsConditional
    };

    if (fieldIsConditional && fieldCondDependsOn && fieldCondValue) {
      newField.conditions = [{
        dependsOn: fieldCondDependsOn,
        operator: fieldCondOperator,
        value: fieldCondValue
      }];
    }

    // Replace the edited field (or add a new one) and keep the field list ordered.
    const nextFields = [...schemaFields.filter(f => f.name !== editingFieldName && f.name !== newField.name), newField].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

    setSchemaFields(nextFields);
    setIsFieldModalOpen(false);
    success(`${editingFieldName ? 'Updated' : 'Added'} field: ${fieldLabel}`);

    resetFieldForm();
  };

  const handleRemoveField = (name: string) => {
    setSchemaFields(schemaFields.filter(f => f.name !== name));
    success('Removed field from schema draft.');
  };

  const handleSaveSchema = async () => {
    try {
      const res = await fetch('/api/admin/schemas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedSchemaCategoryId,
          fields: schemaFields
        })
      });
      const data = await res.json();
      if (data.success) {
        success('Category specifications schema saved successfully!');
      } else {
        error(data.message || 'Failed to save schema.');
      }
    } catch (err) {
      error('Failed to submit schema update.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2">
            <Compass className="h-6 w-6 text-primary-600" /> PIM Configuration Workspace
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">Manage electronics categories, brand mappings, and dynamic specification schemas</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="bg-neutral-100 p-1.5 rounded-2xl flex gap-1 self-start">
          <button
            onClick={() => setActiveTab('schemas')}
            className={cn("px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition", activeTab === 'schemas' ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-800")}
          >
            Schema Builder
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={cn("px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition", activeTab === 'categories' ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-800")}
          >
            Categories
          </button>
          <button
            onClick={() => setActiveTab('brands')}
            className={cn("px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition", activeTab === 'brands' ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-800")}
          >
            Brands Map
          </button>
        </div>
      </div>

      {/* TAB CONTENT: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900">Platform Categories</h3>
            <button
              onClick={() => handleOpenCatModal()}
              className="btn-primary py-2 px-4 text-xs font-bold gap-1"
            >
              <Plus className="h-4 w-4" /> Add Category
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50 rounded-lg">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">Category</th>
                  <th className="px-6 py-3">Slug</th>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg overflow-hidden border bg-neutral-100 p-1 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cat.image || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=50'} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <span className="font-bold text-neutral-900">{cat.name}</span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px]">{cat.slug}</td>
                    <td className="px-6 py-4 font-medium">{cat.displayOrder || 0}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-lg text-[9px] font-bold border",
                        cat.isActive !== false ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-neutral-100 border-neutral-200 text-neutral-400"
                      )}>
                        {cat.isActive !== false ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => handleOpenCatModal(cat)} className="p-1 text-neutral-400 hover:text-neutral-800 cursor-pointer inline-flex">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDeleteCategory(cat._id)} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer inline-flex">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: BRANDS */}
      {activeTab === 'brands' && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900">Manufacturer Brands Map</h3>
            <button
              onClick={() => handleOpenBrandModal()}
              className="btn-primary py-2 px-4 text-xs font-bold gap-1"
            >
              <Plus className="h-4 w-4" /> Add Brand
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">Brand</th>
                  <th className="px-6 py-3">Categories Supported</th>
                  <th className="px-6 py-3">Slug</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {brands.map((brand) => (
                  <tr key={brand._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg overflow-hidden border bg-neutral-100 p-1 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={brand.image || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=50'} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <span className="font-bold text-neutral-900">{brand.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {brand.categories?.map((c: any) => (
                          <span key={c._id || c} className="px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded-md text-[9px] font-bold border border-neutral-200">
                            {c.name || 'Category'}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-[10px]">{brand.slug}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-lg text-[9px] font-bold border",
                        brand.isActive !== false ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-neutral-100 border-neutral-200 text-neutral-400"
                      )}>
                        {brand.isActive !== false ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => handleOpenBrandModal(brand)} className="p-1 text-neutral-400 hover:text-neutral-800 cursor-pointer inline-flex">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDeleteBrand(brand._id)} className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer inline-flex">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SCHEMAS */}
      {activeTab === 'schemas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Category Selector sidebar */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Select Category</h3>
            <div className="space-y-1.5 flex flex-col">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => handleLoadSchema(cat._id)}
                  className={cn(
                    "text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center justify-between",
                    selectedSchemaCategoryId === cat._id 
                      ? "bg-neutral-900 text-white" 
                      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800"
                  )}
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {/* Builder Board */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-neutral-950">Dynamic Specifications fields builder</h3>
                <p className="text-[11px] text-neutral-400 font-semibold mt-0.5">Customize validation properties and display layout</p>
              </div>

              {/* Template quick loader */}
              {templateList.length > 0 && (
                <div className="flex gap-2 items-center">
                  <span className="text-[9px] font-bold text-neutral-400 uppercase">Apply Template:</span>
                  <select 
                    onChange={(e) => {
                      if (e.target.value) handleApplyTemplate(e.target.value);
                      e.target.value = '';
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold border border-neutral-200 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="">Load Template...</option>
                    {templateList.map(t => (
                      <option key={t._id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
              <input className="input-field text-xs" value={templateName} onChange={(event) => setTemplateName(event.target.value)} placeholder="New template name" />
              <input className="input-field text-xs" value={templateDescription} onChange={(event) => setTemplateDescription(event.target.value)} placeholder="Description (optional)" />
              <button onClick={handleSaveTemplate} className="btn-secondary px-3 py-2 text-[10px] font-bold">Save current fields as template</button>
            </div>
            {templateList.length > 0 && <div className="flex flex-wrap gap-2">{templateList.map((template) => <button key={template._id} onClick={() => handleDeleteTemplate(template._id)} className="text-[10px] text-neutral-500 hover:text-rose-600 underline cursor-pointer">Delete {template.name}</button>)}</div>}

            {loadingSchema ? (
              <div className="text-center py-12 text-neutral-400 text-xs">Loading schema fields config...</div>
            ) : (
              <div className="space-y-6">
                
                {/* Visual fields list */}
                <div className="space-y-3">
                  {schemaFields.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-neutral-100 rounded-2xl text-neutral-400 text-xs">
                      No dynamic specifications defined yet. Build form manually or load a smartphone/laptop template.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {schemaFields.map((field) => (
                        <div key={field.name} className="p-4 border border-neutral-100 rounded-xl hover:shadow-xs bg-neutral-50/50 flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="inline-flex px-1.5 py-0.5 bg-neutral-200/50 text-neutral-500 rounded font-mono text-[8px] font-bold uppercase">{field.type}</span>
                            <h4 className="text-xs font-bold text-neutral-800">{field.label}</h4>
                            <p className="text-[10px] text-neutral-400 font-medium">Group: {field.groupName || 'General'} | Order: {field.displayOrder || 0}</p>
                            {field.required && <span className="text-[9px] text-rose-600 font-bold">Required</span>}
                            {field.isConditional && (
                              <p className="text-[9px] text-primary-600 font-bold">Conditional: Depends on '{field.conditions?.[0]?.dependsOn}'</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenFieldEditor(field)}
                              aria-label={`Edit ${field.label}`}
                              className="p-1 hover:bg-neutral-100 text-neutral-400 hover:text-neutral-800 rounded-lg cursor-pointer"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveField(field.name)}
                              aria-label={`Remove ${field.label}`}
                              className="p-1 hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-lg cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Operations footer */}
                <div className="flex gap-3 justify-end border-t border-neutral-100 pt-4">
                  <button
                    onClick={() => { resetFieldForm(); setIsFieldModalOpen(true); }}
                    className="btn-secondary px-4 py-2.5 text-xs font-bold gap-1"
                  >
                    <Plus className="h-4 w-4" /> Add Custom Field
                  </button>
                  <button
                    onClick={handleSaveSchema}
                    className="btn-accent px-5 py-2.5 text-xs font-bold gap-1 bg-neutral-900 text-white"
                  >
                    <Save className="h-4 w-4" /> Save Schema Structure
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODALS SECTION
         ---------------------------------------------------- */}

      {/* Category CRUD Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={activeCategory ? 'Modify Category' : 'Create New Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">Category Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Smart Watches"
              value={catName}
              onChange={(e) => {
                setCatName(e.target.value);
                if (!activeCategory) setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">URL Slug</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. smart-watches"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">Category Image</label>
            <ImageUpload
              value={catImage ? [catImage] : []}
              onChange={(images) => setCatImage(images[0] || '')}
              maxImages={1}
              maxDimension={512}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Display Order</label>
              <input 
                type="number" 
                className="input-field" 
                value={catOrder}
                onChange={(e) => setCatOrder(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Status</label>
              <button
                type="button"
                onClick={() => setCatActive(!catActive)}
                className={cn(
                  "mt-1.5 relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500/20",
                  catActive ? "bg-neutral-900" : "bg-neutral-200"
                )}
              >
                <span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out", catActive ? "translate-x-5" : "translate-x-0")} />
              </button>
            </div>
          </div>
          <button type="submit" className="w-full btn-accent font-bold py-2.5 text-xs bg-neutral-900 text-white mt-4 cursor-pointer">
            Save Category
          </button>
        </form>
      </Modal>

      {/* Brand CRUD Modal */}
      <Modal
        isOpen={isBrandModalOpen}
        onClose={() => setIsBrandModalOpen(false)}
        title={activeBrand ? 'Modify Brand Map' : 'Add Manufacturer Brand'}
      >
        <form onSubmit={handleSaveBrand} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">Brand Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Samsung"
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
                if (!activeBrand) setBrandSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">URL Slug</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. samsung"
              value={brandSlug}
              onChange={(e) => setBrandSlug(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">Brand Logo</label>
            <ImageUpload
              value={brandImage ? [brandImage] : []}
              onChange={(images) => setBrandImage(images[0] || '')}
              maxImages={1}
              maxDimension={512}
            />
          </div>

          {/* Categories many-to-many list checkboxes */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-neutral-700 block">Associate Categories</label>
            <div className="grid grid-cols-2 gap-2 border border-neutral-100 p-3 bg-neutral-50 rounded-xl max-h-36 overflow-y-auto">
              {categories.map((c) => (
                <label key={c._id} className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={brandCats.includes(c._id)}
                    onChange={() => toggleBrandCat(c._id)}
                    className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700 block">Brand Status</label>
            <button
              type="button"
              onClick={() => setBrandActive(!brandActive)}
              className={cn(
                "mt-1.5 relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500/20",
                brandActive ? "bg-neutral-900" : "bg-neutral-200"
              )}
            >
              <span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out", brandActive ? "translate-x-5" : "translate-x-0")} />
            </button>
          </div>

          <button type="submit" className="w-full btn-accent font-bold py-2.5 text-xs bg-neutral-900 text-white mt-4 cursor-pointer">
            Save Brand Details
          </button>
        </form>
      </Modal>

      {/* Dynamic Field Creation Modal */}
      <Modal
        isOpen={isFieldModalOpen}
        onClose={() => setIsFieldModalOpen(false)}
        title={editingFieldName ? 'Edit Schema field validator' : 'Add Schema field validator'}
      >
        <form onSubmit={handleAddField} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Field identifier (key name)</label>
              <input
                type="text"
                placeholder="e.g. batteryHealth"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Display Label</label>
              <input
                type="text"
                placeholder="e.g. Battery Health (%)"
                value={fieldLabel}
                onChange={(e) => setFieldLabel(e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Input Type</label>
              <select
                value={fieldType}
                onChange={(e) => setFieldType(e.target.value)}
                className="input-field"
              >
                <option value="text">Text Input</option>
                <option value="number">Number</option>
                <option value="textarea">Textarea</option>
                <option value="dropdown">Select Dropdown</option>
                <option value="checkbox">Checkbox</option>
                <option value="switch">Switch Toggle</option>
                <option value="radio">Radio Buttons</option>
                <option value="multiselect">Multi-Select Dropdown</option>
                <option value="tags">Tags Input</option>
                <option value="date">Date Picker</option>
                <option value="image">Image Upload</option>
                <option value="file">File Upload</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Display Group Name</label>
              <input
                type="text"
                placeholder="e.g. General, Hardware, Physical"
                value={fieldGroupName}
                onChange={(e) => setFieldGroupName(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {(fieldType === 'dropdown' || fieldType === 'radio' || fieldType === 'multiselect') && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Options (comma separated list)</label>
              <input
                type="text"
                placeholder="e.g. 64GB, 128GB, 256GB"
                value={fieldOptionsText}
                onChange={(e) => setFieldOptionsText(e.target.value)}
                className="input-field"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Display order index</label>
              <input
                type="number"
                value={fieldDisplayOrder}
                onChange={(e) => setFieldDisplayOrder(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Is Required</label>
              <input
                type="checkbox"
                checked={fieldRequired}
                onChange={(e) => setFieldRequired(e.target.checked)}
                className="mt-2.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-700">Help/Hint Text</label>
            <input
              type="text"
              placeholder="e.g. Enter current battery maximum health status percentage."
              value={fieldHelpText}
              onChange={(e) => setFieldHelpText(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Conditional field settings */}
          <div className="border border-neutral-100 p-4 bg-neutral-50 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-800">Conditional Render Constraint</span>
              <input
                type="checkbox"
                checked={fieldIsConditional}
                onChange={(e) => setFieldIsConditional(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
              />
            </div>
            
            {fieldIsConditional && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-500">Depends on field key</label>
                  <input
                    type="text"
                    placeholder="e.g. brandId"
                    value={fieldCondDependsOn}
                    onChange={(e) => setFieldCondDependsOn(e.target.value)}
                    className="input-field py-1 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-500">Matches value</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple"
                    value={fieldCondValue}
                    onChange={(e) => setFieldCondValue(e.target.value)}
                    className="input-field py-1 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-neutral-500">Condition operator</label>
                  <select value={fieldCondOperator} onChange={(e) => setFieldCondOperator(e.target.value as 'equals' | 'not_equals' | 'contains')} className="input-field py-1 text-xs">
                    <option value="equals">Equals</option>
                    <option value="not_equals">Does not equal</option>
                    <option value="contains">Contains</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="w-full btn-accent font-bold py-2.5 text-xs bg-neutral-900 text-white mt-4 cursor-pointer">
            {editingFieldName ? 'Update Field' : 'Add Field to Schema'}
          </button>
        </form>
      </Modal>

    </div>
  );
}
