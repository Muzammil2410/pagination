import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactList from '../ContactList';
import { Contact, SortField, SortDirection } from '@/lib/types';

// Mock fetch
global.fetch = jest.fn();

const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1-555-0100',
    company: 'TechCorp',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+1-555-0101',
    company: 'InnovateLabs',
    createdAt: '2024-01-02T00:00:00Z',
  },
];

describe('ContactList', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('renders loading state initially', () => {
    (fetch as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(
      <ContactList
        searchQuery=""
        sortField="name"
        sortDirection="asc"
        onSelectContact={jest.fn()}
      />
    );

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it('renders contacts after loading', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        contacts: mockContacts,
        total: 2,
        page: 1,
        pageSize: 100,
        totalPages: 1,
      }),
    });

    render(
      <ContactList
        searchQuery=""
        sortField="name"
        sortDirection="asc"
        onSelectContact={jest.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });
  });

  it('calls onSelectContact when contact is clicked', async () => {
    const onSelectContact = jest.fn();
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        contacts: mockContacts,
        total: 2,
        page: 1,
        pageSize: 100,
        totalPages: 1,
      }),
    });

    render(
      <ContactList
        searchQuery=""
        sortField="name"
        sortDirection="asc"
        onSelectContact={onSelectContact}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('John Doe'));

    expect(onSelectContact).toHaveBeenCalledWith(mockContacts[0]);
  });

  it('shows error message and retry button on fetch failure', async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(
      <ContactList
        searchQuery=""
        sortField="name"
        sortDirection="asc"
        onSelectContact={jest.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to fetch contacts/i)).toBeInTheDocument();
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
  });

  it('shows empty state when no contacts found', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        contacts: [],
        total: 0,
        page: 1,
        pageSize: 100,
        totalPages: 0,
      }),
    });

    render(
      <ContactList
        searchQuery=""
        sortField="name"
        sortDirection="asc"
        onSelectContact={jest.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/No contacts found/i)).toBeInTheDocument();
    });
  });
});
