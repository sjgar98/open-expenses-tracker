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

export interface UpdatedUserSettings extends UserSettings {
  access_token?: string;
}

export interface ScheduledSyncResult {
  expenses: number;
  incomes: number;
  paymentMethods: number;
}
