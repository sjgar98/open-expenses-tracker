export interface PasswordRequirement {
  labelKey: string;
  test: (password: string, repeatPassword: string) => boolean;
}

// Mirrors class-validator's IsStrongPassword (validator.js) symbol set used by the server
const SYMBOL_REGEX = /[-#!$@£%^&*()_+|~=`{}[\]:";'<>?,./\\ ]/;

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  { labelKey: 'register.requirements.minLength', test: (password) => password.length >= 8 },
  { labelKey: 'register.requirements.lowercase', test: (password) => /[a-z]/.test(password) },
  { labelKey: 'register.requirements.uppercase', test: (password) => /[A-Z]/.test(password) },
  { labelKey: 'register.requirements.number', test: (password) => /[0-9]/.test(password) },
  { labelKey: 'register.requirements.symbol', test: (password) => SYMBOL_REGEX.test(password) },
  {
    labelKey: 'register.requirements.match',
    test: (password, repeatPassword) => password.length > 0 && password === repeatPassword,
  },
];
