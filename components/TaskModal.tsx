import React, { useState, useEffect } from 'react';
import { Task, TaskPriority, TaskStatus, Category } from '../types';
import { X, Sparkles, Loader2, Wand2, Plus } from 'lucide-react';
import { suggestSubtasks, prioritizeTask } from '../services/geminiService';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'userId'>) => void;
  onAddCategory: (name: string, color: string) => void;
  categories: Category[];
  initialTask?: Task;
}

const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, onAddCategory, categories, initialTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [dueDate, setDueDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState<number>(0);
  
  // New Category State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(COLORS[0]);

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiReasoning, setAiReasoning] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      if (initialTask) {
        setTitle(initialTask.title);
        setDescription(initialTask.description);
        setStatus(initialTask.status);
        setPriority(initialTask.priority);
        setDueDate(initialTask.dueDate);
        setCategoryId(initialTask.categoryId || '');
        setReminderMinutes(initialTask.reminderMinutes || 0);
      } else {
        resetForm();
      }
      setAiSuggestions([]);
      setAiReasoning('');
      setIsAddingCategory(false);
    }
  }, [isOpen, initialTask]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStatus(TaskStatus.TODO);
    setPriority(TaskPriority.MEDIUM);
    // Default to tomorrow 9AM
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    tmr.setHours(9, 0, 0, 0);
    // Adjust to local ISO string roughly
    const offset = tmr.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(tmr.getTime() - offset)).toISOString().slice(0, 16);
    setDueDate(localISOTime);
    
    setCategoryId(categories.length > 0 ? categories[0].id : '');
    setReminderMinutes(0);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      title,
      description,
      status,
      priority,
      dueDate,
      categoryId: categoryId || undefined,
      reminderMinutes: reminderMinutes > 0 ? reminderMinutes : undefined,
    });
    onClose();
  };

  const handleCreateCategory = () => {
    if (newCatName.trim()) {
      onAddCategory(newCatName, newCatColor);
      setNewCatName('');
      setIsAddingCategory(false);
    }
  };

  const handleAiSuggest = async () => {
    if (!title) return;
    setIsAiLoading(true);
    setAiSuggestions([]);
    
    // Run both AI tasks
    const suggestionsPromise = suggestSubtasks(title);
    const priorityPromise = prioritizeTask(title, description, dueDate);

    const [suggestions, priorityData] = await Promise.all([suggestionsPromise, priorityPromise]);

    setAiSuggestions(suggestions);
    
    // Auto-set priority based on AI
    if (priorityData.priority === "HIGH") setPriority(TaskPriority.HIGH);
    else if (priorityData.priority === "LOW") setPriority(TaskPriority.LOW);
    else setPriority(TaskPriority.MEDIUM);
    
    setAiReasoning(priorityData.reasoning);

    setIsAiLoading(false);
  };

  const addSuggestionToDesc = (suggestion: string) => {
    setDescription(prev => prev ? `${prev}\n- ${suggestion}` : `- ${suggestion}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">
            {initialTask ? 'Chỉnh sửa công việc' : 'Tạo công việc mới'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề công việc</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Ví dụ: Lên kế hoạch đi du lịch"
                  autoFocus
                />
                <button
                   onClick={handleAiSuggest}
                   disabled={isAiLoading || !title}
                   className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
                   title="Sử dụng AI để gợi ý"
                >
                  {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  <span className="hidden sm:inline">AI Magic</span>
                </button>
              </div>
            </div>

            {/* AI Results Section */}
            {(aiSuggestions.length > 0 || aiReasoning) && (
                <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 animate-fade-in">
                    <div className="flex items-center gap-2 mb-2 text-purple-800 font-semibold text-sm">
                        <Wand2 className="w-4 h-4" />
                        Gợi ý từ Gemini AI
                    </div>
                    
                    {aiReasoning && (
                        <div className="mb-3 text-sm text-purple-700 italic">
                            " {aiReasoning} "
                        </div>
                    )}

                    {aiSuggestions.length > 0 && (
                         <div className="space-y-1">
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Thêm vào mô tả:</p>
                            {aiSuggestions.map((s, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => addSuggestionToDesc(s)}
                                    className="block w-full text-left text-sm px-3 py-1.5 bg-white border border-purple-200 rounded-md hover:bg-purple-100 hover:text-purple-900 transition-colors text-gray-700 truncate"
                                >
                                    + {s}
                                </button>
                            ))}
                         </div>
                    )}
                </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                placeholder="Nhập mô tả..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục</label>
                {!isAddingCategory ? (
                  <div className="flex gap-2">
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="">Chọn danh mục...</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setIsAddingCategory(true)}
                      className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      title="Thêm danh mục"
                    >
                      <Plus className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 animate-fade-in">
                    <input 
                      type="text" 
                      placeholder="Tên danh mục mới" 
                      value={newCatName}
                      onChange={e => setNewCatName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm mb-2"
                    />
                    <div className="flex gap-1 mb-2 overflow-x-auto pb-1">
                      {COLORS.map(c => (
                        <button
                          key={c}
                          onClick={() => setNewCatColor(c)}
                          className={`w-6 h-6 rounded-full border-2 ${newCatColor === c ? 'border-gray-600 scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setIsAddingCategory(false)} className="text-xs text-gray-500 hover:text-gray-700">Hủy</button>
                      <button onClick={handleCreateCategory} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700">Thêm</button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ ưu tiên</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={TaskPriority.LOW}>Thấp</option>
                  <option value={TaskPriority.MEDIUM}>Trung bình</option>
                  <option value={TaskPriority.HIGH}>Cao</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Thời hạn (Deadline)</label>
                  <input 
                    type="datetime-local" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nhắc nhở</label>
                  <select
                    value={reminderMinutes}
                    onChange={(e) => setReminderMinutes(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value={0}>Không nhắc</option>
                    <option value={15}>Trước 15 phút</option>
                    <option value={30}>Trước 30 phút</option>
                    <option value={60}>Trước 1 giờ</option>
                    <option value={1440}>Trước 1 ngày</option>
                  </select>
               </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={TaskStatus.TODO}>Chưa làm</option>
                  <option value={TaskStatus.IN_PROGRESS}>Đang làm</option>
                  <option value={TaskStatus.DONE}>Hoàn thành</option>
                </select>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-md font-medium"
          >
            {initialTask ? 'Lưu thay đổi' : 'Tạo mới'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;