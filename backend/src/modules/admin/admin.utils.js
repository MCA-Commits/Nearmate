/**
 * Shared formatting, pagination, and normalization helpers for Module 5 (Admin).
 */

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parsePagination(query = {}, defaults = { page: 1, limit: 20 }) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || defaults.page);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || defaults.limit)
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function paginationMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function formatUserFullName(user = {}) {
  const combined = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  return combined || user.name || user.email || 'Unknown User';
}

export function formatAdminUser(doc, cityByUserId = {}) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const isActive =
    typeof plain.isActive === 'boolean'
      ? plain.isActive
      : plain.status !== 'blocked';

  return {
    _id: plain._id,
    id: plain._id,
    firstName: plain.firstName || '',
    lastName: plain.lastName || '',
    name: formatUserFullName(plain),
    email: plain.email || '',
    mobile: plain.mobile || plain.phone || '',
    role: plain.role || 'customer',
    isActive,
    status: isActive ? 'active' : 'blocked',
    city: plain.city || cityByUserId[String(plain._id)] || '',
    lastLoginAt: plain.lastLoginAt || null,
    createdAt: plain.createdAt || null,
    updatedAt: plain.updatedAt || null,
  };
}

function normalizeVerificationDocs(docs = [], group) {
  if (!Array.isArray(docs)) return [];
  return docs.map((doc, index) => ({
    _id: doc._id ? String(doc._id) : `${group}:${index}`,
    group,
    index,
    name: doc.docType || doc.fileName || doc.name || `${group} document #${index + 1}`,
    docType: doc.docType || '',
    docNumberMasked: doc.docNumberMasked || '',
    fileName: doc.fileName || '',
    url: doc.url || '',
    mimeType: doc.mimeType || '',
    size: doc.size || 0,
    verified: Boolean(doc.verified),
    uploadedAt: doc.uploadedAt || null,
  }));
}

export function formatAdminProvider(doc, linkedUser = null) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const userSource =
    linkedUser ||
    (plain.userId && typeof plain.userId === 'object' && plain.userId.email
      ? plain.userId
      : plain.user && typeof plain.user === 'object'
        ? plain.user
        : null);

  const verification = plain.verification || {};
  const verificationStatus =
    verification.status || plain.verificationStatus || 'not_submitted';

  const identityDocs = normalizeVerificationDocs(
    verification.identityDocuments,
    'identity'
  );
  const businessDocs = normalizeVerificationDocs(
    verification.businessDocuments,
    'business'
  );
  const legacyDocs = Array.isArray(plain.documents)
    ? plain.documents.map((d, index) => ({
        _id: d._id ? String(d._id) : `legacy:${index}`,
        group: 'legacy',
        index,
        name: d.name || d.docType || `Document #${index + 1}`,
        docType: d.docType || d.name || '',
        docNumberMasked: '',
        fileName: d.fileName || '',
        url: d.url || '',
        mimeType: '',
        size: 0,
        verified: Boolean(d.verified),
        uploadedAt: d.uploadedAt || null,
      }))
    : [];

  return {
    _id: plain._id,
    id: plain._id,
    userId: userSource?._id || plain.userId || plain.user || null,
    user: userSource ? formatAdminUser(userSource) : null,
    providerType: plain.providerType || 'individual',
    businessName: plain.businessName || plain.ownerName || 'Unnamed Provider',
    ownerName: plain.ownerName || formatUserFullName(userSource || {}),
    contactNumber: plain.contactNumber || userSource?.mobile || '',
    whatsappNumber: plain.whatsappNumber || '',
    email: plain.email || userSource?.email || '',
    address: plain.address || '',
    city: plain.city || '',
    pinCode: plain.pinCode || '',
    yearsOfExperience: plain.yearsOfExperience ?? plain.experienceYears ?? 0,
    profileCompletion: plain.profileCompletion || null,
    verificationStatus,
    rejectionReason:
      verification.rejectionReason || plain.rejectionReason || '',
    verificationNotes: verification.notes || '',
    submittedAt: verification.submittedAt || null,
    resubmittedAt: verification.resubmittedAt || null,
    reviewedAt: verification.reviewedAt || null,
    submissionCount: verification.submissionCount || 0,
    documents: [...identityDocs, ...businessDocs, ...legacyDocs],
    createdAt: plain.createdAt || null,
    updatedAt: plain.updatedAt || null,
  };
}

export function normalizeBookingStatus(rawStatus = 'pending') {
  return String(rawStatus || 'pending')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_');
}

export function formatAdminBooking(doc, userMap = {}) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const customerObj =
    plain.customer && typeof plain.customer === 'object' && plain.customer.email
      ? formatAdminUser(plain.customer)
      : plain.customer && userMap[String(plain.customer)]
        ? formatAdminUser(userMap[String(plain.customer)])
        : plain.customerId && userMap[String(plain.customerId)]
          ? formatAdminUser(userMap[String(plain.customerId)])
          : {
              name: plain.customerName || plain.addressSnapshot?.fullName || 'Customer',
              email: plain.customerEmail || '',
              mobile: plain.customerPhone || plain.addressSnapshot?.phone || '',
            };

  const providerObj =
    plain.provider && typeof plain.provider === 'object' && plain.provider.businessName
      ? {
          _id: plain.provider._id,
          businessName: plain.provider.businessName || plain.provider.ownerName,
        }
      : plain.providerName
        ? {
            _id: plain.providerId || null,
            businessName: plain.providerName,
          }
        : null;

  const isEmergency = Boolean(
    plain.isEmergency ||
      plain.isEmergencyBroadcast ||
      String(plain.bookingType || '').toLowerCase().includes('emergency')
  );

  return {
    _id: plain._id,
    id: plain._id,
    referenceId:
      plain.bookingId ||
      plain.bookingReference ||
      plain.referenceId ||
      String(plain._id).slice(-8).toUpperCase(),
    customer: customerObj,
    provider: providerObj,
    serviceName: plain.serviceName || 'Service',
    serviceCategory: plain.serviceCategory || plain.category?.name || '',
    bookingType: plain.bookingType || (isEmergency ? 'Emergency' : 'Standard'),
    city:
      plain.serviceLocation?.city ||
      plain.addressSnapshot?.city ||
      plain.city ||
      '',
    locality:
      plain.serviceLocation?.landmark ||
      plain.addressSnapshot?.landmark ||
      plain.locality ||
      '',
    address:
      plain.serviceLocation?.address ||
      plain.addressSnapshot?.addressLine1 ||
      '',
    problemDescription: plain.problemDescription || plain.description || '',
    servicePrice: plain.servicePrice ?? null,
    status: normalizeBookingStatus(plain.status),
    rawStatus: plain.status || 'Pending',
    isEmergency,
    hasDispute: Boolean(plain.hasDispute),
    disputeNote: plain.disputeNote || '',
    disputeResolution: plain.disputeResolution || '',
    disputeResolvedAt: plain.disputeResolvedAt || null,
    scheduledDate: plain.scheduledDate || plain.bookingDate || null,
    scheduledTime: plain.scheduledTime || plain.bookingTime || '',
    createdAt: plain.createdAt || null,
    updatedAt: plain.updatedAt || null,
  };
}
