import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskList from '../TaskList';
import { Task } from '@/lib/types';

global.fetch = jest.fn();

const mockTasks: Task[] = [
  {
    id: '1',
    contactId: 'contact-1',
    title: 'Test Task 1',
    description: 'Description 1',
    completed: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    contactId: 'contact-1',
    title: 'Test Task 2',
    description: 'Description 2',
    completed: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
];

describe('TaskList', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('renders loading state initially', () => {
    (fetch as jest.Mock).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(<TaskList contactId="contact-1" />);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it('renders tasks after loading', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ tasks: mockTasks }),
    });

    render(<TaskList contactId="contact-1" />);

    await waitFor(() => {
      expect(screen.getByText('Test Task 1')).toBeInTheDocument();
      expect(screen.getByText('Test Task 2')).toBeInTheDocument();
    });
  });

  it('shows empty state when no tasks', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ tasks: [] }),
    });

    render(<TaskList contactId="contact-1" />);

    await waitFor(() => {
      expect(screen.getByText(/No tasks yet/i)).toBeInTheDocument();
    });
  });

  it('shows create form when add button is clicked', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ tasks: [] }),
    });

    render(<TaskList contactId="contact-1" />);

    await waitFor(() => {
      expect(screen.getByText('+ Add Task')).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText('+ Add Task'));

    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
  });
});
