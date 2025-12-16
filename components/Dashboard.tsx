import React, { useState, useEffect } from 'react';
import { User, Task, TaskStatus, Category } from '../types';
import { getTasksByUser, saveTasksForUser, getCategoriesByUser, saveCategoriesForUser } from '../services/storageService';
import TaskItem from './TaskItem';
import TaskModal from './TaskModal';
import CalendarView from './CalendarView';
import { Plus, Search, Filter, SortAsc, LogOut, Bell, LayoutGrid, List as ListIcon, Calendar as CalendarIcon } from 'lucide-react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [viewMode, setViewMode] = useState<'LIST' | 'CALENDAR'>('LIST');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [sortByDate, setSortByDate] = useState(false);

  // Notifications permission state
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);

  useEffect(() => {
    // Load tasks and categories for current user
    setTasks(getTasksByUser(user.id));
    setCategories(getCategoriesByUser(user.id));
  }, [user.id]);

  // Check for notifications
  useEffect(() => {
    if (notificationPermission !== 'granted') return;

    const interval = setInterval(() => {
       const now = new Date();
       tasks.forEach(task => {
          if (task.status !== TaskStatus.DONE && task.dueDate && task.reminderMinutes && task.reminderMinutes > 0) {
              const due = new Date(task.dueDate);
              const reminderTime = new Date(due.getTime() - task.reminderMinutes * 60000);
              
              // Check if reminderTime is within the last minute (to trigger once)
              const diff = now.getTime() - reminderTime.getTime();
              if (diff >= 0 && diff < 60000) {
                 new Notification(`Nhắc nhở công việc: ${task.title}`, {
                    body: `Hạn chót: ${task.dueDate.replace('T', ' ')}. ${task.description || ''}`,
                    icon: '/icon.png' // Optional
                 });
              }
          }
       });
    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, [tasks, notificationPermission]);

  const requestNotificationPermission = () => {
    Notification.requestPermission().then(permission => {
      setNotificationPermission(permission);
    });
  };

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    saveTasksForUser(user.id, newTasks);
  };

  const handleAddCategory = (name: string, color: string) => {
    const newCat: Category = {
        id: `cat_${Date.now()}`,
        name,
        color,
        userId: user.id
    };
    const newCategories = [...categories, newCat];
    setCategories(newCategories);
    saveCategoriesForUser(user.id, newCategories);
  };

  const handleCreateTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'userId'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      userId: user.id,
      createdAt: Date.now(),
    };
    saveTasks([newTask, ...tasks]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    const newTasks = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
    saveTasks(newTasks);
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
      const newTasks = tasks.filter(t => t.id !== id);
      saveTasks(newTasks);
    }
  };

  const handleEditTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'userId'>) => {
    if (editingTask) {
      handleUpdateTask({ ...editingTask, ...taskData });
    } else {
      handleCreateTask(taskData);
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  // Filter Logic
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || task.status === filterStatus;
      const matchesCategory = filterCategory === 'ALL' || task.categoryId === filterCategory;
      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      if (!sortByDate) return b.createdAt - a.createdAt; // Default: Newest first
      // Sort by due date (tasks without date go last)
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === TaskStatus.TODO).length,
    inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
    done: tasks.filter(t => t.status === TaskStatus.DONE).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white shadow-sm z-10 sticky top-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">ST</div>
             <h1 className="text-xl font-bold text-gray-900 hidden sm:block">SmartTask</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {notificationPermission === 'default' && (
                <button 
                   onClick={requestNotificationPermission}
                   className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full transition-colors flex items-center gap-1 text-xs font-medium"
                >
                    <Bell className="w-4 h-4" /> Bật thông báo
                </button>
             )}

             <div className="flex items-center gap-2">
                <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border border-gray-200" />
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user.name}</span>
             </div>
             <button 
                onClick={onLogout}
                className="text-gray-500 hover:text-red-600 transition-colors p-2"
                title="Đăng xuất"
             >
                <LogOut className="w-5 h-5" />
             </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <p className="text-xs text-gray-500 font-medium uppercase">Tổng số</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-600 font-medium uppercase">Cần làm</p>
                <p className="text-2xl font-bold text-blue-800">{stats.todo}</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                <p className="text-xs text-yellow-600 font-medium uppercase">Đang làm</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.inProgress}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                <p className="text-xs text-green-600 font-medium uppercase">Đã xong</p>
                <p className="text-2xl font-bold text-green-800">{stats.done}</p>
            </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Tìm kiếm công việc..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* View Toggle */}
              <div className="flex bg-gray-100 p-1 rounded-lg">
                   <button 
                      onClick={() => setViewMode('LIST')} 
                      className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'LIST' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                       <ListIcon className="w-4 h-4" /> Danh sách
                   </button>
                   <button 
                      onClick={() => setViewMode('CALENDAR')} 
                      className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'CALENDAR' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                   >
                       <CalendarIcon className="w-4 h-4" /> Lịch
                   </button>
              </div>

              <button
                onClick={openCreateModal}
                className="hidden md:flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm whitespace-nowrap"
             >
                <Plus className="w-4 h-4" />
                Thêm mới
             </button>
          </div>

          <div className="flex flex-wrap gap-3 items-center pt-2 border-t border-gray-100">
             <div className="flex items-center gap-2">
                 <Filter className="w-4 h-4 text-gray-400" />
                 <span className="text-sm text-gray-500 font-medium">Lọc theo:</span>
             </div>

             <select 
                className="bg-gray-50 border border-gray-200 text-sm text-gray-700 py-1.5 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
             >
                <option value="ALL">Tất cả trạng thái</option>
                <option value={TaskStatus.TODO}>Cần làm</option>
                <option value={TaskStatus.IN_PROGRESS}>Đang làm</option>
                <option value={TaskStatus.DONE}>Hoàn thành</option>
             </select>

             <select 
                className="bg-gray-50 border border-gray-200 text-sm text-gray-700 py-1.5 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
             >
                <option value="ALL">Tất cả danh mục</option>
                {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                ))}
             </select>
             
             {viewMode === 'LIST' && (
                <button 
                    onClick={() => setSortByDate(!sortByDate)}
                    className={`ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortByDate ? 'bg-indigo-100 text-indigo-700' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                    <SortAsc className="w-4 h-4" />
                    {sortByDate ? 'Theo hạn chót' : 'Mới nhất'}
                </button>
             )}
          </div>
        </div>

        {/* Content Area */}
        {viewMode === 'CALENDAR' ? (
           <CalendarView 
              tasks={filteredTasks}
              categories={categories}
              onSelectTask={openEditModal}
           />
        ) : (
           <div className="space-y-4 pb-20">
             {filteredTasks.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                 <div className="mx-auto h-12 w-12 text-gray-300 mb-3">
                    <Filter className="w-full h-full" />
                 </div>
                 <p className="text-gray-500">Chưa có công việc nào phù hợp.</p>
                 {tasks.length === 0 && (
                   <button 
                       onClick={openCreateModal}
                       className="mt-4 text-indigo-600 font-medium hover:underline"
                   >
                       Tạo công việc đầu tiên ngay
                   </button>
                 )}
               </div>
             ) : (
               filteredTasks.map(task => (
                 <TaskItem
                   key={task.id}
                   task={task}
                   category={categories.find(c => c.id === task.categoryId)}
                   onUpdate={handleUpdateTask}
                   onDelete={handleDeleteTask}
                   onEdit={openEditModal}
                 />
               ))
             )}
           </div>
        )}
      </main>

      {/* Floating Action Button (Mobile) */}
      <button 
        onClick={openCreateModal}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 focus:outline-none z-40"
      >
        <Plus className="w-8 h-8" />
      </button>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleEditTask}
        onAddCategory={handleAddCategory}
        categories={categories}
        initialTask={editingTask}
      />
    </div>
  );
};

export default Dashboard;