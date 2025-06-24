import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'IsValidPriceRange', async: false })
export class IsValidPriceRange implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const object = args.object as any;
    const minPrice = object.minPrice;
    const maxPrice = object.maxPrice;

    if (minPrice === undefined && maxPrice === undefined) {
      return true;
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Minimum price cannot be greater than maximum price';
  }
}
