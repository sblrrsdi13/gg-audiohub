import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';

export interface CreateAudioJobParams {
  robloxAccountId: string;
  source: 'YOUTUBE' | 'SOUNDCLOUD' | 'DIRECT_URL' | 'LOCAL_UPLOAD';
  sourceUrl?: string;
  fileName?: string;
  file?: File;
  speed: number;
  amplify: number;
  maxDuration: number;
}

export function useAudioJobs() {
  const queryClient = useQueryClient();

  const createJob = useMutation({
    mutationFn: async (params: CreateAudioJobParams) => {
      const formData = new FormData();
      formData.append('robloxAccountId', params.robloxAccountId);
      formData.append('source', params.source);
      formData.append('speed', params.speed.toString());
      formData.append('amplify', params.amplify.toString());
      formData.append('maxDuration', params.maxDuration.toString());
      
      if (params.sourceUrl) {
        formData.append('sourceUrl', params.sourceUrl);
      }
      
      if (params.file) {
        formData.append('file', params.file);
        if (!params.fileName) {
          formData.append('fileName', params.file.name);
        }
      }
      
      if (params.fileName) {
        formData.append('fileName', params.fileName);
      }

      return apiFetch('/audio-jobs', {
        method: 'POST',
        body: formData,
      }, true); // pass true for isFormData if we update apiFetch to support it
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audio-jobs'] });
    },
  });

  const getJobs = useQuery({
    queryKey: ['audio-jobs'],
    queryFn: () => apiFetch<any[]>('/audio-jobs'),
    refetchInterval: (query) => {
      const jobs = query.state.data;
      if (!jobs || !Array.isArray(jobs)) return 30000;
      const hasActiveJobs = jobs.some(
        (j: any) => j.status === 'PENDING' || j.status === 'PROCESSING'
      );
      return hasActiveJobs ? 5000 : 30000; // Poll cepat saat ada job aktif
    },
  });

  const getUrlInfo = useMutation({
    mutationFn: async (url: string) => {
      return apiFetch<any>('/audio-jobs/url-info', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });
    },
  });

  const deleteJob = useMutation({
    mutationFn: async (id: string) => {
      return apiFetch(`/audio-jobs/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audio-jobs'] });
    },
  });

  const grantPermission = useMutation({
    mutationFn: async ({ id, subjectType, subjectId }: { id: string, subjectType: string, subjectId: string }) => {
      return apiFetch(`/audio-jobs/${id}/permissions`, {
        method: 'POST',
        body: JSON.stringify({ subjectType, subjectId }),
      });
    }
  });

  return {
    createJob,
    getJobs,
    getUrlInfo,
    deleteJob,
    grantPermission,
  };
}
