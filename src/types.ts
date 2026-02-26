export type Category = 'Impromptu' | 'Persuasive' | 'Informative' | 'Humorous' | 'Debatable';

export interface Topic {
  title: string;
  description: string;
  category: Category;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pointsToConsider?: string[];
}
