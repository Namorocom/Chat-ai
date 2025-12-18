
export enum DesignType {
  LOGO = 'LOGO',
  ADVERTISING_POSTER = 'ADVERTISING_POSTER',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  BRAND_MOCKUP = 'BRAND_MOCKUP'
}

export enum VisualStyle {
  MINIMALIST = 'Minimalist & Clean',
  CYBERPUNK = 'Cyberpunk & Neon',
  VINTAGE = 'Vintage & Retro',
  LUXURY = 'Luxury & Elegant',
  PLAYFUL = 'Playful & Colorful',
  CORPORATE = 'Professional & Corporate'
}

export type Language = 'en' | 'pt';

export interface DesignRequest {
  companyName: string;
  industry: string;
  type: DesignType;
  style: VisualStyle;
  prompt: string;
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
  language: Language;
}

export interface GeneratedDesign {
  id: string;
  imageUrl: string;
  timestamp: number;
  request: DesignRequest;
}
