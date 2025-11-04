export interface FileConversionState<T = any> {
    file: File | null;
    conversionType: string | null;
    result: T | null;
    isLoading: boolean;
    error: string | null;
    stems: number;
}

export const initialFileConversionState: FileConversionState = {
    file: null,
    conversionType: null,
    result: null,
    isLoading: false,
    error: null,
    stems: 0,

};
