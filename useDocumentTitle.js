import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · LearnSphere` : 'LearnSphere — Learn Smarter. Grow Faster.';
  }, [title]);
}
