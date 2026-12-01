import { AppError } from './appError';

export const assertOwnership = (
  entityUserId: string | { toString(): string } | undefined,
  currentUserId: string,
  resourceName = 'Resource'
): void => {
  if (!entityUserId || entityUserId.toString() !== currentUserId) {
    // Return 404 instead of 403 to prevent resource enumeration
    throw new AppError(`${resourceName} not found`, 404, 'NOT_FOUND');
  }
};
