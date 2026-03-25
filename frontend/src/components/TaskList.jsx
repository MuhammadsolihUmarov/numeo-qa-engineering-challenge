import React from 'react';

export default function TaskList({ tasks, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return <div className="empty-state" data-testid="empty-state">No tasks yet. Create one!</div>;
  }

  return (
    <div className="task-list" data-testid="task-list">
      {tasks.map((task) => (
        <div key={task.id} className="task-card" data-testid={`task-${task.id}`}>
          <div className="task-info">
            <div className="task-title" data-testid="task-title">{task.title}</div>
            {task.description && (
              <div className="task-description" data-testid="task-description">{task.description}</div>
            )}
            <span className={`status-badge status-${task.status}`} data-testid="task-status">
              {task.status}
            </span>
          </div>
          <div className="task-actions">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(task)}
              data-testid="edit-task-btn"
            >
              Edit
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(task.id)}
              data-testid="delete-task-btn"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
