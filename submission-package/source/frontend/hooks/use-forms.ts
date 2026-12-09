
import {
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query";
  
  import { api } from "@/lib/axios";
  
  import type {
    Form,
    FormsResponse,
    ApiResponse,
    CreateFormInput,
    UpdateFormInput,
  } from "@/types/form";
  
  export const formKeys = {
    all: ["forms"] as const,
    detail: (id: string) => ["forms", id] as const,
  };
  
  // GET ALL FORMS
  export function useForms() {
    return useQuery({
      queryKey: formKeys.all,
  
      queryFn: async () => {
        const response = await api.get<FormsResponse>("/forms");
  
        return response.data.data;
      },
    });
  }
  
  // GET SINGLE FORM
  export function useForm(id: string) {
    return useQuery({
      queryKey: formKeys.detail(id),
  
      queryFn: async () => {
        const response = await api.get<ApiResponse<Form>>(
          `/forms/${id}`
        );
  
        return response.data.data;
      },
  
      enabled: Boolean(id),
    });
  }
  
  // CREATE FORM
  export function useCreateForm() {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: async (payload: CreateFormInput) => {
        const response = await api.post<ApiResponse<Form>>(
          "/forms",
          payload
        );
  
        return response.data.data;
      },
  
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: formKeys.all,
        });
      },
    });
  }
  
  // UPDATE FORM
  export function useUpdateForm() {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: async ({
        id,
        payload,
      }: {
        id: string;
        payload: UpdateFormInput;
      }) => {
        const response = await api.put<ApiResponse<Form>>(
          `/forms/${id}`,
          payload
        );
  
        return response.data.data;
      },
  
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: formKeys.all,
        });
  
        queryClient.invalidateQueries({
          queryKey: formKeys.detail(variables.id),
        });
      },
    });
  }
  
  // DELETE FORM
  export function useDeleteForm() {
    const queryClient = useQueryClient();
  
    return useMutation({
      mutationFn: async (id: string) => {
        const response = await api.delete<ApiResponse<null>>(
          `/forms/${id}`
        );
  
        return response.data;
      },
  
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({
          queryKey: formKeys.all,
        });
  
        queryClient.removeQueries({
          queryKey: formKeys.detail(id),
        });
      },
    });
  }
  