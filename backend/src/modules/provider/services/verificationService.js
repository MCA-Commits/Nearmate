const { VERIFICATION_STATUSES } = require('../constants/providerConstants');
const { validateVerificationPayload } = require('../validators/verificationValidator');
const { ModuleError } = require('../utils/ModuleError');

function formatVerificationState(provider) {
  const verification = provider.verification || {};
  return {
    providerId: provider._id,
    providerType: provider.providerType,
    status: verification.status || VERIFICATION_STATUSES.NOT_SUBMITTED,
    identityDocuments: Array.isArray(verification.identityDocuments)
      ? verification.identityDocuments
      : [],
    businessDocuments: Array.isArray(verification.businessDocuments)
      ? verification.businessDocuments
      : [],
    notes: verification.notes || '',
    rejectionReason: verification.rejectionReason || '',
    submittedAt: verification.submittedAt || null,
    resubmittedAt: verification.resubmittedAt || null,
    reviewedAt: verification.reviewedAt || null,
    submissionCount: verification.submissionCount || 0,
    canSubmit: (verification.status || VERIFICATION_STATUSES.NOT_SUBMITTED) === VERIFICATION_STATUSES.NOT_SUBMITTED,
    canResubmit: verification.status === VERIFICATION_STATUSES.REJECTED,
  };
}

function createVerificationService({ ProviderModel } = {}) {
  function ensureModels() {
    if (!ProviderModel) {
      throw new ModuleError(
        503,
        'Provider Mongoose model is not initialized. Ensure Mongoose is connected in the shared backend.'
      );
    }
  }

  async function requireOwnedProvider(userId) {
    const provider = await ProviderModel.findOne({ userId });
    if (!provider) {
      throw new ModuleError(
        404,
        'Provider profile not found. Please create your provider profile before submitting verification documents.'
      );
    }
    return provider;
  }

  return {
    async getVerificationStatus(userId) {
      ensureModels();
      const provider = await requireOwnedProvider(userId);
      return formatVerificationState(provider);
    },

    async submitVerification(userId, payload) {
      ensureModels();
      const provider = await requireOwnedProvider(userId);
      const currentStatus = provider.verification?.status || VERIFICATION_STATUSES.NOT_SUBMITTED;

      if (currentStatus === VERIFICATION_STATUSES.PENDING) {
        throw new ModuleError(409, 'Verification documents are already pending admin review.');
      }
      if (currentStatus === VERIFICATION_STATUSES.APPROVED) {
        throw new ModuleError(409, 'Your provider account is already verified and approved.');
      }
      if (currentStatus === VERIFICATION_STATUSES.REJECTED) {
        throw new ModuleError(
          409,
          'Previous submission was rejected. Please use the resubmission endpoint to submit updated documents.'
        );
      }
      if (currentStatus === VERIFICATION_STATUSES.SUSPENDED) {
        throw new ModuleError(
          403,
          'Your provider account has been suspended by NearMate Admin.'
        );
      }

      const { valid, errors, data } = validateVerificationPayload(payload, {
        providerType: provider.providerType,
      });
      if (!valid) {
        throw new ModuleError(400, 'Verification document validation failed.', errors);
      }

      provider.verification = {
        ...(provider.verification || {}),
        status: VERIFICATION_STATUSES.PENDING,
        identityDocuments: data.identityDocuments,
        businessDocuments: data.businessDocuments,
        notes: data.notes || '',
        rejectionReason: '',
        submittedAt: new Date(),
        reviewedAt: null,
        reviewedBy: null,
        submissionCount: (provider.verification?.submissionCount || 0) + 1,
      };

      if (typeof provider.save === 'function') {
        await provider.save();
      } else {
        await ProviderModel.findOneAndUpdate(
          { _id: provider._id, userId },
          { $set: { verification: provider.verification } },
          { new: true, runValidators: true }
        );
      }

      return formatVerificationState(provider);
    },

    async resubmitVerification(userId, payload) {
      ensureModels();
      const provider = await requireOwnedProvider(userId);
      const currentStatus = provider.verification?.status || VERIFICATION_STATUSES.NOT_SUBMITTED;

      if (currentStatus !== VERIFICATION_STATUSES.REJECTED) {
        throw new ModuleError(
          409,
          'Resubmission is only allowed when the current verification status is Rejected.'
        );
      }

      const { valid, errors, data } = validateVerificationPayload(payload, {
        providerType: provider.providerType,
      });
      if (!valid) {
        throw new ModuleError(400, 'Verification resubmission validation failed.', errors);
      }

      provider.verification = {
        ...(provider.verification || {}),
        status: VERIFICATION_STATUSES.PENDING,
        identityDocuments: data.identityDocuments,
        businessDocuments: data.businessDocuments,
        notes: data.notes || '',
        rejectionReason: '',
        resubmittedAt: new Date(),
        reviewedAt: null,
        reviewedBy: null,
        submissionCount: (provider.verification?.submissionCount || 0) + 1,
      };

      if (typeof provider.save === 'function') {
        await provider.save();
      } else {
        await ProviderModel.findOneAndUpdate(
          { _id: provider._id, userId },
          { $set: { verification: provider.verification } },
          { new: true, runValidators: true }
        );
      }

      return formatVerificationState(provider);
    },
  };
}

module.exports = {
  createVerificationService,
  formatVerificationState,
};
