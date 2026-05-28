// server/utils/vacancyQuery.js
function parseList(value) {
  if (!value) return [];
  return String(value).split(',').map(v => v.trim()).filter(Boolean);
}

function buildVacancyFilter(query, { publicOnly = true } = {}) {
  const filter = {};

  if (publicOnly) {
    filter.isActive = true;
    filter.hidden = { $ne: true };
    filter.status = 'approved';
  }

  const { city, tag, salaryFrom, salaryTo, q } = query;

  if (city) filter.city = new RegExp(city, 'i');
  if (tag) {
    const tags = parseList(tag);
    filter.tags = tags.length > 1 ? { $in: tags } : tags[0];
  }
  if (salaryFrom || salaryTo) {
    filter.salary = {};
    if (salaryFrom) filter.salary.$gte = Number(salaryFrom);
    if (salaryTo) filter.salary.$lte = Number(salaryTo);
  }
  if (query.salaryNegotiable === 'true') filter.salaryNegotiable = true;
  if (query.salaryNotSpecified === 'true') filter.salaryNotSpecified = true;

  const multiFields = [
    ['experience', 'experience'],
    ['employmentType', 'employmentType'],
    ['workFormat', 'workFormat'],
    ['schedule', 'schedule'],
    ['seniority', 'seniority'],
    ['companySize', 'companySize'],
  ];
  for (const [param, field] of multiFields) {
    const values = parseList(query[param]);
    if (values.length) filter[field] = { $in: values };
  }

  if (query.urgentHiring === 'true') filter.urgentHiring = true;
  if (query.relocation === 'true') filter.relocation = true;
  if (query.visaSponsorship === 'true') filter.visaSponsorship = true;

  if (query.publishedWithin) {
    const days = { '24h': 1, '3d': 3, 'week': 7, 'month': 30 }[query.publishedWithin];
    if (days) {
      const from = new Date();
      from.setDate(from.getDate() - days);
      filter.publishedAt = { $gte: from };
    }
  }

  if (q) {
    const regex = new RegExp(q, 'i');
    filter.$or = [
      { title: regex },
      { company: regex },
      { description: regex },
      { tags: regex },
    ];
  }

  return filter;
}

function buildVacancySort(sort) {
  switch (sort) {
    case 'salary_high': return { salary: -1, publishedAt: -1 };
    case 'salary_low': return { salary: 1, publishedAt: -1 };
    case 'relevance': return { urgentHiring: -1, publishedAt: -1 };
    case 'newest':
    default: return { publishedAt: -1, createdAt: -1 };
  }
}

module.exports = { buildVacancyFilter, buildVacancySort, parseList };
