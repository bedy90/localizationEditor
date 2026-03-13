export enum LanguageCode {
  FR = 'fr',
  EN = 'en'
}

export interface TranslationValue {
  LangCode: LanguageCode | string;
  Value: string;
}

export interface Translation {
  Name: string;
  Modules: string[];
  Values: TranslationValue[];
}

export interface ProjectMetadata {
  supportedLanguages: { code: string; name: string; flag?: string }[];
  availableModules: string[];
}

export interface TranslationFile {
  _metadata?: ProjectMetadata;
  translations: Translation[];
  lastModified?: Date;
}

export interface FileHistoryEntry {
  path: string;
  name: string;
  lastOpened: Date;
}

export interface AppPreferences {
  fileHistory: FileHistoryEntry[];
  lastOpenedFile?: string;
  darkMode: boolean;
  filterState?: {
    name: string;
    module: string;
    value: string;
  };
}
