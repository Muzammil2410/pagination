'use client';

import { useState, useEffect, useCallback } from 'react';
import { Task } from '@/lib/types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import TaskItem from './TaskItem';
import TaskForm from './TaskForm';

interface TaskListProps {
  contactId: string;
}

export default function TaskList({ contactId }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const fetchTasks = useCallback(
    async (retry = 0) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/tasks?contactId=${contactId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch tasks');
        }

        const data = await response.json();
        setTasks(data.tasks);
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [contactId]
  );

  useEffect(() => {
    if (contactId) {
      fetchTasks(retryCount);
    }
  }, [contactId, fetchTasks, retryCount]);

  const handleCreateTask = async (title: string, description: string) => {
    try {
      // Optimistic update
      const optimisticTask: Task = {
        id: `temp-${Date.now()}`,
        contactId,
        title,
        description,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setTasks((prev) => [...prev, optimisticTask]);

      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId, title, description }),
      });

      if (!response.ok) {
        throw new Error('Failed to create task');
      }

      const data = await response.json();
      setTasks((prev) => prev.map((t) => (t.id === optimisticTask.id ? data.task : t)));
      setShowCreateForm(false);
    } catch (err) {
      // Rollback optimistic update
      setTasks((prev) => prev.filter((t) => !t.id.startsWith('temp-')));
      setError(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    let originalTasks: Task[] = [];
    try {
      // Store original state for rollback
      setTasks((prev) => {
        originalTasks = [...prev];
        return prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      });

      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update task');
      }

      const data = await response.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
      setEditingTaskId(null);
    } catch (err) {
      // Rollback optimistic update
      setTasks(originalTasks);
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    let originalTasks: Task[] = [];
    try {
      // Store original state for rollback
      setTasks((prev) => {
        originalTasks = [...prev];
        return prev.filter((t) => t.id !== id);
      });

      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }
    } catch (err) {
      // Rollback optimistic update
      setTasks(originalTasks);
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const handleToggleTask = async (id: string, completed: boolean) => {
    await handleUpdateTask(id, { completed: !completed });
  };

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
  };

  if (loading && tasks.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Tasks</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          aria-label={showCreateForm ? 'Cancel' : 'Add task'}
        >
          {showCreateForm ? 'Cancel' : '+ Add Task'}
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        {error && !loading && <ErrorMessage message={error} onRetry={handleRetry} />}

        {showCreateForm && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <TaskForm
              onSubmit={async (title, description) => {
                await handleCreateTask(title, description);
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {tasks.length === 0 && !showCreateForm && !error && (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <p className="text-gray-500 text-lg">No tasks yet</p>
            <p className="text-gray-400 text-sm mt-2">Create your first task to get started</p>
          </div>
        )}

        <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isEditing={editingTaskId === task.id}
              onEdit={() => setEditingTaskId(task.id)}
              onCancelEdit={() => setEditingTaskId(null)}
              onUpdate={(updates) => handleUpdateTask(task.id, updates)}
              onToggle={() => handleToggleTask(task.id, task.completed)}
              onDelete={() => handleDeleteTask(task.id)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
