import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Wallet,
  TrendingUp,
  Percent,
  Receipt,
  CheckCircle2,
  Building,
  Loader2,
} from 'lucide-react';
import { PageHeader } from '../../../components/vendor/PageHeader';
import { StatCard } from '../../../components/vendor/StatCard';
import { StatusBadge } from '../../../components/vendor/StatusBadge';
import { Pagination } from '../../../components/vendor/Pagination';
import { EmptyState } from '../../../components/vendor/EmptyState';
import { useToast } from '../../../components/vendor/Toast';
import { Button } from '../../../components/ui/Button';
import { formatINR, formatRupees } from '../../../utils/currency';
import {
  getVendorEarningsSummary,
  getVendorLedger,
  getVendorPayouts,
  requestVendorPayout,
} from '../../../api/vendorPortalApi';

export const VendorEarningsPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'overview' | 'ledger' | 'payouts'>('overview');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);

  const { data: summary } = useQuery({
    queryKey: ['vendor-earnings-summary'],
    queryFn: getVendorEarningsSummary,
  });

  const { data: ledgerData, isLoading: isLedgerLoading } = useQuery({
    queryKey: ['vendor-ledger', ledgerPage],
    queryFn: () => getVendorLedger(ledgerPage, 20),
    enabled: activeTab === 'ledger',
  });

  const { data: payoutsData, isLoading: isPayoutsLoading } = useQuery({
    queryKey: ['vendor-payouts'],
    queryFn: getVendorPayouts,
    enabled: activeTab === 'payouts' || activeTab === 'overview',
  });

  const payoutMutation = useMutation({
    mutationFn: requestVendorPayout,
    onSuccess: (res) => {
      toast.showToast(res.message || 'Payout request submitted successfully.', 'success');
      setIsPayoutModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['vendor-earnings-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['vendor-payouts'] });
      void queryClient.invalidateQueries({ queryKey: ['vendor-ledger'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to submit payout request.', 'error');
    },
  });

  const payouts = payoutsData?.results || [];
  const ledgerEntries = ledgerData?.results || [];
  const ledgerCount = ledgerData?.count || 0;
  const ledgerPages = Math.ceil(ledgerCount / 20);

  const grossSalesRupees = summary ? summary.gross_sales_paise / 100 : 0;
  const commissionRupees = summary ? summary.commission_paid_paise / 100 : 0;
  const tcsTaxRupees = summary ? summary.tcs_tax_paise / 100 : 0;
  const netEarningsRupees = summary ? summary.net_earnings_paise / 100 : 0;
  const availableRupees = summary ? summary.available_balance_paise / 100 : 0;
  const withdrawnRupees = summary ? summary.withdrawn_paise / 100 : 0;

  return (
    <div className="py-2 sm:py-6 px-0 sm:px-2 lg:px-4 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <PageHeader
          title={t('vendorEarnings.title', 'Earnings & Payouts')}
          description={t(
            'vendorEarnings.subtitle',
            'Transparent commission breakdown, auditable transaction ledger, and payout requests.'
          )}
        />

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsPayoutModalOpen(true)}
            disabled={!summary?.is_eligible_for_payout}
            leftIcon={<Wallet className="w-4 h-4" />}
          >
            {t('vendorEarnings.requestPayout', 'Request Payout')}
          </Button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t('vendorEarnings.grossSales', 'Gross Sales')}
          value={formatRupees(grossSalesRupees)}
          icon={<TrendingUp className="w-5 h-5 text-[#541B27]" />}
        />
        <StatCard
          label={t('vendorEarnings.platformCommission', 'Platform Commission')}
          value={formatRupees(commissionRupees)}
          subtext={`${summary?.commission_rate_percent || 8.5}% ${t(
            'vendorEarnings.marketplaceFee',
            'marketplace fee'
          )}`}
          icon={<Percent className="w-5 h-5 text-[#B87A00]" />}
        />
        <StatCard
          label={t('vendorEarnings.netEarnings', 'Net Earnings')}
          value={formatRupees(netEarningsRupees)}
          subtext={t('vendorEarnings.tcsDeduction', {
            rate: summary?.tcs_tax_percent || 1,
            defaultValue: `After ${summary?.tcs_tax_percent || 1}% TCS deduction`,
          })}
          icon={<Receipt className="w-5 h-5 text-[#541B27]" />}
        />
        <StatCard
          label={t('vendorEarnings.availableBalance', 'Available Balance')}
          value={formatRupees(availableRupees)}
          subtext={
            summary?.is_eligible_for_payout
              ? t('vendorEarnings.eligibleForWithdrawal', 'Eligible for withdrawal')
              : t('vendorEarnings.minThreshold', 'Min. ₹1,000 threshold')
          }
          icon={<Wallet className="w-5 h-5 text-[#541B27]" />}
          className={summary?.is_eligible_for_payout ? 'border-emerald-400 bg-emerald-50/20' : ''}
        />
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-[#EAE5DB] flex items-center gap-5 sm:gap-6 text-xs font-semibold overflow-x-auto no-scrollbar">
        {[
          { key: 'overview', label: t('vendorEarnings.tabSummary', 'Financial Summary & Bank') },
          {
            key: 'ledger',
            label: t('vendorEarnings.tabLedger', {
              count: ledgerCount || 0,
              defaultValue: `Auditable Ledger (${ledgerCount || 0})`,
            }),
          },
          {
            key: 'payouts',
            label: t('vendorEarnings.tabPayouts', {
              count: payouts.length,
              defaultValue: `Payout History (${payouts.length})`,
            }),
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`pb-3 border-b-2 shrink-0 whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'border-[#541B27] text-[#541B27]'
                : 'border-transparent text-[#8E9B90] hover:text-[#252321]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Financial Summary & Bank Information */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detailed Breakdown */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-6 space-y-4 shadow-xs">
            <h3 className="font-serif text-lg font-bold text-[#252321]">
              {t('vendorEarnings.calculationTitle', 'Marketplace Earnings Calculation')}
            </h3>
            <p className="text-xs text-[#6A635B]">
              {t(
                'vendorEarnings.calculationSubtitle',
                'Real-time calculation derived from your delivered orders in accordance with Vastrakosa manufacturer terms.'
              )}
            </p>

            <div className="divide-y divide-[#FAF7F2] space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs py-2">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.totalGrossOrderSales', 'Total Gross Order Sales (Delivered Items)')}
                </span>
                <span className="font-bold text-[#252321]">{formatRupees(grossSalesRupees)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-2">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.platformFeeLabel', {
                    rate: 8.5,
                    defaultValue: 'Vastrakosa Platform Fee (8.5%)',
                  })}
                </span>
                <span className="font-bold text-[#D82C20]">- {formatRupees(commissionRupees)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-2">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.tcsTaxLabel', {
                    rate: 1.0,
                    defaultValue: 'Tax Collected at Source (TCS 1.0%)',
                  })}
                </span>
                <span className="font-bold text-[#D82C20]">- {formatRupees(tcsTaxRupees)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-2">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.previouslyDisbursed', 'Previously Disbursed to Bank')}
                </span>
                <span className="font-bold text-[#4F5E51]">- {formatRupees(withdrawnRupees)}</span>
              </div>
              <div className="flex items-center justify-between text-sm py-3 font-bold bg-[#FAF7F2] px-3 rounded-xl">
                <span className="text-[#252321]">
                  {t('vendorEarnings.currentReadyForPayout', 'Current Ready for Payout')}
                </span>
                <span className="text-[#541B27] font-serif text-base">{formatRupees(availableRupees)}</span>
              </div>
            </div>
          </div>

          {/* Verified Settlement Bank */}
          <div className="bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-[#541B27]" />
              <h3 className="font-serif text-base font-bold text-[#252321]">
                {t('vendorEarnings.bankAccountTitle', 'Settlement Bank Account')}
              </h3>
            </div>
            <p className="text-xs text-[#6A635B]">
              {t(
                'vendorEarnings.bankAccountSubtitle',
                'Payouts are transferred via NEFT/RTGS to your verified manufacturer bank account.'
              )}
            </p>

            <div className="bg-[#FAF7F2] p-4 rounded-xl space-y-2 border border-[#EAE5DB]">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8E9B90] block">
                  {t('vendorEarnings.bankName', 'Bank Name')}
                </span>
                <span className="text-xs font-bold text-[#252321]">
                  {summary?.bank_info.bank_name || 'HDFC Bank'}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8E9B90] block">
                  {t('vendorEarnings.accountNumber', 'Account Number')}
                </span>
                <span className="text-xs font-mono font-bold text-[#541B27]">
                  {summary?.bank_info.account_number_masked || '•••• •••• 4589'}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#8E9B90] block">
                  {t('vendorEarnings.ifscCode', 'IFSC Code')}
                </span>
                <span className="text-xs font-mono font-bold text-[#252321]">
                  {summary?.bank_info.ifsc_code || 'HDFC0001234'}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-[#6A635B] bg-[#F7F2E9] p-3 rounded-xl border border-[#E5DAC8] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#541B27] shrink-0 mt-0.5" />
              <span>
                {t(
                  'vendorEarnings.bankVerificationNotice',
                  'Bank verification confirmed. Payouts require administrative review and verification before bank settlement.'
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Auditable Transaction Ledger */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-base font-bold text-[#252321]">
              {t('vendorEarnings.ledgerTitle', 'Transaction Ledger')}
            </h3>
            <span className="text-xs text-[#8E9B90]">
              {t(
                'vendorEarnings.ledgerSubtitle',
                'Immutable financial log of credits, commissions, and debits'
              )}
            </span>
          </div>

          {isLedgerLoading ? (
            <div className="p-8 text-center text-xs text-[#8E9B90]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#541B27]" />
              {t('vendorEarnings.loadingLedger', 'Loading ledger records...')}
            </div>
          ) : ledgerEntries.length === 0 ? (
            <EmptyState
              title={t('vendorEarnings.ledgerEmptyTitle', 'Ledger is empty')}
              description={t(
                'vendorEarnings.ledgerEmptyDesc',
                'No financial transactions recorded yet. Transactions are automatically created when customer orders are fulfilled and delivered.'
              )}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#FAF7F2] text-[#8E9B90] uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">{t('vendorEarnings.colDate', 'Date')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colType', 'Type')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colDescription', 'Description')}</th>
                    <th className="py-2.5 px-3 text-right">{t('vendorEarnings.colAmount', 'Amount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FAF7F2]">
                  {ledgerEntries.map((e) => (
                    <tr key={e.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-3 text-[#6A635B] whitespace-nowrap">
                        {new Date(e.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            e.type === 'earning'
                              ? 'bg-[#F7F2E9] text-[#541B27]'
                              : e.type === 'commission'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-red-50 text-red-800'
                          }`}
                        >
                          {e.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#252321]">{e.description}</td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-bold ${
                          e.amount_paise > 0 ? 'text-[#541B27]' : 'text-[#D82C20]'
                        }`}
                      >
                        {e.amount_paise > 0 ? '+' : ''}
                        {formatINR(e.amount_paise)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {ledgerPages > 1 && (
                <div className="pt-4">
                  <Pagination
                    currentPage={ledgerPage}
                    totalItems={ledgerData?.count || 0}
                    pageSize={20}
                    onPageChange={setLedgerPage}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Payout History */}
      {activeTab === 'payouts' && (
        <div className="bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-base font-bold text-[#252321]">
              {t('vendorEarnings.payoutBatchesTitle', 'Payout Batches')}
            </h3>
            <span className="text-xs text-[#8E9B90]">
              {t(
                'vendorEarnings.payoutBatchesSubtitle',
                'History of withdrawal requests and bank settlement batches'
              )}
            </span>
          </div>

          {isPayoutsLoading ? (
            <div className="p-8 text-center text-xs text-[#8E9B90]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#541B27]" />
              {t('vendorEarnings.loadingPayouts', 'Loading payout history...')}
            </div>
          ) : payouts.length === 0 ? (
            <EmptyState
              title={t('vendorEarnings.payoutsEmptyTitle', 'No payouts requested yet')}
              description={t(
                'vendorEarnings.payoutsEmptyDesc',
                'Once you request your first payout batch, tracking and settlement references will appear here.'
              )}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#FAF7F2] text-[#8E9B90] uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">{t('vendorEarnings.colBatchNum', 'Batch #')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colRequested', 'Requested')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colGrossSales', 'Gross Sales')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colNetPayout', 'Net Payout')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colStatus', 'Status')}</th>
                    <th className="py-2.5 px-3">{t('vendorEarnings.colUtr', 'UTR Reference')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FAF7F2]">
                  {payouts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="py-3 px-3 font-mono font-bold text-[#541B27]">
                        {p.batch_number}
                      </td>
                      <td className="py-3 px-3 text-[#6A635B]">
                        {new Date(p.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-3 text-[#252321]">{formatRupees(p.gross_sales)}</td>
                      <td className="py-3 px-3 font-bold text-[#541B27]">{formatRupees(p.net_payout)}</td>
                      <td className="py-3 px-3">
                        <StatusBadge
                          status={
                            p.status === 'disbursed'
                              ? 'success'
                              : p.status === 'failed'
                              ? 'danger'
                              : p.status === 'processing'
                              ? 'warning'
                              : 'pending'
                          }
                          label={p.status.replace('_', ' ')}
                        />
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#6A635B]">
                        {p.utr_reference ? (
                          <span className="text-[#541B27] font-semibold">{p.utr_reference}</span>
                        ) : (
                          <span className="text-[#8E9B90] italic">
                            {t('vendorEarnings.pendingApproval', 'Pending approval')}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Request Payout Modal */}
      {isPayoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-[#252321]">
              {t('vendorEarnings.modalTitle', 'Request Settlement Payout')}
            </h3>
            <p className="text-xs text-[#6A635B]">
              {t(
                'vendorEarnings.modalSubtitle',
                'Withdraw your cleared net earnings to your verified bank account.'
              )}
            </p>

            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#EAE5DB] space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.availableBalance', 'Available Balance')}
                </span>
                <span className="font-bold text-[#541B27]">{formatRupees(availableRupees)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6A635B]">
                  {t('vendorEarnings.receivingBank', 'Receiving Bank')}
                </span>
                <span className="font-medium text-[#252321]">
                  {summary?.bank_info.bank_name} ({summary?.bank_info.account_number_masked})
                </span>
              </div>
            </div>

            <div className="text-[11px] text-[#6A635B] space-y-1">
              <p>• {t('vendorEarnings.modalNote1', 'Payout batch will be submitted to the Super Admin finance desk for approval.')}</p>
              <p>• {t('vendorEarnings.modalNote2', 'Once approved, funds will be disbursed via NEFT with a valid UTR reference number.')}</p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPayoutModalOpen(false)}
              >
                {t('vendorEarnings.btnCancel', 'Cancel')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => payoutMutation.mutate()}
                disabled={payoutMutation.isPending}
              >
                {payoutMutation.isPending
                  ? t('vendorEarnings.btnSubmitting', 'Submitting Request...')
                  : t('vendorEarnings.btnSubmit', {
                      amount: formatRupees(availableRupees),
                      defaultValue: `Submit Request (${formatRupees(availableRupees)})`,
                    })}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorEarningsPage;
