'use client';

import { useState } from 'react';
import { Task } from '@/lib/types';
import TaskForm from './TaskForm';

interface TaskItemProps {
  task: Task;
  isEditing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onUpdate: (updates: Partial<Task>) => Promise<void>;
  onToggle: () => void;
  onDelete: () => void;
}

export default function TaskItem({
  task,
  isEditing,
  onEdit,
  onCancelEdit,
  onUpdate,
  onToggle,
  onDelete,
}: TaskItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setIsDeleting(true);
      try {
        await onDelete();
      } finally {
        setIsDeleting(false);
      }
    }
  };

  if (isEditing) {
    return (
      <li className="p-4 bg-gray-50 dark:bg-gray-800">
        <TaskForm
          initialTitle={task.title}
          initialDescription={task.description}
          onSubmit={async (title, description) => {
            await onUpdate({ title, description });
          }}
          onCancel={onCancelEdit}
        />
      </li>
    );
  }

  return (
    <li
      className={`p-4 transition-colors ${
        task.completed ? 'bg-gray-50 dark:bg-gray-800/50' : ''
      } ${isDeleting ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={onToggle}
          className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
          aria-label={`Mark task "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <div className="flex-1 min-w-0">
          <h3
            className={`font-medium text-gray-900 dark:text-gray-100 ${
              task.completed ? 'line-through text-gray-500' : ''
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p
              className={`mt-1 text-sm text-gray-600 dark:text-gray-400 ${
                task.completed ? 'line-through text-gray-400' : ''
              }`}
            >
              {task.description}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">
            {new Date(task.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="px-2 py-1 text-xs text-blue-600 dark:text-blue-400 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            aria-label={`Edit task "${task.title}"`}
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-2 py-1 text-xs text-red-600 dark:text-red-400 hover:underline focus:outline-none focus:ring-2 focus:ring-red-500 rounded disabled:opacity-50"
            aria-label={`Delete task "${task.title}"`}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
