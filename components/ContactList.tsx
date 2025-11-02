'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Contact, SortField, SortDirection } from '@/lib/types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

interface ContactListProps {
  searchQuery: string;
  sortField: SortField;
  sortDirection: SortDirection;
  selectedContactId?: string;
  onSelectContact: (contact: Contact) => void;
}

export default function ContactList({
  searchQuery,
  sortField,
  sortDirection,
  selectedContactId,
  onSelectContact,
}: ContactListProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PageSize is constant - moved outside to avoid dependency issues
  const PAGE_SIZE = 100; // Load more items for virtualization
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const parentRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Fetch contacts function
  const fetchContacts = useCallback(
    async (pageNum: number) => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          search: searchQuery,
          sortField,
          sortDirection,
          page: pageNum.toString(),
          pageSize: PAGE_SIZE.toString(),
        });

        const response = await fetch(`/api/contacts?${params.toString()}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Failed to fetch contacts: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();

        // Handle both error responses and empty data
        if (data.error) {
          throw new Error(data.error);
        }

        if (!data || !Array.isArray(data.contacts)) {
          throw new Error('Invalid response format from server');
        }

        // Even if contacts array is empty, set it (for search cases)
        setContacts(data.contacts || []);
        setTotal(data.total || 0);
        setPage(data.page || pageNum);
        setError(null);
      } catch (err) {
        console.error('Error fetching contacts:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch contacts';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [searchQuery, sortField, sortDirection, PAGE_SIZE]
  );

  // Fetch contacts when search/sort changes or on mount
  useEffect(() => {
    console.log('[ContactList] useEffect triggered', { searchQuery, sortField, sortDirection, pageSize: PAGE_SIZE });
    
    // Cancel any pending request
    if (abortControllerRef.current) {
      console.log('[ContactList] Aborting previous request');
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    let cancelled = false;
    
    const loadContacts = async () => {
      console.log('[ContactList] Starting loadContacts...');
      try {
        console.log('[ContactList] Setting loading to true');
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          search: searchQuery,
          sortField,
          sortDirection,
          page: '1',
          pageSize: PAGE_SIZE.toString(),
        });

        const url = `/api/contacts?${params.toString()}`;
        console.log('[ContactList] Fetching from:', url);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: abortController.signal,
        });

        console.log('[ContactList] Response received:', { ok: response.ok, status: response.status, statusText: response.statusText });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Failed to fetch contacts: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log('[ContactList] Parsed JSON data:', { 
          hasData: !!data,
          contactsCount: data?.contacts?.length,
          total: data?.total,
          hasError: !!data?.error,
          dataKeys: data ? Object.keys(data) : []
        });

        if (cancelled || abortController.signal.aborted) {
          console.log('[ContactList] Request was cancelled/aborted, skipping state update');
          return;
        }

        // Handle both error responses and empty data
        if (data.error) {
          console.error('[ContactList] Error in response data:', data.error);
          throw new Error(data.error);
        }

        if (!data || !Array.isArray(data.contacts)) {
          console.error('[ContactList] Invalid response format:', { data, isArray: Array.isArray(data?.contacts) });
          throw new Error('Invalid response format from server');
        }

        if (!cancelled && !abortController.signal.aborted) {
          console.log('[ContactList] Updating state with:', { 
            contactsCount: data.contacts.length, 
            total: data.total 
          });
          setContacts(data.contacts || []);
          setTotal(data.total || 0);
          setPage(1);
          setError(null);
          console.log('[ContactList] State updated successfully');
        } else {
          console.log('[ContactList] Skipped state update (cancelled or aborted)');
        }
      } catch (err) {
        // Ignore abort errors
        if (err instanceof Error && err.name === 'AbortError') {
          console.log('[ContactList] Request was aborted (expected)');
          return;
        }
        if (cancelled || abortController.signal.aborted) {
          console.log('[ContactList] Error handler skipped (cancelled/aborted)');
          return;
        }
        
        console.error('[ContactList] Error fetching contacts:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch contacts';
        if (!cancelled && !abortController.signal.aborted) {
          console.log('[ContactList] Setting error state:', errorMessage);
          setError(errorMessage);
          setLoading(false);
        }
      } finally {
        if (!cancelled && !abortController.signal.aborted) {
          console.log('[ContactList] Setting loading to false');
          setLoading(false);
        } else {
          console.log('[ContactList] Skipped setting loading to false (cancelled/aborted)');
        }
      }
    };

    loadContacts();

    return () => {
      console.log('[ContactList] Cleanup function called');
      cancelled = true;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [searchQuery, sortField, sortDirection]);

  // Handle retry
  const handleRetry = useCallback(() => {
    fetchContacts(page);
  }, [fetchContacts, page]);

  const virtualizer = useVirtualizer({
    count: contacts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 5,
  });

  if (error) {
    return <ErrorMessage message={error} onRetry={handleRetry} />;
  }

  if (loading && contacts.length === 0) {
    return <LoadingSpinner />;
  }

  if (contacts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <p className="text-gray-500 text-lg">No contacts found</p>
        <p className="text-gray-400 text-sm mt-2">
          {searchQuery ? 'Try adjusting your search query' : 'Get started by adding a contact'}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Showing {contacts.length} of {total} contacts
        </p>
      </div>
      <div ref={parentRef} className="flex-1 overflow-auto" role="list" style={{ height: '100%' }}>
        {contacts.length > 0 && (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const contact = contacts[virtualItem.index];
              if (!contact) return null;

              const isSelected = contact.id === selectedContactId;

              return (
                <div
                  key={virtualItem.key}
                  data-index={virtualItem.index}
                  ref={virtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <div
                    role="listitem"
                    tabIndex={0}
                    onClick={() => onSelectContact(contact)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectContact(contact);
                      }
                    }}
                    className={`px-4 py-3 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset`}
                  >
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {contact.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{contact.email}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {contact.company} • {contact.phone}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {totalPages > 1 && (
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <button
            onClick={() => fetchContacts(page - 1)}
            disabled={page === 1}
            className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Previous page"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => fetchContacts(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Next page"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
