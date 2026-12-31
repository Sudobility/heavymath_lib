/**
 * Loads the app's long-form articles: Markdown files served at
 * `<baseUrl>/writings/<lang>/<slug>.md`, in the reader's language with
 * English as the fallback. An article that cannot be loaded is left out.
 */

import { useEffect, useState } from 'react';

/** An article the app offers: its file name and its Medium copy. */
export interface WritingsArticleConfig {
  slug: string;
  mediumUrl: string;
}

/** A loaded article. */
export interface WritingsArticle {
  slug: string;
  title: string;
  /** The article's Markdown, without its title line. */
  body: string;
  mediumUrl: string;
}

export interface UseWritingsOptions {
  /** Language code for loading localized markdown (e.g. 'en', 'ja') */
  lang: string;
  /** Article definitions (slug + mediumUrl) */
  articles: readonly WritingsArticleConfig[];
  /**
   * Where the articles are served from. Empty on the web (the app's own
   * origin); a React Native app gives the site's URL.
   */
  baseUrl?: string;
}

export function useWritings({
  lang,
  articles: articleConfigs,
  baseUrl = '',
}: UseWritingsOptions): { articles: WritingsArticle[]; isLoading: boolean } {
  const [articles, setArticles] = useState<WritingsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadArticles() {
      setIsLoading(true);
      const loaded: WritingsArticle[] = [];

      for (const article of articleConfigs) {
        try {
          const langToTry = lang || 'en';
          let res = await fetch(
            `${baseUrl}/writings/${langToTry}/${article.slug}.md`
          );
          if (!res.ok && langToTry !== 'en') {
            res = await fetch(`${baseUrl}/writings/en/${article.slug}.md`);
          }
          if (!res.ok) continue;

          const md = await res.text();
          const titleMatch = md.match(/^#\s+(.+)$/m);
          const title = titleMatch ? titleMatch[1] : article.slug;
          const body = md.replace(/^#\s+.+\n*/, '');

          loaded.push({
            slug: article.slug,
            title,
            body,
            mediumUrl: article.mediumUrl,
          });
        } catch {
          // Skip articles that fail to load
        }
      }

      if (cancelled) return;
      setArticles(loaded);
      setIsLoading(false);
    }

    loadArticles();
    return () => {
      cancelled = true;
    };
  }, [lang, articleConfigs, baseUrl]);

  return { articles, isLoading };
}
