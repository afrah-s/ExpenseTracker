import { Category, ICategory } from './category.model';
import { assertOwnership } from '../../utils/ownershipCheck';
import { AppError } from '../../utils/appError';

export class CategoryService {
  public static async getCategories(userId: string): Promise<ICategory[]> {
    // Return system college presets + user's custom categories
    return Category.find({
      $or: [{ userId }, { isCollegePreset: true }],
      isDeleted: false,
    }).sort({ name: 1 });
  }

  public static async createCategory(
    userId: string,
    data: { name: string; icon?: string; color?: string; type: 'expense' | 'income' }
  ): Promise<ICategory> {
    const existing = await Category.findOne({
      userId,
      name: { $regex: new RegExp(`^${data.name}$`, 'i') },
      isDeleted: false,
    });

    if (existing) {
      throw new AppError('Category with this name already exists', 400, 'CATEGORY_EXISTS');
    }

    return Category.create({
      userId,
      ...data,
      isCollegePreset: false,
    });
  }

  public static async updateCategory(
    categoryId: string,
    userId: string,
    data: { name?: string; icon?: string; color?: string; type?: 'expense' | 'income' }
  ): Promise<ICategory> {
    const category = await Category.findOne({ _id: categoryId, isDeleted: false });
    if (!category || category.isCollegePreset) {
      throw new AppError('Category not found or preset category cannot be modified', 404, 'NOT_FOUND');
    }

    assertOwnership(category.userId, userId, 'Category');

    Object.assign(category, data);
    await category.save();
    return category;
  }

  public static async deleteCategory(categoryId: string, userId: string): Promise<void> {
    const category = await Category.findOne({ _id: categoryId, isDeleted: false });
    if (!category || category.isCollegePreset) {
      throw new AppError('Category not found or preset category cannot be deleted', 404, 'NOT_FOUND');
    }

    assertOwnership(category.userId, userId, 'Category');

    category.isDeleted = true;
    await category.save();
  }
}
