// Цвета для бейджей категорий (по id категории)
export const CATEGORY_COLORS = {
  cable: '#3B82F6',     // синий
  welding: '#F59E0B',   // янтарный
  connect: '#10B981',   // зелёный
};

export const getCategoryColor = (categoryId) =>
  CATEGORY_COLORS[categoryId] ?? '#8E8E93';