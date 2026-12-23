export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function paginate(Model, filter, query, { populate, sort = { createdAt: -1 } } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  let find = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  if (populate) find = find.populate(populate);
  const [items, total] = await Promise.all([find.lean(), Model.countDocuments(filter)]);
  return { items, meta: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}
