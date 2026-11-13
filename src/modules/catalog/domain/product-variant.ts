export interface ProductVariant {
  readonly groupId: string;
  readonly options: Readonly<Record<string, string>>;
  readonly position: number;
}
