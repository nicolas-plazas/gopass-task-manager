import { useEffect } from 'react';

export const usePageTitle = (title: string) => {
  useEffect(() => {
    document.title = title ? `${title} — GoPass` : 'GoPass';
    return () => {
      document.title = 'GoPass';
    };
  }, [title]);
};
