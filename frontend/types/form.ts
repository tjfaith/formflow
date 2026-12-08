
export interface Form {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface CreateFormInput {
    title: string;
    description?: string;
  }
  
  export interface UpdateFormInput {
    title?: string;
    description?: string | null;
  }
  
  export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
  }
  
  export interface FormsResponse {
    success: boolean;
    count: number;
    data: Form[];
  }
  