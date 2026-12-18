const labels = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected'
};

export default function StatusBadge({ status }) {
    const safeStatus = labels[status] ? status : 'PENDING';
    return (
        <span className={`status-badge status-${safeStatus.toLowerCase()}`}>
            {labels[safeStatus]}
        </span>
    );
}