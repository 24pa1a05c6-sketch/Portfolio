export type ActId =
  | 'awakening'
  | 'identity'
  | 'works'
  | 'technology'
  | 'journey'
  | 'connection';

export interface NavItem {
  id: ActId;
  actNumber: string;
  label: string;
  href: string;
  subtitle: string;
}
