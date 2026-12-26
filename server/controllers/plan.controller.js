
import Plan from '../models/Plan.js';
import Business from '../models/Business.js';
import Subscription, { LIVE_STATUSES } from '../models/Subscription.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';
import { notifyPlanCreated } from '../services/notification.service.js';

const owned = async (req) => {
  const plan = await Plan.findOne({
    _id: req.params.id,
    businessId: req.businessId,
    archived: false,
  });

  if (!plan) throw notFoundError('Plan');

  return plan;
};

export async function list(req, res) {
  const filter = {
    businessId: req.businessId,
    archived: false,
  };

  if (req.query.search) {
    filter.name = new RegExp(
      escapeRegex(String(req.query.search)),
      'i',
    );
  }

  if (['active', 'inactive'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  const { items, meta } = await paginate(Plan, filter, req.query);

  const counts = await Subscription.aggregate([
    {
      $match: {
        planId: { $in: items.map((p) => p._id) },
        status: { $in: LIVE_STATUSES },
      },
    },
    {
      $group: {
        _id: '$planId',
        count: { $sum: 1 },
      },
    },
  ]);

  const byPlan = new Map(
    counts.map((c) => [String(c._id), c.count]),
  );

  return ok(
    res,
    items.map((p) => ({
      ...p,
      subscribers: byPlan.get(String(p._id)) || 0,
    })),
    { meta },
  );
}

export async function get(req, res) {
  const plan = await owned(req);

  const subscriptions = await Subscription.find({
    planId: plan._id,
    status: { $in: LIVE_STATUSES },
  })
    .populate('customerId', 'name email')
    .limit(200)
    .lean();

  return ok(res, { plan, subscriptions });
}

export async function create(req, res) {
  const business = await Business.findById(req.businessId);

  if (!business) {
    throw notFoundError('Business');
  }

  const plan = await Plan.create({
    ...req.body,
    businessId: req.businessId,
    currency: business.currency,
  });

  // Automatically notify eligible business customers about the new plan.
  try {
    await notifyPlanCreated(plan);
  } catch (error) {
    console.error(
      `New plan notification failed for plan ${plan._id}:`,
      error.message,
    );
  }

  return ok(res, plan, { status: 201 });
}

export async function update(req, res) {
  const plan = await owned(req);

  plan.set(req.body);
  await plan.save();

  return ok(res, plan);
}

export async function remove(req, res) {
  const plan = await owned(req);

  if (
    await Subscription.exists({
      planId: plan._id,
      status: { $in: LIVE_STATUSES },
    })
  ) {
    throw new ApiError(
      409,
      'This plan has live subscriptions. Set it to inactive instead.',
    );
  }

  plan.archived = true;
  await plan.save();

  return ok(res);
}
