import Address from '../../models/Address.js';
import { normalizeMobile } from '../auth/auth.validation.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Lists all saved addresses belonging to the authenticated customer.
 */
export async function listAddresses(userId) {
  const addresses = await Address.find({ user: userId }).sort({
    isDefault: -1,
    updatedAt: -1,
  });
  return addresses.map((addr) => addr.toSafeObject());
}

/**
 * Retrieves one address owned by the authenticated customer.
 */
export async function getAddressById(userId, addressId) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    throw createHttpError(404, 'Address not found.');
  }
  return address.toSafeObject();
}

/**
 * Creates a new address for the customer.
 * Automatically sets the first address as default, or unsets previous defaults when isDefault=true.
 */
export async function createAddress(userId, payload) {
  const existingCount = await Address.countDocuments({ user: userId });
  const shouldBeDefault = existingCount === 0 || Boolean(payload.isDefault);

  if (shouldBeDefault && existingCount > 0) {
    await Address.updateMany(
      { user: userId, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  const address = await Address.create({
    user: userId,
    fullName: String(payload.fullName).trim(),
    phone: normalizeMobile(payload.phone),
    addressLine1: String(payload.addressLine1).trim(),
    addressLine2: payload.addressLine2 ? String(payload.addressLine2).trim() : '',
    landmark: payload.landmark ? String(payload.landmark).trim() : '',
    city: String(payload.city).trim(),
    state: String(payload.state).trim(),
    postalCode: String(payload.postalCode).trim(),
    country: payload.country ? String(payload.country).trim() : 'India',
    addressType: payload.addressType || 'Home',
    isDefault: shouldBeDefault,
  });

  return address.toSafeObject();
}

/**
 * Updates an existing address owned by the authenticated customer.
 */
export async function updateAddress(userId, addressId, payload) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    throw createHttpError(404, 'Address not found.');
  }

  const wantsDefault = payload.isDefault === true;
  if (wantsDefault && !address.isDefault) {
    await Address.updateMany(
      { user: userId, _id: { $ne: addressId }, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  address.fullName = String(payload.fullName).trim();
  address.phone = normalizeMobile(payload.phone);
  address.addressLine1 = String(payload.addressLine1).trim();
  address.addressLine2 = payload.addressLine2 ? String(payload.addressLine2).trim() : '';
  address.landmark = payload.landmark ? String(payload.landmark).trim() : '';
  address.city = String(payload.city).trim();
  address.state = String(payload.state).trim();
  address.postalCode = String(payload.postalCode).trim();
  address.country = payload.country ? String(payload.country).trim() : 'India';
  address.addressType = payload.addressType || address.addressType;

  if (wantsDefault) {
    address.isDefault = true;
  }

  await address.save();
  return address.toSafeObject();
}

/**
 * Deletes an address owned by the authenticated customer.
 * If the deleted address was default, promotes another remaining address to default.
 */
export async function deleteAddress(userId, addressId) {
  const deleted = await Address.findOneAndDelete({
    _id: addressId,
    user: userId,
  });

  if (!deleted) {
    throw createHttpError(404, 'Address not found.');
  }

  if (deleted.isDefault) {
    const replacement = await Address.findOne({ user: userId }).sort({
      updatedAt: -1,
    });
    if (replacement) {
      replacement.isDefault = true;
      await replacement.save();
    }
  }
}

/**
 * Sets a specific address as the customer's sole default address.
 */
export async function setDefaultAddress(userId, addressId) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    throw createHttpError(404, 'Address not found.');
  }

  await Address.updateMany(
    { user: userId, _id: { $ne: addressId }, isDefault: true },
    { $set: { isDefault: false } }
  );

  if (!address.isDefault) {
    address.isDefault = true;
    await address.save();
  }

  return address.toSafeObject();
}

export default {
  listAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
