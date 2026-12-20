// src/types/homeLayout.ts
export interface HomeLayout {
  /** ids dos produtos da seção Novidades, na ordem. null = automático (mais recentes) */
  novidades: string[] | null;
  /** ordem dos produtos em "Nossas Coleções". null = ordem padrão */
  collectionsOrder: string[] | null;
}

export const DEFAULT_HOME_LAYOUT: HomeLayout = {
  novidades: null,
  collectionsOrder: null,
};
