import { registerDecorator, ValidationOptions } from 'class-validator';
import { normalizeRecurrenceRule } from 'src/utils/recurrence.engine';

export function IsRecurrenceRule(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isRecurrenceRule',
      target: object.constructor,
      propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        validate: (value: unknown) => normalizeRecurrenceRule(value) !== null,
        defaultMessage: () => `${propertyName} is not a valid recurrence rule`,
      },
    });
  };
}
