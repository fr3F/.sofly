
export interface AudioToSolfegeState {
    isLoading: boolean;
    errorMessage: string | null;
    filename: string | null;
    selectedFile: File | null;
    conversionType: 'solfa' | 'jazz' | 'augmented';
    musicXML: string | null;
}

export const initialAudioToSolfegeState: AudioToSolfegeState = {
    isLoading: false,
    errorMessage: null,
    filename: null,
    selectedFile: null,
    conversionType: 'solfa',
    musicXML: null
};
