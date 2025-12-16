import React, { useState } from 'react';
import { Task, Category, TaskStatus } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onSelectTask: (task: Task) => void;
}

type ViewMode = 'MONTH' | 'WEEK' | 'DAY';

const CalendarView: React.FC<CalendarViewProps> = ({ tasks, categories, onSelectTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('MONTH');

  const getCategoryColor = (id?: string) => {
    if (!id) return '#9ca3af';
    return categories.find(c => c.id === id)?.color || '#9ca3af';
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    let day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    // Adjust for Monday start (0=Sun -> 0=Mon logic if needed, but standard 0=Sun is fine for grid)
    return day;
  };

  const nextPeriod = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'MONTH') newDate.setMonth(newDate.getMonth() + 1);
    else if (viewMode === 'WEEK') newDate.setDate(newDate.getDate() + 7);
    else newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const prevPeriod = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'MONTH') newDate.setMonth(newDate.getMonth() - 1);
    else if (viewMode === 'WEEK') newDate.setDate(newDate.getDate() - 7);
    else newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getDate() === d2.getDate();
  };

  const getTasksForDay = (date: Date) => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const d = new Date(task.dueDate);
      return isSameDay(d, date);
    });
  };

  const renderMonthView = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    
    // Empty cells for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="bg-gray-50/50 min-h-[100px] border-b border-r border-gray-100"></div>);
    }

    // Days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const dayTasks = getTasksForDay(date);
      const isToday = isSameDay(date, new Date());

      days.push(
        <div key={i} className={`min-h-[100px] border-b border-r border-gray-100 p-2 hover:bg-gray-50 transition-colors ${isToday ? 'bg-indigo-50/30' : ''}`}>
          <div className="flex justify-between items-center mb-1">
             <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-700'}`}>
                {i}
             </span>
             {dayTasks.length > 0 && <span className="text-xs text-gray-400">{dayTasks.length} việc</span>}
          </div>
          <div className="space-y-1">
            {dayTasks.slice(0, 3).map(task => (
              <button
                key={task.id}
                onClick={() => onSelectTask(task)}
                className={`block w-full text-left text-xs truncate px-1.5 py-0.5 rounded border-l-2 ${task.status === TaskStatus.DONE ? 'opacity-50 line-through' : ''}`}
                style={{ borderLeftColor: getCategoryColor(task.categoryId), backgroundColor: `${getCategoryColor(task.categoryId)}15` }}
              >
                {task.title}
              </button>
            ))}
            {dayTasks.length > 3 && (
                <div className="text-[10px] text-gray-500 pl-1">+ {dayTasks.length - 3} nữa</div>
            )}
          </div>
        </div>
      );
    }
    
    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200 text-center py-2">
           {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
             <div key={d} className="text-xs font-bold text-gray-500 uppercase">{d}</div>
           ))}
        </div>
        <div className="grid grid-cols-7">
          {days}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
     const startOfWeek = new Date(currentDate);
     startOfWeek.setDate(currentDate.getDate() - currentDate.getDay()); // Sunday

     const days = [];
     for (let i=0; i<7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dayTasks = getTasksForDay(date);
        const isToday = isSameDay(date, new Date());
        
        days.push(
            <div key={i} className="flex-1 min-w-0 border-r border-gray-100 last:border-r-0">
               <div className={`p-3 text-center border-b border-gray-200 ${isToday ? 'bg-indigo-50' : 'bg-gray-50'}`}>
                  <div className="text-xs text-gray-500 uppercase mb-1">
                     {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()]}
                  </div>
                  <div className={`text-lg font-bold w-8 h-8 mx-auto flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-900'}`}>
                     {date.getDate()}
                  </div>
               </div>
               <div className="p-2 space-y-2 min-h-[300px]">
                   {dayTasks.map(task => (
                       <button
                           key={task.id}
                           onClick={() => onSelectTask(task)}
                           className={`block w-full text-left p-2 rounded-lg border text-xs shadow-sm ${task.status === TaskStatus.DONE ? 'opacity-60' : 'bg-white'}`}
                           style={{ borderColor: getCategoryColor(task.categoryId) }}
                       >
                           <div className="font-semibold truncate text-gray-800">{task.title}</div>
                           <div className="text-[10px] text-gray-500 mt-1">{task.dueDate.split('T')[1]}</div>
                       </button>
                   ))}
               </div>
            </div>
        );
     }

     return (
        <div className="border border-gray-200 rounded-lg overflow-hidden bg-white flex overflow-x-auto">
           {days}
        </div>
     );
  };

  const renderDayView = () => {
      const dayTasks = getTasksForDay(currentDate);
      // Sort by time
      dayTasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

      return (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white min-h-[400px]">
              <div className="bg-indigo-50 p-4 text-center border-b border-indigo-100">
                  <h3 className="text-xl font-bold text-indigo-900">
                    {currentDate.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </h3>
                  <p className="text-indigo-600 text-sm mt-1">{dayTasks.length} công việc</p>
              </div>
              <div className="p-4 space-y-3">
                  {dayTasks.length === 0 ? (
                      <div className="text-center py-10 text-gray-400">Không có công việc nào trong ngày này.</div>
                  ) : (
                      dayTasks.map(task => (
                          <div 
                              key={task.id} 
                              className="flex gap-4 p-3 hover:bg-gray-50 rounded-xl border border-transparent hover:border-gray-200 transition-all cursor-pointer group"
                              onClick={() => onSelectTask(task)}
                          >
                              <div className="w-16 pt-1 text-right text-sm font-bold text-gray-500">
                                  {task.dueDate.split('T')[1]}
                              </div>
                              <div className="flex-1 pb-4 border-l-2 border-indigo-200 pl-4 relative">
                                  <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-indigo-200 bg-white group-hover:bg-indigo-600 transition-colors"></div>
                                  <h4 className={`font-medium ${task.status === TaskStatus.DONE ? 'line-through text-gray-400' : 'text-gray-900'}`}>{task.title}</h4>
                                  {task.categoryId && (
                                     <span 
                                        className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                                        style={{ backgroundColor: getCategoryColor(task.categoryId) }}
                                     >
                                        {categories.find(c => c.id === task.categoryId)?.name}
                                     </span>
                                  )}
                              </div>
                          </div>
                      ))
                  )}
              </div>
          </div>
      );
  };

  const formatTitleDate = () => {
     if (viewMode === 'MONTH') {
         return `Tháng ${currentDate.getMonth() + 1}, ${currentDate.getFullYear()}`;
     }
     if (viewMode === 'WEEK') {
         return `Tuần ${currentDate.getDate()}/${currentDate.getMonth()+1}`;
     }
     return `Ngày ${currentDate.getDate()}`;
  }

  return (
    <div className="animate-fade-in">
       {/* Calendar Controls */}
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4 bg-white p-3 rounded-xl shadow-sm border border-gray-100">
           <div className="flex items-center gap-2">
               <button onClick={prevPeriod} className="p-1 hover:bg-gray-100 rounded-full"><ChevronLeft className="w-5 h-5" /></button>
               <h3 className="text-lg font-bold text-gray-800 w-40 text-center">{formatTitleDate()}</h3>
               <button onClick={nextPeriod} className="p-1 hover:bg-gray-100 rounded-full"><ChevronRight className="w-5 h-5" /></button>
               <button onClick={() => setCurrentDate(new Date())} className="text-xs font-medium text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded">Hôm nay</button>
           </div>
           
           <div className="flex bg-gray-100 p-1 rounded-lg">
               <button 
                  onClick={() => setViewMode('MONTH')} 
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'MONTH' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                  Tháng
               </button>
               <button 
                  onClick={() => setViewMode('WEEK')} 
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'WEEK' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                  Tuần
               </button>
               <button 
                  onClick={() => setViewMode('DAY')} 
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'DAY' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
               >
                  Ngày
               </button>
           </div>
       </div>

       {viewMode === 'MONTH' && renderMonthView()}
       {viewMode === 'WEEK' && renderWeekView()}
       {viewMode === 'DAY' && renderDayView()}
    </div>
  );
};

export default CalendarView;