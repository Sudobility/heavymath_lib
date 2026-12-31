/**
 * Everything a discussion section shows and does for one subject (a game, a
 * team, a league): its comments page by page, who may write, and posting
 * and deleting comments.
 */

import { useCallback, useState } from 'react';
import type {
  CommentData,
  DiscussionQuery,
  IndexerClient,
  SubjectType,
} from '@sudobility/heavymath_indexer_client';
import {
  useAuthSession,
  useDeleteComment,
  useDiscussionComments,
  usePostComment,
} from '@sudobility/heavymath_indexer_client';
import { useDiscussionForEntity } from './useDiscussionForEntity';

export interface DiscussionSectionData {
  comments: CommentData[];
  isLoading: boolean;
  /** More comments can be loaded with `onLoadMore`. */
  hasMore: boolean;
  onLoadMore: () => void;
  /** The signed-in wallet, to mark its own comments. */
  currentAddress: string | undefined;
  isAuthenticated: boolean;
  isLocked: boolean;
  onSubmit: (
    content: string,
    parentId?: number,
    mentionedAddress?: string
  ) => Promise<void>;
  isSubmitting: boolean;
  /** Posting failed; `submitErrorMessage` is the server's reason, if any. */
  isSubmitError: boolean;
  submitErrorMessage: string | undefined;
  onDelete: (commentId: number) => Promise<void>;
  deletingCommentId: number | null;
}

/** What is discussed: a game, a team or a tournament season of a sport. */
export interface DiscussionSubject {
  subjectType: SubjectType;
  sport: string;
  subjectId: string;
}

export function useDiscussionSection(
  client: IndexerClient,
  { subjectType, sport, subjectId }: DiscussionSubject
): DiscussionSectionData {
  const [page, setPage] = useState(1);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(
    null
  );

  const query: DiscussionQuery = { subjectType, sport, subjectId };

  const { discussion, isLocked } = useDiscussionForEntity(client, query);
  const { comments, pagination, isLoading } = useDiscussionComments(
    client,
    discussion?.id,
    {
      page,
      limit: 20,
      sort: 'oldest',
    }
  );
  const { isAuthenticated, address } = useAuthSession();
  const postComment = usePostComment(client);
  const deleteComment = useDeleteComment(client);

  const onSubmit = useCallback(
    async (content: string, parentId?: number, mentionedAddress?: string) => {
      await postComment.mutateAsync({
        subjectType,
        sport,
        subjectId,
        content,
        parentId,
        mentionedAddress,
      });
    },
    [postComment, subjectType, sport, subjectId]
  );

  const onDelete = useCallback(
    async (commentId: number) => {
      setDeletingCommentId(commentId);
      try {
        await deleteComment.mutateAsync(commentId);
      } finally {
        setDeletingCommentId(null);
      }
    },
    [deleteComment]
  );

  const onLoadMore = useCallback(() => setPage(p => p + 1), []);

  return {
    comments,
    isLoading,
    hasMore: Boolean(pagination && page * pagination.limit < pagination.total),
    onLoadMore,
    currentAddress: address ?? undefined,
    isAuthenticated,
    isLocked,
    onSubmit,
    isSubmitting: postComment.isPending,
    isSubmitError: postComment.isError,
    submitErrorMessage: postComment.error?.message || undefined,
    onDelete,
    deletingCommentId,
  };
}
