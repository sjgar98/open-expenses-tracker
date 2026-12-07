export interface UserSettingsDto {
  displayCurrency: string;
  showDeletedOptions: boolean;
  currentPassword?: string;
  newPassword?: string;
  repeatPassword?: string;
}

export interface UserSettings {
  uuid: string;
  displayCurrency: string;
  showDeletedOptions: boolean;
}

export interface ScheduledSyncResult {
  expenses: number;
  incomes: number;
  paymentMethods: number;
}
