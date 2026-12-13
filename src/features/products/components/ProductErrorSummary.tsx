import React, { useEffect, useRef } from 'react';
import { AlertTriangle, ArrowDownRight, X } from 'lucide-react';
import type { FormValidationErrorItem } from '../validation/productSchema';

interface ProductErrorSummaryProps {
  errors: FormValidationErrorItem[];
  onDismiss?: () => void;
}

export const ProductErrorSummary: React.FC<ProductErrorSummaryProps> = ({
  errors,
  onDismiss,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const findTargetElement = (item: FormValidationErrorItem): HTMLElement | null => {
    // 1. Exact path matches e.g. product-tags.0 or product-title-en
    let el = document.getElementById(`product-${item.path}`) || document.getElementById(item.path);
    if (el) return el;

    // 2. Array item match e.g. tags.0 -> product-tags-0
    const hyphenated = item.path.replace(/\./g, '-');
    el = document.getElementById(`product-${hyphenated}`) || document.getElementById(hyphenated);
    if (el) return el;

    // 3. Base path match e.g. tags.0 -> product-tags or product-tags-container
    const basePath = item.path.split('.')[0];
    el =
      document.getElementById(`product-${basePath}-container`) ||
      document.getElementById(`product-${basePath}`) ||
      document.getElementById(basePath);
    if (el) return el;

    // 4. Section fallback
    return document.getElementById(item.sectionId);
  };

  const highlightElement = (el: HTMLElement) => {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus?.();
    // Prominent red pulse outline to immediately direct user attention to the error field
    el.classList.add('ring-4', 'ring-red-500', 'ring-offset-2', 'transition-all', 'duration-300');
    setTimeout(() => {
      el.classList.remove('ring-4', 'ring-red-500', 'ring-offset-2');
    }, 3000);
  };

  // Focus and scroll to first error on mount or change
  useEffect(() => {
    if (errors.length > 0) {
      if (containerRef.current) {
        containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // Try focusing and highlighting the first input
      const first = errors[0];
      const targetElement = findTargetElement(first);
      if (targetElement) {
        setTimeout(() => {
          highlightElement(targetElement);
        }, 300);
      }
    }
  }, [errors]);

  if (errors.length === 0) return null;

  const handleJumpToError = (item: FormValidationErrorItem) => {
    const el = findTargetElement(item);
    if (el) {
      highlightElement(el);
    }
  };

  return (
    <div
      ref={containerRef}
      role="alert"
      aria-labelledby="error-summary-title"
      tabIndex={-1}
      className="p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-300 shadow-sm space-y-3 animate-in fade-in duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-red-900">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <h2 id="error-summary-title" className="text-sm font-bold">
            Please resolve the following {errors.length} {errors.length === 1 ? 'error' : 'errors'} before submitting:
          </h2>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-red-500 hover:text-red-700 p-1 rounded-lg"
            aria-label="Dismiss error summary"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <ul className="space-y-2 pl-2 text-xs text-red-800">
        {errors.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="text-red-500 font-bold mt-0.5">•</span>
            <button
              type="button"
              onClick={() => handleJumpToError(item)}
              className="text-left font-medium hover:underline inline-flex flex-wrap items-center gap-1.5 group text-red-900 cursor-pointer"
            >
              {item.fieldLabel && (
                <span className="font-bold bg-red-200/80 text-red-900 px-1.5 py-0.5 rounded text-[11px] shadow-2xs">
                  {item.fieldLabel}
                </span>
              )}
              <span className="font-medium">{item.message}</span>
              <span className="text-[11px] font-semibold text-red-600 group-hover:text-red-800 underline inline-flex items-center gap-0.5 ml-1">
                (Click to fix)
                <ArrowDownRight className="w-3.5 h-3.5 text-red-600 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
