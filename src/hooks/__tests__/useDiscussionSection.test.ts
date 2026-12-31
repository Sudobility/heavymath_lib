import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { IndexerClient } from '@sudobility/heavymath_indexer_client';
import { useDiscussionSection } from '../useDiscussionSection';

const state = {
  discussion: { id: 9, lockedAt: null as string | null },
  comments: [{ id: 1 }, { id: 2 }],
  pagination: { limit: 20, total: 45 } as {
    limit: number;
    total: number;
  } | null,
  session: { isAuthenticated: true, address: '0xabc' as string | null },
  post: {
    mutateAsync: vi.fn(),
    isPending: false,
    isError: false,
    error: null as Error | null,
  },
  remove: { mutateAsync: vi.fn() },
};
const useDiscussionComments = vi.fn();

vi.mock('@sudobility/heavymath_indexer_client', () => ({
  useDiscussion: () => ({ discussion: state.discussion, isLoading: false }),
  useDiscussionComments: (...args: unknown[]) => useDiscussionComments(...args),
  useAuthSession: () => state.session,
  usePostComment: () => state.post,
  useDeleteComment: () => state.remove,
}));

const client = {} as IndexerClient;
const SUBJECT = {
  subjectType: 'game' as const,
  sport: 'soccer',
  subjectId: '991',
};

beforeEach(() => {
  state.discussion = { id: 9, lockedAt: null };
  state.pagination = { limit: 20, total: 45 };
  state.session = { isAuthenticated: true, address: '0xabc' };
  state.post.mutateAsync.mockReset().mockResolvedValue(undefined);
  state.post.isError = false;
  state.post.error = null;
  state.remove.mutateAsync.mockReset().mockResolvedValue(undefined);
  useDiscussionComments.mockReset().mockImplementation(() => ({
    comments: state.comments,
    pagination: state.pagination,
    isLoading: false,
  }));
});

describe('useDiscussionSection', () => {
  it('loads the comments oldest first, twenty a page, and pages on', () => {
    const { result } = renderHook(() => useDiscussionSection(client, SUBJECT));
    expect(useDiscussionComments).toHaveBeenLastCalledWith(client, 9, {
      page: 1,
      limit: 20,
      sort: 'oldest',
    });
    expect(result.current.comments).toHaveLength(2);
    expect(result.current.hasMore).toBe(true);

    act(() => result.current.onLoadMore());
    act(() => result.current.onLoadMore());
    expect(useDiscussionComments).toHaveBeenLastCalledWith(
      client,
      9,
      expect.objectContaining({ page: 3 })
    );
    expect(result.current.hasMore).toBe(false);
  });

  it('says who is signed in and whether the discussion is locked', () => {
    state.discussion.lockedAt = '2020-01-01T00:00:00Z';
    state.session = { isAuthenticated: false, address: null };
    const { result } = renderHook(() => useDiscussionSection(client, SUBJECT));
    expect(result.current.isLocked).toBe(true);
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.currentAddress).toBeUndefined();
  });

  it('posts a comment or a reply to the subject', async () => {
    const { result } = renderHook(() => useDiscussionSection(client, SUBJECT));
    await act(() => result.current.onSubmit('Hi', 4, '0xdef'));
    expect(state.post.mutateAsync).toHaveBeenCalledWith({
      ...SUBJECT,
      content: 'Hi',
      parentId: 4,
      mentionedAddress: '0xdef',
    });
  });

  it('reports why posting failed', () => {
    state.post.isError = true;
    state.post.error = new Error('Flagged by moderation');
    const { result, rerender } = renderHook(() =>
      useDiscussionSection(client, SUBJECT)
    );
    expect(result.current.isSubmitError).toBe(true);
    expect(result.current.submitErrorMessage).toBe('Flagged by moderation');
    state.post.error = new Error('');
    rerender();
    expect(result.current.submitErrorMessage).toBeUndefined();
  });

  it('marks the comment being deleted until it is gone', async () => {
    let finish = () => {};
    state.remove.mutateAsync.mockReturnValue(
      new Promise<void>(resolve => {
        finish = resolve;
      })
    );
    const { result } = renderHook(() => useDiscussionSection(client, SUBJECT));
    let deleting: Promise<void> = Promise.resolve();
    act(() => {
      deleting = result.current.onDelete(2);
    });
    expect(result.current.deletingCommentId).toBe(2);
    await act(async () => {
      finish();
      await deleting;
    });
    expect(result.current.deletingCommentId).toBeNull();
    expect(state.remove.mutateAsync).toHaveBeenCalledWith(2);
  });
});
