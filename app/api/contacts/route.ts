import { NextRequest, NextResponse } from 'next/server';
import { getContacts, simulateApiCall } from '@/lib/data';
import { Contact } from '@/lib/types';

export async function GET(request: NextRequest) {
  console.log('[API] ========== /api/contacts GET request received ==========');
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const sortField = searchParams.get('sortField') || 'name';
    const sortDirection = searchParams.get('sortDirection') || 'asc';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);

    console.log('[API] Request params:', { search, sortField, sortDirection, page, pageSize });

    // Get contacts and process them
    console.log('[API] Starting simulateApiCall...');
    const result = await simulateApiCall(
      () => {
        // Initialize and get all contacts
        console.log('[API] Calling getContacts()...');
        const apiStart = Date.now();
        const allContacts = getContacts();
        const apiEnd = Date.now();
        console.log(`[API] Fetched ${allContacts.length} contacts from memory in ${apiEnd - apiStart}ms`);
        
        if (allContacts.length === 0) {
          console.warn('[API] WARNING: No contacts found - data may not be initialized');
          return {
            contacts: [],
            total: 0,
            page,
            pageSize,
            totalPages: 0,
          };
        }

        let filtered = [...allContacts];

        // Search
        if (search) {
          const searchLower = search.toLowerCase();
          filtered = filtered.filter(
            (c) =>
              c.name.toLowerCase().includes(searchLower) ||
              c.email.toLowerCase().includes(searchLower) ||
              c.company.toLowerCase().includes(searchLower)
          );
        }

        // Sort
        filtered.sort((a, b) => {
          let aVal: string | number = a[sortField as keyof Contact];
          let bVal: string | number = b[sortField as keyof Contact];

          if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = (bVal as string).toLowerCase();
          }

          if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
          if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
          return 0;
        });

        // Paginate
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const paginated = filtered.slice(start, end);

        console.log(`[API] Pagination: start=${start}, end=${end}, filtered=${filtered.length}, paginated=${paginated.length}`);
        console.log(`[API] Returning ${paginated.length} contacts (page ${page} of ${Math.ceil(filtered.length / pageSize)})`);
        
        const result = {
          contacts: paginated,
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize),
        };
        
        console.log('[API] Result structure:', {
          contactsCount: result.contacts.length,
          total: result.total,
          page: result.page,
          pageSize: result.pageSize,
          totalPages: result.totalPages
        });
        
        if (result.contacts.length > 0) {
          console.log('[API] First contact sample:', {
            id: result.contacts[0].id,
            name: result.contacts[0].name,
            email: result.contacts[0].email
          });
        }

        return result;
      },
      0 // No failures in development, 5% in production (handled by simulateApiCall)
    );

    console.log('[API] Sending response:', {
      status: 200,
      contactsCount: result.contacts?.length || 0,
      total: result.total || 0
    });

    return NextResponse.json(result, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error in /api/contacts:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to fetch contacts',
        contacts: [],
        total: 0,
        page: 1,
        pageSize: 20,
        totalPages: 0,
      },
      { status: 500 }
    );
  }
}
