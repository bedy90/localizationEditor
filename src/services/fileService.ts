import { Translation, TranslationValue, ProjectMetadata } from '../models/translation';

export class FileService {
  /**
   * Parse JSON file content
   */
  static parseTranslationFile(content: string): { translations: Translation[], metadata?: ProjectMetadata } {
    const data = JSON.parse(content);

    let translations: Translation[] = [];
    let metadata: ProjectMetadata | undefined;

    // Handle both single translation object and array of translations
    if (Array.isArray(data)) {
      translations = data;
    } else if (data.translations) {
      translations = data.translations;
      metadata = data._metadata;
    } else if (data.Name && data.Values) {
      // Single translation object
      translations = [data];
    }

    return { translations, metadata };
  }

  /**
   * Convert translations to JSON string with metadata
   */
  static stringifyTranslations(translations: Translation[], metadata?: ProjectMetadata): string {
    const data: any = { translations };

    if (metadata) {
      data._metadata = metadata;
    }

    return JSON.stringify(data, null, 2);
  }

  /**
   * Filter translations based on criteria
   */
  static filterTranslations(
    translations: Translation[],
    filters: {
      name?: string;
      module?: string;
      value?: string;
    }
  ): Translation[] {
    return translations.filter(translation => {
      // Filter by name
      if (filters.name && !translation.Name.toLowerCase().includes(filters.name.toLowerCase())) {
        return false;
      }

      // Filter by module
      if (filters.module && !translation.Modules.some(m => m.toLowerCase().includes(filters.module!.toLowerCase()))) {
        return false;
      }

      // Filter by value
      if (filters.value) {
        const hasValue = translation.Values.some(v => v.Value.toLowerCase().includes(filters.value!.toLowerCase()));
        if (!hasValue) return false;
      }

      return true;
    });
  }

  /**
   * Get all unique modules from translations
   */
  static getAllModules(translations: Translation[]): string[] {
    const modules = new Set<string>();
    translations.forEach(translation => {
      translation.Modules.forEach(module => modules.add(module));
    });
    return Array.from(modules).sort();
  }

  /**
   * Add a new translation (sorted alphabetically by name)
   */
  static addTranslation(
    translations: Translation[],
    name: string,
    modules: string[],
    values: TranslationValue[]
  ): Translation[] {
    const newTranslation: Translation = {
      Name: name,
      Modules: modules,
      Values: values
    };
    const newTranslations = [...translations, newTranslation];
    return newTranslations.sort((a, b) => a.Name.localeCompare(b.Name));
  }

  /**
   * Update an existing translation (sorted alphabetically by name)
   */
  static updateTranslation(
    translations: Translation[],
    index: number,
    name: string,
    modules: string[],
    values: TranslationValue[]
  ): Translation[] {
    const updated = [...translations];
    updated[index] = {
      Name: name,
      Modules: modules,
      Values: values
    };
    return updated.sort((a, b) => a.Name.localeCompare(b.Name));
  }

  /**
   * Delete a translation
   */
  static deleteTranslation(translations: Translation[], index: number): Translation[] {
    return translations.filter((_, i) => i !== index);
  }

  /**
   * Find translation index by name
   */
  static findTranslationIndex(translations: Translation[], name: string): number {
    return translations.findIndex(t => t.Name === name);
  }
}
