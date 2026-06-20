import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createDocument,
  getDocument,
  getSettings,
  listCollection,
  removeDocument,
  saveSettings,
  updateDocument,
} from "@/lib/firestore-service";

export function useCollection<T extends { id: string }>(collectionName: string) {
  return useQuery({
    queryKey: ["firestore", collectionName],
    queryFn: () => listCollection<T>(collectionName),
  });
}

export function useDocument<T extends { id: string }>(
  collectionName: string,
  id?: string,
) {
  return useQuery({
    queryKey: ["firestore", collectionName, id],
    queryFn: () => getDocument<T>(collectionName, id!),
    enabled: Boolean(id),
  });
}

export function useCreateDocument<T extends object>(collectionName: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: T) => createDocument(collectionName, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["firestore", collectionName] }),
  });
}

export function useUpdateDocument<T extends object>(collectionName: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<T> }) =>
      updateDocument(collectionName, id, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["firestore", collectionName] });
      queryClient.invalidateQueries({ queryKey: ["firestore", collectionName, vars.id] });
    },
  });
}

export function useDeleteDocument(collectionName: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeDocument(collectionName, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["firestore", collectionName] }),
  });
}

export function useAppSettings() {
  return useQuery({
    queryKey: ["firestore", "settings", "app"],
    queryFn: getSettings,
  });
}

export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["firestore", "settings", "app"] }),
  });
}
