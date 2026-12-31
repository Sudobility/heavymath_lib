import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWritings } from '../useWritings';

const ARTICLES = [
  { slug: 'first', mediumUrl: 'https://medium.test/first' },
  { slug: 'second', mediumUrl: '' },
];

function serve(files: Record<string, string>) {
  const fetchMock = vi.fn(async (url: string) => {
    const body = files[url];
    return { ok: body !== undefined, text: async () => body ?? '' };
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('useWritings', () => {
  it('loads the articles in the language, falling back to English', async () => {
    const fetchMock = serve({
      '/writings/ja/first.md': '# 最初\n\n本文 **太字**',
      '/writings/en/second.md': '# Second\n\nBody two',
    });
    const { result } = renderHook(() =>
      useWritings({ lang: 'ja', articles: ARTICLES })
    );
    expect(result.current).toEqual({ articles: [], isLoading: true });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledWith('/writings/ja/second.md');
    expect(fetchMock).toHaveBeenCalledWith('/writings/en/second.md');
    // The title line is taken out of the body.
    expect(result.current.articles).toEqual([
      {
        slug: 'first',
        title: '最初',
        body: '本文 **太字**',
        mediumUrl: 'https://medium.test/first',
      },
      { slug: 'second', title: 'Second', body: 'Body two', mediumUrl: '' },
    ]);
  });

  it('reads from another origin when given one', async () => {
    const fetchMock = serve({
      'https://heavymath.io/writings/en/first.md': 'No title here',
    });
    const { result } = renderHook(() =>
      useWritings({
        lang: 'en',
        articles: ARTICLES,
        baseUrl: 'https://heavymath.io',
      })
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledWith(
      'https://heavymath.io/writings/en/first.md'
    );
    // Without a title line the slug is the title; a missing file is left out.
    expect(result.current.articles).toEqual([
      {
        slug: 'first',
        title: 'first',
        body: 'No title here',
        mediumUrl: 'https://medium.test/first',
      },
    ]);
  });

  it('is empty when nothing could be loaded', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const { result } = renderHook(() =>
      useWritings({ lang: 'en', articles: ARTICLES })
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.articles).toEqual([]);
  });
});
