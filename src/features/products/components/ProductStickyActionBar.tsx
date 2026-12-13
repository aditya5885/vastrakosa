import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Send, Clock, AlertTriangle, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface ProductStickyActionBarProps {
  isSavingDraft: boolean;
  isSubmitting: boolean;
  lastAutosavedAt: Date | null;
  hasUnsavedChanges: boolean;
  isPendingReview: boolean;
  onSaveDraft: () => void;
  onSubmitForReview: () => void;
  onWithdrawAndEdit?: () => void;
  onBack: () => void;
  onAddService?: () => void;
}

export const ProductStickyActionBar: React.FC<ProductStickyActionBarProps> = ({
  isSavingDraft,
  isSubmitting,
  lastAutosavedAt,
  hasUnsavedChanges,
  isPendingReview,
  onSaveDraft,
  onSubmitForReview,
  onWithdrawAndEdit,
  onBack,
  onAddService,
}) => {
  const navigate = useNavigate();
  return (
    <aside
      aria-label="Product submission controls"
      className="sticky bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE5DB] shadow-lg py-3 px-4 sm:px-6 transition-all"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left: Back & Autosave Status */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A635B] hover:text-[#541B27] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products</span>
          </button>

          {/* Status info */}
          <div className="flex items-center gap-2 text-[11px] text-[#6A635B]">
            {lastAutosavedAt && (
              <span className="flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5 text-[#541B27]" />
                Autosaved {lastAutosavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            {hasUnsavedChanges && !lastAutosavedAt && (
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                Unsaved changes
              </span>
            )}
          </div>
        </div>

        {/* Right: Actions — 2-column grid on phones (nothing can be pushed off-screen), inline row from sm up */}
        <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:items-center sm:gap-2.5 sm:w-auto sm:justify-end">
          {isPendingReview ? (
            <div className="col-span-2 flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                Locked for Super Admin review
              </span>
              {onWithdrawAndEdit && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onWithdrawAndEdit}
                  className="shrink-0"
                >
                  Withdraw & Edit
                </Button>
              )}
            </div>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onAddService || (() => navigate('/vendor/services'))}
                leftIcon={<Sparkles className="w-4 h-4 text-[#541B27]" />}
                className="col-span-2 w-full sm:w-auto text-xs sm:text-sm font-semibold border-[#E5DAC8] hover:border-[#541B27] text-[#252321]"
              >
                Add a Service
              </Button>

              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={isSavingDraft || isSubmitting}
                isLoading={isSavingDraft}
                loadingText="Saving..."
                onClick={onSaveDraft}
                leftIcon={<Save className="w-4 h-4" />}
                className="w-full sm:w-auto text-xs sm:text-sm font-semibold"
              >
                Save Draft
              </Button>

              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={isSavingDraft || isSubmitting}
                isLoading={isSubmitting}
                loadingText="Submitting..."
                onClick={onSubmitForReview}
                leftIcon={<Send className="w-4 h-4" />}
                className="w-full sm:w-auto text-xs sm:text-sm font-semibold shadow-md bg-[#541B27] hover:bg-[#4A101E]"
              >
                Submit for Review
              </Button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
};
