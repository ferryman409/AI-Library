exports.readingReportToCSV = (records) => {
  const header = 'Student Name,Student Email,Book Title,Author,Total Duration (min),Progress (%),Status,Last Updated\n';
  const rows = records.map(r => {
    const name = r.User?.name || 'N/A';
    const email = r.User?.email || 'N/A';
    const title = `"${(r.Book?.title || 'N/A').replace(/"/g, '""')}"`;
    const author = `"${(r.Book?.author || 'N/A').replace(/"/g, '""')}"`;
    const duration = Math.round((r.totalDuration || 0) / 60);
    const progress = r.progressPercent || 0;
    const status = r.status;
    const updated = r.updatedAt || '';
    return `${name},${email},${title},${author},${duration},${progress},${status},${updated}`;
  }).join('\n');
  return header + rows;
};
