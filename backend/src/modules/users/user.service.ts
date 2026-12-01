import { User, IUser } from './user.model';
import { AppError } from '../../utils/appError';

export class UserService {
  public static async getUserById(userId: string): Promise<IUser> {
    const user = await User.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    return user;
  }

  public static async updateUserProfile(
    userId: string,
    updates: { name?: string; currency?: string }
  ): Promise<IUser> {
    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    return user;
  }

  public static async softDeleteAccount(userId: string): Promise<void> {
    const user = await User.findOneAndUpdate(
      { _id: userId, isDeleted: false },
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
          email: `deleted_${userId}_${Date.now()}@anonymized.local`,
          refreshTokenHash: undefined,
        },
      }
    );
    if (!user) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
  }
}
