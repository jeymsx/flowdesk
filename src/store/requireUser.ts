/**
 * The signed-in user id a data store was loaded for. Items only exist in a
 * store after load(userId), so mutations always have one; this narrows the
 * type and fails loudly (into the caller's existing error handling) if not.
 */
export function requireUser(userId: string | null): string {
  if (!userId) throw new Error('Not signed in');
  return userId;
}
