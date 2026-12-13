import React, { useState } from 'react';
import { FileText, Globe, Plus, X, AlertCircle } from 'lucide-react';
import { FormField } from '../../../components/ui/FormField';

export interface LanguageTranslation {
  title?: string;
  description?: string;
}

interface ProductBasicDetailsSectionProps {
  title: string;
  description: string;
  brand?: string;
  tags: string[];
  translations: Record<string, LanguageTranslation>;
  onTitleChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onBrandChange: (val: string) => void;
  onTagsChange: (tags: string[]) => void;
  onTranslationsChange: (translations: Record<string, LanguageTranslation>) => void;
  fieldErrors: Record<string, string>;
  readOnly?: boolean;
}

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', required: true },
] as const;

export const ProductBasicDetailsSection: React.FC<ProductBasicDetailsSectionProps> = ({
  title,
  description,
  brand = '',
  tags,
  translations,
  onTitleChange,
  onDescriptionChange,
  onBrandChange,
  onTagsChange,
  onTranslationsChange,
  fieldErrors,
  readOnly = false,
}) => {
  const [activeLang, setActiveLang] = useState<string>('en');
  const [tagInput, setTagInput] = useState('');
  const [tagInlineError, setTagInlineError] = useState<string | null>(null);

  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (!trimmed) return;
    if (tags.length >= 10) {
      setTagInlineError('Maximum 10 tags allowed.');
      return;
    }
    if (trimmed.length > 30) {
      setTagInlineError(`Tag exceeds 30 characters (${trimmed.length}/30). Each tag must be 30 characters or less.`);
      return;
    }
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setTagInput('');
      setTagInlineError(null);
      return;
    }
    onTagsChange([...tags, trimmed]);
    setTagInput('');
    setTagInlineError(null);
  };

  const handleRemoveTag = (indexToRemove: number) => {
    if (readOnly) return;
    onTagsChange(tags.filter((_, idx) => idx !== indexToRemove));
    setTagInlineError(null);
  };

  const handleTranslationTitleChange = (lang: string, val: string) => {
    if (lang === 'en') {
      onTitleChange(val);
    } else {
      const current = translations[lang] || {};
      onTranslationsChange({
        ...translations,
        [lang]: { ...current, title: val },
      });
    }
  };

  const handleTranslationDescChange = (lang: string, val: string) => {
    if (lang === 'en') {
      onDescriptionChange(val);
    } else {
      const current = translations[lang] || {};
      onTranslationsChange({
        ...translations,
        [lang]: { ...current, description: val },
      });
    }
  };

  const currentTitle =
    activeLang === 'en' ? title : translations[activeLang]?.title || '';
  const currentDesc =
    activeLang === 'en' ? description : translations[activeLang]?.description || '';

  const titleError = activeLang === 'en' ? fieldErrors['title'] : undefined;
  const descError = activeLang === 'en' ? fieldErrors['description'] : undefined;
  const tagsError =
    fieldErrors['tags'] ||
    Object.entries(fieldErrors).find(([k]) => k.startsWith('tags'))?.[1];

  return (
    <div
      id="section-basic-details"
      className="bg-white rounded-2xl border border-[#EAE5DB] p-5 sm:p-6 space-y-6 shadow-xs"
    >
      {/* Section Header */}
      <div className="border-b border-[#EAE5DB] pb-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#F7F2E9] text-[#541B27] flex items-center justify-center font-bold text-sm">
            2
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#252321] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#541B27]" />
              Basic Details & Regional Descriptions
            </h3>
            <p className="text-xs text-[#6A635B]">
              Provide an authentic, clear title and narrative. Customers love learning the origin story.
            </p>
          </div>
        </div>
      </div>

      {/* Language Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#252321]">
            <Globe className="w-3.5 h-3.5 text-[#541B27]" />
            <span>Product Information Languages</span>
          </div>
          <span className="text-[11px] text-[#6A635B] hidden sm:inline">
            English is required. Other languages fall back to English if left blank.
          </span>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#EAE5DB] pb-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isCurrent = activeLang === lang.code;
            const hasCustomContent =
              lang.code === 'en'
                ? Boolean(title || description)
                : Boolean(translations[lang.code]?.title || translations[lang.code]?.description);

            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setActiveLang(lang.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-[#541B27] text-white shadow-xs'
                    : 'bg-[#FAF7F2] text-[#6A635B] hover:bg-[#F7F2E9] hover:text-[#541B27]'
                }`}
              >
                <span>{lang.native}</span>
                <span className="text-[10px] opacity-75">({lang.label})</span>
                {lang.required && <span className="text-amber-300 font-bold">*</span>}
                {hasCustomContent && !isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#541B27]"></span>
                )}
              </button>
            );
          })}
        </div>

        {activeLang !== 'en' && (
          <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EAE5DB] text-[11px] text-[#6A635B]">
            Translating for <strong className="text-[#252321]">{SUPPORTED_LANGUAGES.find((l) => l.code === activeLang)?.label}</strong>. Optional: if left unfilled, regional shoppers will automatically see the English title and description.
          </div>
        )}
      </div>

      {/* Title Field */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label htmlFor={`product-title-${activeLang}`} className="text-xs font-semibold text-[#252321]">
            Product Title {activeLang === 'en' && <span className="text-red-500">*</span>}
          </label>
          <span className="text-[11px] text-[#6A635B] font-mono">
            {currentTitle.length}/120
          </span>
        </div>
        <FormField
          id={`product-title-${activeLang}`}
          label=""
          value={currentTitle}
          maxLength={120}
          disabled={readOnly}
          onChange={(e) => handleTranslationTitleChange(activeLang, e.target.value)}
          placeholder={
            activeLang === 'en'
              ? 'e.g. Handcrafted Terracotta Water Carafe with Lid'
              : `Enter title in ${SUPPORTED_LANGUAGES.find((l) => l.code === activeLang)?.label}`
          }
          error={titleError}
        />
      </div>

      {/* Description Field */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label htmlFor={`product-desc-${activeLang}`} className="text-xs font-semibold text-[#252321]">
            Detailed Story & Description {activeLang === 'en' && <span className="text-red-500">*</span>}
          </label>
          <span
            className={`text-[11px] font-mono ${
              activeLang === 'en' && currentDesc.length < 50
                ? 'text-red-600 font-semibold'
                : 'text-[#6A635B]'
            }`}
          >
            {currentDesc.length} / 50 min chars
          </span>
        </div>
        <textarea
          id={`product-desc-${activeLang}`}
          rows={5}
          disabled={readOnly}
          value={currentDesc}
          onChange={(e) => handleTranslationDescChange(activeLang, e.target.value)}
          placeholder={
            activeLang === 'en'
              ? 'Describe materials, production heritage, craftsmanship technique, sensory notes, and care instructions (plain text with line breaks, minimum 50 characters)...'
              : `Describe product in ${SUPPORTED_LANGUAGES.find((l) => l.code === activeLang)?.label}...`
          }
          className={`w-full p-3 text-xs text-[#252321] placeholder:text-[#9EB89D]/70 bg-white transition-all duration-200 border rounded-xl disabled:bg-[#F5F6F2] disabled:cursor-not-allowed focus:outline-none ${
            descError
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20 bg-[#FFF8F7]'
              : 'border-[#EAE5DB] hover:border-[#E5DAC8] focus:border-[#541B27] focus:ring-2 focus:ring-[#541B27]/20'
          }`}
        />
        {descError && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#DC2626] font-medium pt-1">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{descError}</span>
          </div>
        )}
        <p className="text-[11px] text-[#6A635B]">
          Plain text only with natural line breaks. HTML tags and external links are strictly sanitized.
        </p>
      </div>

      {/* Brand & Maker Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <FormField
          id="product-brand"
          label="Brand or Maker / Manufacturer Studio"
          value={brand}
          maxLength={80}
          disabled={readOnly}
          onChange={(e) => onBrandChange(e.target.value)}
          placeholder="e.g. Natya Silk Studio"
          hint="Optional brand identifier or maker workshop name."
          error={fieldErrors['brand']}
        />

        {/* Tags */}
        <div id="product-tags-container" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="product-tags" className="text-xs font-semibold text-[#252321] flex items-center gap-1.5">
              <span>Product Tags</span>
              <span className="text-[11px] font-normal text-[#6A635B]">({tags.length}/10)</span>
              {(tagsError || tagInlineError) && (
                <span className="text-[11px] text-red-600 font-bold bg-red-100 px-1.5 py-0.2 rounded">
                  Error
                </span>
              )}
            </label>
            <span className="text-[10px] text-[#6A635B]">Max 30 chars per tag</span>
          </div>
          <div className="flex gap-2">
            <input
              id="product-tags"
              type="text"
              maxLength={30}
              disabled={readOnly || tags.length >= 10}
              value={tagInput}
              onChange={(e) => {
                setTagInput(e.target.value);
                if (tagInlineError) setTagInlineError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder={tags.length >= 10 ? 'Tag limit reached' : 'Type a tag (max 30 chars) and press Enter'}
              className={`w-full py-2.5 px-3.5 text-xs text-[#252321] placeholder:text-[#9EB89D]/70 bg-white border rounded-xl transition-all focus:outline-none disabled:bg-[#F5F6F2] ${
                tagsError || tagInlineError
                  ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-400/20 bg-red-50/20 ring-1 ring-red-400'
                  : 'border-[#EAE5DB] focus:border-[#541B27] focus:ring-2 focus:ring-[#541B27]/20'
              }`}
            />
            <button
              type="button"
              disabled={readOnly || !tagInput.trim() || tags.length >= 10}
              onClick={handleAddTag}
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F7F2E9] text-[#541B27] text-xs font-semibold border border-[#EAE5DB] transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          {(tagInlineError || tagsError) && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#DC2626] font-semibold pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-600" />
              <span>{tagInlineError || tagsError}</span>
            </div>
          )}

          {/* Tags Chips */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              {tags.map((tag, idx) => {
                const isTooLong = tag.length > 30;
                const isErr = isTooLong || Boolean(fieldErrors[`tags.${idx}`]);
                return (
                  <span
                    key={idx}
                    id={`product-tags-${idx}`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      isErr
                        ? 'bg-red-50 text-red-700 border-red-300 ring-2 ring-red-400/50 shadow-xs'
                        : 'bg-[#F7F2E9] text-[#541B27] border-[#E5DAC8]'
                    }`}
                  >
                    <span className={isErr ? 'font-semibold' : ''}>#{tag}</span>
                    {isTooLong && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-red-200 text-red-800 rounded">
                        Too long ({tag.length}/30)
                      </span>
                    )}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(idx)}
                        className={`hover:text-red-700 focus:outline-none ml-0.5 p-0.5 rounded ${
                          isErr ? 'text-red-700 hover:bg-red-200' : 'text-[#541B27] hover:text-red-600'
                        }`}
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
