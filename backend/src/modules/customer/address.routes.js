import { Router } from 'express';
import {
  createAddress,
  deleteAddress,
  getAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from './address.controller.js';
import {
  addressBodyValidation,
  addressIdParamValidation,
  handleValidationErrors,
  rejectDisallowedAddressFields,
} from './address.validation.js';

const router = Router();

router.get('/', getAddresses);

router.post(
  '/',
  rejectDisallowedAddressFields,
  addressBodyValidation,
  handleValidationErrors,
  createAddress
);

router.get(
  '/:addressId',
  addressIdParamValidation,
  handleValidationErrors,
  getAddress
);

router.patch(
  '/:addressId',
  addressIdParamValidation,
  rejectDisallowedAddressFields,
  addressBodyValidation,
  handleValidationErrors,
  updateAddress
);

router.delete(
  '/:addressId',
  addressIdParamValidation,
  handleValidationErrors,
  deleteAddress
);

router.patch(
  '/:addressId/default',
  addressIdParamValidation,
  handleValidationErrors,
  setDefaultAddress
);

export default router;
