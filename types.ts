export interface Fee {
  name: string;
  code?: string;
  amount: number;
  currency: string;
  frequency: string;
  description: string;
}

export interface FollowUpOption {
  label: string;
  value: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
  extractedFees?: Fee[];
  followUpQuestion?: string;
  options?: FollowUpOption[];
}

export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64
}

export interface AnalysisResponse {
  answer: string;
  fees: Fee[];
  followUpQuestion?: string;
  options?: FollowUpOption[];
}