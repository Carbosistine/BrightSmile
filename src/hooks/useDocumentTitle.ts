import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | BrightSmile Dental Clinic`;
  }, [title]);
}
