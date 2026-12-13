import Card from '../../../components/common/Card.jsx';
import { VERIFICATION_STATUSES } from '../constants/providerConstants.js';
import {
  formatTimestamp,
  getToneBadgeClasses,
  getVerificationMeta,
} from '../utils/formatters.js';

function VerificationStatus({ verification, className = '' }) {
  const status = verification?.status || VERIFICATION_STATUSES.NOT_SUBMITTED;
  const meta = getVerificationMeta(status);
  const identityDocs = verification?.identityDocuments || [];
  const businessDocs = verification?.businessDocuments || [];

  return (
    <Card
      title="Verification Status"
      subtitle="Provider verification is reviewed and approved exclusively by NearMate Administrators (Module 5)."
      className={className}
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-nm bg-background border border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-text-primary">Current Status:</span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getToneBadgeClasses(
                  meta.tone
                )}`}
              >
                {meta.label}
              </span>
            </div>
            <p className="text-xs text-text-secondary">{meta.summary}</p>
          </div>

          <div className="text-xs text-text-secondary space-y-0.5 sm:text-right">
            {verification?.submittedAt && (
              <p>Submitted: {formatTimestamp(verification.submittedAt)}</p>
            )}
            {verification?.resubmittedAt && (
              <p>Resubmitted: {formatTimestamp(verification.resubmittedAt)}</p>
            )}
            {verification?.reviewedAt && (
              <p>Reviewed: {formatTimestamp(verification.reviewedAt)}</p>
            )}
          </div>
        </div>

        {status === VERIFICATION_STATUSES.REJECTED && (
          <div
            role="alert"
            className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm"
          >
            <p className="font-semibold text-danger">Admin Rejection Reason</p>
            <p className="mt-1 text-text-primary">
              {verification?.rejectionReason ||
                'Documents did not pass verification review. Please upload clearer documents and resubmit.'}
            </p>
          </div>
        )}

        {(identityDocs.length > 0 || businessDocs.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2">
                Identity Documents ({identityDocs.length})
              </h4>
              {identityDocs.length === 0 ? (
                <p className="text-xs text-text-secondary">None attached.</p>
              ) : (
                <ul className="space-y-2">
                  {identityDocs.map((doc, idx) => (
                    <li
                      key={`${doc.url}-${idx}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-nm bg-background border border-border text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-text-primary truncate">{doc.docType}</p>
                        {doc.docNumberMasked && (
                          <p className="text-text-secondary">Ref: {doc.docNumberMasked}</p>
                        )}
                      </div>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary font-medium hover:underline shrink-0"
                      >
                        View
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2">
                Business Documents ({businessDocs.length})
              </h4>
              {businessDocs.length === 0 ? (
                <p className="text-xs text-text-secondary">None attached.</p>
              ) : (
                <ul className="space-y-2">
                  {businessDocs.map((doc, idx) => (
                    <li
                      key={`${doc.url}-${idx}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-nm bg-background border border-border text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-text-primary truncate">{doc.docType}</p>
                        {doc.docNumberMasked && (
                          <p className="text-text-secondary">Ref: {doc.docNumberMasked}</p>
                        )}
                      </div>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary font-medium hover:underline shrink-0"
                      >
                        View
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export default VerificationStatus;
