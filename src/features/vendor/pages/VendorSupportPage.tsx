import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  MessageSquare,
  Send,
  Loader2,
  User,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import { PageHeader } from '../../../components/vendor/PageHeader';
import { StatusBadge } from '../../../components/vendor/StatusBadge';
import { EmptyState } from '../../../components/vendor/EmptyState';
import { ErrorState } from '../../../components/vendor/ErrorState';
import { useToast } from '../../../components/vendor/Toast';
import { Button } from '../../../components/ui/Button';
import {
  getVendorSupportTickets,
  createVendorSupportTicket,
  getVendorSupportTicketDetail,
  replyVendorSupportTicket,
} from '../../../api/vendorPortalApi';
import { getRealtimeSocket } from '../../../lib/socket';

export const VendorSupportPage: React.FC = () => {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New ticket state
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('orders');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');

  // Reply message
  const [replyMessage, setReplyMessage] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['vendor-support-tickets'],
    queryFn: getVendorSupportTickets,
    refetchInterval: 10000,
  });

  const { data: ticketDetail } = useQuery({
    queryKey: ['vendor-support-ticket-detail', selectedTicketId],
    queryFn: () => (selectedTicketId ? getVendorSupportTicketDetail(selectedTicketId) : null),
    enabled: Boolean(selectedTicketId),
    refetchInterval: selectedTicketId ? 3000 : false,
  });

  // Subscribe to real-time support socket room and events
  useEffect(() => {
    if (!selectedTicketId) return;
    const socket = getRealtimeSocket();
    if (!socket) return;

    socket.emit('support:join', { ticketId: selectedTicketId });

    const handleNewMessage = (incomingMsg: any) => {
      if (incomingMsg.ticket_id === selectedTicketId) {
        void queryClient.invalidateQueries({
          queryKey: ['vendor-support-ticket-detail', selectedTicketId],
        });
      }
    };

    socket.on('support:message', handleNewMessage);

    return () => {
      socket.emit('support:leave', { ticketId: selectedTicketId });
      socket.off('support:message', handleNewMessage);
    };
  }, [selectedTicketId, queryClient]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticketDetail?.messages]);

  const createMutation = useMutation({
    mutationFn: createVendorSupportTicket,
    onSuccess: (res: any) => {
      toast.showToast(res.message || 'Support ticket opened successfully!', 'success');
      setIsCreateModalOpen(false);
      setSubject('');
      setMessage('');
      void queryClient.invalidateQueries({ queryKey: ['vendor-support-tickets'] });
      const newTicketId = res?.id || res?.ticket?.id;
      if (newTicketId) {
        setSelectedTicketId(newTicketId);
      }
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to open support ticket.', 'error');
    },
  });

  const replyMutation = useMutation({
    mutationFn: (vars: { id: string; msg: string }) =>
      replyVendorSupportTicket(vars.id, vars.msg),
    onSuccess: () => {
      toast.showToast('Reply sent.', 'success');
      setReplyMessage('');
      void queryClient.invalidateQueries({ queryKey: ['vendor-support-ticket-detail', selectedTicketId] });
      void queryClient.invalidateQueries({ queryKey: ['vendor-support-tickets'] });
    },
    onError: (err: any) => {
      toast.showToast(err?.message || 'Failed to send reply.', 'error');
    },
  });

  const tickets = data?.results || [];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ subject, category, priority, message });
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyMessage.trim()) return;
    replyMutation.mutate({ id: selectedTicketId, msg: replyMessage.trim() });
  };

  return (
    <div className="py-2 sm:py-6 px-0 sm:px-2 lg:px-4 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title={t('vendorSupport.title', 'Manufacturer Support Desk')}
          description={t(
            'vendorSupport.subtitle',
            'Get direct assistance from our merchant operations and financial compliance team.'
          )}
        />

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          {t('vendorSupport.newTicket', 'New Support Ticket')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Tickets List */}
        <div
          className={`bg-white rounded-2xl border border-[#EAE5DB] p-4 shadow-xs space-y-3 ${
            isMobileChatOpen ? 'hidden lg:block' : 'block'
          }`}
        >
          <h3 className="font-serif text-sm font-bold text-[#252321] px-1">
            {t('vendorSupport.myCases', 'My Support Cases')} ({tickets.length})
          </h3>

          {isLoading ? (
            <div className="p-8 text-center text-xs text-[#8E9B90]">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#541B27]" />
              {t('vendorCommon.loading', 'Loading...')}
            </div>
          ) : isError ? (
            <ErrorState message="Failed to load support tickets." onRetry={refetch} />
          ) : tickets.length === 0 ? (
            <EmptyState
              title={t('vendorSupport.noCases', 'No support cases yet')}
              description="Have a question or need assistance? Open a new ticket anytime."
              action={{
                label: t('vendorSupport.newTicket', 'Contact Support'),
                onClick: () => setIsCreateModalOpen(true),
              }}
            />
          ) : (
            <div className="space-y-2">
              {tickets.map((tItem) => (
                <button
                  key={tItem.id}
                  onClick={() => {
                    setSelectedTicketId(tItem.id);
                    setIsMobileChatOpen(true);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    selectedTicketId === tItem.id
                      ? 'border-[#541B27] bg-[#F7F2E9]/40 shadow-xs'
                      : 'border-[#FAF7F2] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[11px] font-bold text-[#541B27]">
                      #{tItem.ticket_number}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        tItem.status === 'open'
                          ? 'bg-amber-100 text-amber-800'
                          : tItem.status === 'resolved'
                          ? 'bg-[#F7F2E9] text-[#541B27]'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {tItem.status}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#252321] line-clamp-1">{tItem.subject}</p>
                  <p className="text-[11px] text-[#6A635B] line-clamp-1 mt-0.5">{tItem.last_message}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Selected Ticket Detail & Chat */}
        <div
          className={`lg:col-span-2 bg-white rounded-2xl border border-[#EAE5DB] p-4 sm:p-5 shadow-xs flex-col justify-between min-h-[500px] ${
            !isMobileChatOpen ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {isMobileChatOpen && (
            <button
              type="button"
              onClick={() => setIsMobileChatOpen(false)}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#541B27] pb-3 mb-2 border-b border-[#FAF7F2] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to conversations</span>
            </button>
          )}
          {selectedTicketId && ticketDetail ? (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              {/* Ticket Header */}
              <div className="border-b border-[#FAF7F2] pb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#541B27] bg-[#F7F2E9] px-2 py-0.5 rounded">
                      #{ticketDetail.ticket_number}
                    </span>
                    <h3 className="font-serif text-base font-bold text-[#252321]">
                      {ticketDetail.subject}
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#8E9B90] mt-1">
                    {t('vendorSupport.category', 'Category')}: <strong className="text-[#4F5E51] uppercase">{ticketDetail.category}</strong> • {t('vendorSupport.priority', 'Priority')}: <strong className="text-[#4F5E51] uppercase">{ticketDetail.priority}</strong>
                  </p>
                </div>

                <StatusBadge
                  status={
                    ticketDetail.status === 'resolved'
                      ? 'success'
                      : ticketDetail.status === 'closed'
                      ? 'neutral'
                      : ticketDetail.status === 'in_progress' || ticketDetail.status === 'waiting_vendor'
                      ? 'warning'
                      : 'pending'
                  }
                  label={ticketDetail.status.replace('_', ' ')}
                />
              </div>

              {/* Message Thread */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px] p-2">
                {ticketDetail.messages?.map((m) => {
                  const isStaff = m.sender_role === 'admin' || m.sender_role === 'staff';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isStaff ? 'items-start' : 'items-end'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[#8E9B90]">
                        {isStaff ? (
                          <>
                            <Shield className="w-3 h-3 text-[#541B27]" />
                            <strong className="text-[#541B27]">{m.sender_name} (Vastrakosa Support)</strong>
                          </>
                        ) : (
                          <>
                            <strong className="text-[#4F5E51]">{m.sender_name}</strong>
                            <User className="w-3 h-3 text-[#6A635B]" />
                          </>
                        )}
                        <span>
                          {new Date(m.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <div
                        className={`p-3 rounded-2xl max-w-lg text-xs leading-relaxed ${
                          isStaff
                            ? 'bg-[#F7F2E9] text-[#1E3623] border border-[#E5DAC8] rounded-tl-xs'
                            : 'bg-[#FAF7F2] text-[#252321] border border-[#EAE5DB] rounded-tr-xs'
                        }`}
                      >
                        {m.message}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Form */}
              <form onSubmit={handleReplySubmit} className="pt-3 border-t border-[#FAF7F2] flex gap-2">
                <input
                  type="text"
                  placeholder={t('vendorSupport.typeMessage', 'Type your message...')}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  required
                  className="min-w-0 flex-1 text-xs p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={replyMutation.isPending || !replyMessage.trim()}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  {t('vendorSupport.send', 'Send')}
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <MessageSquare className="w-10 h-10 text-[#E5DAC8] mb-3" />
              <h4 className="font-serif text-base font-bold text-[#252321]">
                {t('vendorSupport.selectConversation', 'Select a conversation')}
              </h4>
              <p className="text-xs text-[#8E9B90] max-w-sm mt-1">
                Choose a ticket from the left panel to inspect message history or reply directly to our support desk.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 border border-[#E5DAC8] shadow-xl animate-in fade-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-[#252321]">
              {t('vendorSupport.modalTitle', 'Open New Support Ticket')}
            </h3>
            <p className="text-xs text-[#6A635B]">
              {t('vendorSupport.modalDesc', 'Our manufacturer operations team typically replies within 2–4 business hours.')}
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">
                  {t('vendorSupport.subject', 'Subject *')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('vendorSupport.subjectPlaceholder', 'e.g. Question regarding Order dispatch')}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#4F5E51] block mb-1">
                    {t('vendorSupport.category', 'Category')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                  >
                    <option value="orders">Orders & Fulfillment</option>
                    <option value="payouts">Payouts & Finance</option>
                    <option value="products">Catalog & Approvals</option>
                    <option value="account">Account & KYC</option>
                    <option value="technical">Portal Technical Help</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#4F5E51] block mb-1">
                    {t('vendorSupport.priority', 'Priority')}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#4F5E51] block mb-1">
                  {t('vendorSupport.messageDesc', 'Message Description *')}
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={t(
                    'vendorSupport.messagePlaceholder',
                    'Provide context, order numbers, or specific details to help us assist you faster...'
                  )}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#E5DAC8] bg-[#FAF7F2] text-[#252321] focus:ring-1 focus:ring-[#541B27]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#FAF7F2]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  {t('vendorSupport.cancel', 'Cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending
                    ? t('vendorSupport.submitting', 'Submitting...')
                    : t('vendorSupport.submitTicket', 'Submit Ticket')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorSupportPage;
