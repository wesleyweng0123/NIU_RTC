import { create } from 'zustand';
import { getPageContent } from '@/lib/contentManager';

export const useNewsStore = create((set) => ({
  news: [],
  loading: false,
  error: null,
  fetchNews: async () => {
    set({ loading: true });
    try {
      const data = await getPageContent('news');
      set({ news: data.sections, loading: false });
    } catch (error) {
      set({ error, loading: false });
    }
  }
})); 