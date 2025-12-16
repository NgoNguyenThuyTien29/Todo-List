import React from 'react';
import { Task, TaskPriority, TaskStatus, Category } from '../types';
import { Calendar, Trash2, Edit2, CheckCircle, Circle, Bell, Clock } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  category?: Category;
  onUpdate: (task: Task) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, category, onUpdate, onDelete, onEdit }) => {
  
  const toggleStatus = () => {
    const nextStatus = task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
    onUpdate({ ...task, status: nextStatus });
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case TaskPriority.HIGH: return 'bg-red-100 text-red-800 border-red-200';
      case TaskPriority.MEDIUM: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case TaskPriority.LOW: return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (s: TaskStatus) => {
     if (s === TaskStatus.DONE) return 'opacity-60 bg-gray-50';
     if (s === TaskStatus.IN_PROGRESS) return 'bg-white border-indigo-200 shadow-sm';
     return 'bg-white hover:shadow-md transition-shadow';
  };
  
  const formatDateTime = (iso: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`border rounded-xl p-4 mb-3 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between group transition-all duration-200 ${getStatusColor(task.status)}`}>
      <div className="flex items-start gap-3 flex-1 w-full">
        <button 
          onClick={toggleStatus}
          className={`mt-1 transition-colors ${task.status === TaskStatus.DONE ? 'text-green-500' : 'text-gray-400 hover:text-indigo-600'}`}
        >
          {task.status === TaskStatus.DONE ? <CheckCircle className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
        </button>
        
        <div className="flex-1 w-full min-w-0">
          <div className="flex items-center gap-2 mb-1">
             {category && (
                <span 
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: category.color }}
                >
                    {category.name}
                </span>
             )}
             <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getPriorityColor(task.priority)}`}>
                {task.priority === TaskPriority.HIGH ? 'Cao' : task.priority === TaskPriority.MEDIUM ? 'Trung bình' : 'Thấp'}
             </span>
          </div>
          
          <h3 className={`font-semibold text-lg leading-tight truncate ${task.status === TaskStatus.DONE ? 'line-through text-gray-500' : 'text-gray-900'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className={`text-sm mt-1 line-clamp-2 ${task.status === TaskStatus.DONE ? 'text-gray-400' : 'text-gray-600'}`}>
              {task.description}
            </p>
          )}
          
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500">
            {task.dueDate && (
               <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                 <Calendar className="w-3 h-3" />
                 {formatDateTime(task.dueDate)}
               </div>
            )}
            {task.reminderMinutes && task.reminderMinutes > 0 && task.status !== TaskStatus.DONE && (
                <div className="flex items-center gap-1 text-indigo-600">
                    <Bell className="w-3 h-3" />
                    <span>Bật nhắc nhở</span>
                </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-2 md:pt-0 mt-2 md:mt-0">
        <button
          onClick={() => onEdit(task)}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          title="Sửa"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Xóa"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;